import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { inflateSync } from 'node:zlib';
import { DENYLIST_PATH, findDeniedEntries, findPrivacyIssues, parseDenylist } from '../src/lib/privacy.ts';

// Reads the text layer of a PDF with no dependency and reports problems by kind and count.
// It never prints a matched string. Streams it cannot read are a problem, not a pass.

const ADDRESS_PATTERNS = [
  /\b\d{1,5}\s+(?:[A-Za-z.]+\s+){1,3}(?:street|st|avenue|ave|road|rd|boulevard|blvd|drive|dr|lane|ln)\b/i,
  /\b(?:barangay|brgy|bldg|tower|residences?|condo(?:minium)?|subdivision)\b/i,
];
const INFO_FIELD = /\/(Author|Title|Subject|Keywords|Creator|Producer)\s*(\((?:\\[\s\S]|[^\\)])*\)|<[0-9A-Fa-f\s]*>)/g;
const MIN_LETTERS = 20;

function readStreams(buffer) {
  const text = buffer.toString('latin1');
  const streams = [];
  const marker = /stream\r?\n/g;
  let match;
  while ((match = marker.exec(text)) !== null) {
    if (text.slice(match.index - 3, match.index) === 'end') continue;
    const start = match.index + match[0].length;
    const end = text.indexOf('endstream', start);
    if (end === -1) break;
    const dictionary = text.slice(text.lastIndexOf('obj', match.index), match.index);
    streams.push({ dictionary, data: buffer.subarray(start, end) });
    marker.lastIndex = end;
  }
  return streams;
}

function decodeStream({ dictionary, data }) {
  const filters = /\/Filter\s*(\[[^\]]*\]|\/\w+)/.exec(dictionary)?.[1] ?? '';
  if (filters === '') return { text: data.toString('latin1') };
  if (/\/Subtype\s*\/Image|DCTDecode|JPXDecode|CCITTFax|JBIG2/.test(dictionary + filters)) return { skipped: true };
  if (/FlateDecode|\/Fl\b/.test(filters) && !/ASCII85|LZW|RunLength|ASCIIHex/.test(filters)) {
    try {
      return { text: inflateSync(data).toString('latin1') };
    } catch {
      return { unreadable: true };
    }
  }
  return { unreadable: true };
}

function hexToBytes(hex) {
  const clean = hex.replace(/\s/g, '');
  const padded = clean.length % 2 === 1 ? clean + '0' : clean;
  return Array.from({ length: padded.length / 2 }, (_, index) => parseInt(padded.slice(index * 2, index * 2 + 2), 16));
}

function utf16FromHex(hex) {
  let text = '';
  for (let index = 0; index + 4 <= hex.length; index += 4) text += String.fromCharCode(parseInt(hex.slice(index, index + 4), 16));
  return text;
}

const ESCAPES = { n: 10, r: 13, t: 9, b: 8, f: 12 };

function* pdfStrings(content) {
  let index = 0;
  while (index < content.length) {
    const character = content[index];
    if (character === '(') {
      const bytes = [];
      let depth = 1;
      index += 1;
      while (index < content.length && depth > 0) {
        const current = content[index];
        if (current === '\\') {
          const next = content[index + 1];
          const octal = /^[0-7]{1,3}/.exec(content.slice(index + 1, index + 4));
          if (octal) {
            bytes.push(parseInt(octal[0], 8) & 255);
            index += 1 + octal[0].length;
          } else if (next === '\r' || next === '\n') {
            index += next === '\r' && content[index + 2] === '\n' ? 3 : 2;
          } else {
            bytes.push(ESCAPES[next] ?? next.charCodeAt(0));
            index += 2;
          }
          continue;
        }
        if (current === '(') depth += 1;
        if (current === ')') depth -= 1;
        if (depth > 0) bytes.push(current.charCodeAt(0) & 255);
        index += 1;
      }
      yield bytes;
    } else if (character === '<' && content[index + 1] === '<') {
      index += 2;
    } else if (character === '<') {
      const close = content.indexOf('>', index);
      if (close === -1) break;
      const hex = content.slice(index + 1, close);
      if (/^[0-9A-Fa-f\s]*$/.test(hex)) yield hexToBytes(hex);
      index = close + 1;
    } else {
      index += 1;
    }
  }
}

function parseCmap(text) {
  const map = new Map();
  let width = 0;
  for (const [, section] of text.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) {
    for (const [, source, target] of section.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g)) {
      width = source.length / 2;
      map.set(parseInt(source, 16), utf16FromHex(target));
    }
  }
  for (const [, section] of text.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const [, low, high, , single, list] of section.matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*(<([0-9A-Fa-f]+)>|\[([^\]]*)\])/g)) {
      width = low.length / 2;
      const first = parseInt(low, 16);
      const last = parseInt(high, 16);
      const targets = list ? [...list.matchAll(/<([0-9A-Fa-f]+)>/g)].map((entry) => utf16FromHex(entry[1])) : [];
      for (let code = first; code <= last && code - first < 65536; code += 1) {
        if (single) {
          const base = utf16FromHex(single);
          map.set(code, base.slice(0, -1) + String.fromCharCode(base.charCodeAt(base.length - 1) + (code - first)));
        } else if (targets[code - first] !== undefined) {
          map.set(code, targets[code - first]);
        }
      }
    }
  }
  return { map, width: width || 2 };
}

function decodeWith(bytes, { map, width }) {
  let text = '';
  for (let index = 0; index + width <= bytes.length; index += width) {
    let code = 0;
    for (let offset = 0; offset < width; offset += 1) code = code * 256 + bytes[index + offset];
    text += map.get(code) ?? '';
  }
  return text;
}

function decodeUtf16(bytes) {
  let text = '';
  for (let index = 0; index + 1 < bytes.length; index += 2) text += String.fromCharCode(bytes[index] * 256 + bytes[index + 1]);
  return text;
}

function infoValue(token) {
  if (token.startsWith('<')) {
    const bytes = hexToBytes(token.slice(1, -1));
    return bytes[0] === 0xfe && bytes[1] === 0xff ? decodeUtf16(bytes.slice(2)) : String.fromCharCode(...bytes);
  }
  return [...pdfStrings(token)].map((bytes) => String.fromCharCode(...bytes)).join('');
}

function emptyFindings() {
  return { privacy: new Set(), address: false, denied: new Set() };
}

function scan(text, denied, found) {
  for (const match of findPrivacyIssues(text)) found.privacy.add(match);
  if (ADDRESS_PATTERNS.some((pattern) => pattern.test(text))) found.address = true;
  for (const index of findDeniedEntries(text, denied)) found.denied.add(index);
}

export function analysePdf(buffer, denied = []) {
  const found = emptyFindings();
  const metadata = emptyFindings();
  const problems = [];
  const sha256 = createHash('sha256').update(buffer).digest('hex');
  const raw = buffer.toString('latin1');

  if (/\/Encrypt\b/.test(raw)) {
    return { sha256, bytes: buffer.length, letters: 0, metadataFields: [], problems: ['the file is encrypted, so its text cannot be read'] };
  }

  const cmaps = [];
  const contents = [];
  const others = [];
  let unreadable = 0;
  for (const stream of readStreams(buffer)) {
    const decoded = decodeStream(stream);
    if (decoded.unreadable) unreadable += 1;
    if (decoded.text === undefined) continue;
    if (/begin(?:bfchar|bfrange)/.test(decoded.text)) cmaps.push(parseCmap(decoded.text));
    else if (/\bBT\b/.test(decoded.text) && /\bET\b/.test(decoded.text)) contents.push(decoded.text);
    else others.push(decoded.text);
  }

  const variants = [(bytes) => String.fromCharCode(...bytes), decodeUtf16, ...cmaps.map((cmap) => (bytes) => decodeWith(bytes, cmap))];
  let letters = 0;
  for (const decode of variants) {
    const parts = contents.flatMap((content) => [...pdfStrings(content)].map((bytes) => decode(bytes)));
    const joined = parts.join('');
    letters = Math.max(letters, (joined.match(/\p{L}/gu) ?? []).length);
    scan(joined, denied, found);
    scan(parts.join(' '), denied, found);
  }

  const metadataFields = [];
  const metadataSources = [raw, ...others.filter((text) => text.includes('xmpmeta') || text.includes('/Producer'))];
  for (const source of metadataSources) {
    for (const [, field, token] of source.matchAll(INFO_FIELD)) {
      if (!metadataFields.includes(field)) metadataFields.push(field);
      scan(infoValue(token), denied, metadata);
    }
    if (source.includes('xmpmeta')) scan(source, denied, metadata);
  }

  if (unreadable > 0) problems.push(`${unreadable} stream(s) use a filter this check cannot read, so their text is unchecked`);
  if (letters < MIN_LETTERS) problems.push('no readable text found, so the file cannot be vouched for');
  if (found.privacy.size > 0) problems.push(`phone-like text or an unapproved email: ${found.privacy.size} found`);
  if (found.address) problems.push('address-like text found');
  for (const index of [...found.denied].sort((a, b) => a - b)) problems.push(`never-publish list: entry ${index + 1} of ${DENYLIST_PATH}`);
  if (metadata.privacy.size > 0 || metadata.address || metadata.denied.size > 0) {
    problems.push(`metadata holds a phone, an email, an address or a listed string (fields: ${metadataFields.join(', ')})`);
  }

  return { sha256, bytes: buffer.length, letters, metadataFields, problems };
}

function main(argument) {
  if (!argument) {
    console.error('usage: npm run check-pdf -- <file.pdf>');
    return 2;
  }
  const file = resolve(argument);
  if (!existsSync(file)) {
    console.error(`no such file: ${argument}`);
    return 2;
  }
  const denylistFile = resolve(DENYLIST_PATH);
  const denied = existsSync(denylistFile) ? parseDenylist(readFileSync(denylistFile, 'utf8')) : [];
  const result = analysePdf(readFileSync(file), denied);

  console.log(`file: ${argument}`);
  console.log(`size: ${result.bytes} bytes`);
  console.log(`sha256: ${result.sha256}`);
  console.log(`text layer: ${result.letters} letters read`);
  console.log(`metadata fields: ${result.metadataFields.join(', ') || 'none'}`);
  console.log(`never-publish list: ${denied.length > 0 ? `${denied.length} entries checked` : 'not found, so not checked'}`);
  if (result.problems.length === 0) {
    console.log('RESULT: clean. Open the file and read it yourself before you approve it.');
    return 0;
  }
  console.log(`RESULT: ${result.problems.length} problem(s)`);
  for (const problem of result.problems) console.log(`- ${problem}`);
  return 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  process.exitCode = main(process.argv[2]);
}
