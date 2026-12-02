// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { analysePdf } from '../../scripts/check-pdf.mjs';
import { DENYLIST_PATH, parseDenylist } from './privacy';

const projectRoot = process.cwd();

function zeros(count: number): string {
  return '0'.repeat(count);
}

const phone = ['09' + zeros(2), zeros(3), zeros(4)].join(' ');
const email = ['someone', 'example.org'].join('@');

interface Fixture {
  content: string;
  cmap?: string;
  info?: string;
  compress?: boolean;
}

function stream(dictionary: string, body: string, compress: boolean): string {
  const data = compress ? deflateSync(Buffer.from(body, 'latin1')).toString('latin1') : body;
  const filter = compress ? ' /Filter /FlateDecode' : '';
  return `<< ${dictionary}${filter} /Length ${data.length} >>\nstream\n${data}\nendstream`;
}

function buildPdf({ content, cmap, info, compress = true }: Fixture): Buffer {
  const objects: string[] = [];
  if (info) objects.push(`<< ${info} >>`);
  objects.push(stream('', content, compress));
  if (cmap) objects.push(stream('', cmap, compress));
  const body = objects.map((object, index) => `${index + 1} 0 obj\n${object}\nendobj\n`).join('');
  return Buffer.from(`%PDF-1.7\n${body}%%EOF\n`, 'latin1');
}

// Identity-H: every character becomes a two-byte glyph number, and a ToUnicode map says which.
function identityText(text: string): { hex: string; cmap: string } {
  const glyphs = new Map<string, number>();
  let hex = '';
  for (const character of text) {
    if (!glyphs.has(character)) glyphs.set(character, glyphs.size + 1);
    hex += (glyphs.get(character) as number).toString(16).padStart(4, '0');
  }
  const lines = [...glyphs].map(
    ([character, glyph]) =>
      `<${glyph.toString(16).padStart(4, '0')}> <${(character.codePointAt(0) as number).toString(16).padStart(4, '0')}>`,
  );
  const cmap = `/CIDInit /ProcSet findresource begin\nbegincmap\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n${lines.length} beginbfchar\n${lines.join('\n')}\nendbfchar\nendcmap`;
  return { hex, cmap };
}

const prose = 'Built and shipped web applications for a living, then taught others how to do it well.';

function identityPdf(text: string, extra: Partial<Fixture> = {}): Buffer {
  const { hex, cmap } = identityText(text);
  return buildPdf({ content: `BT /F1 12 Tf <${hex}> Tj ET`, cmap, ...extra });
}

describe('analysePdf', () => {
  it('finds no problem in a PDF whose text is ordinary prose', () => {
    const result = analysePdf(identityPdf(prose));

    expect(result.problems).toEqual([]);
    expect(result.letters).toBeGreaterThan(40);
  });

  it('reads Identity-H text through the ToUnicode map and finds a phone-like string', () => {
    const result = analysePdf(identityPdf(`${prose} Call ${phone} today.`));

    expect(result.problems.join('\n')).toMatch(/phone/i);
  });

  it('finds an email split across the pieces of a TJ array', () => {
    const [first, second] = email.split('@');
    const pieces = [first.slice(0, 3), first.slice(3), '@' + second.slice(0, 3), second.slice(3)];
    const content = `BT /F1 12 Tf [(${prose}) -20 (${pieces[0]}) 5 (${pieces[1]}) (${pieces[2]}) (${pieces[3]})] TJ ET`;
    const result = analysePdf(buildPdf({ content }));

    expect(result.problems.join('\n')).toMatch(/email/i);
  });

  it('finds an address-like line', () => {
    const result = analysePdf(identityPdf(`${prose} 123 Example Street`));

    expect(result.problems.join('\n')).toMatch(/address/i);
  });

  it('finds a listed string and names its entry number, never the string', () => {
    const result = analysePdf(identityPdf(`${prose} Willow Court`), ['Other Place', 'Willow Court']);

    expect(result.problems).toEqual(['never-publish list: entry 2 of private/never-publish.txt']);
    expect(result.problems.join('')).not.toMatch(/willow court/i);
  });

  it('finds a problem in the metadata and reports which field', () => {
    const result = analysePdf(identityPdf(prose, { info: `/Author (${email})` }));

    expect(result.problems.join('\n')).toMatch(/metadata/i);
    expect(result.metadataFields).toEqual(['Author']);
  });

  it('reads an uncompressed content stream and a literal string with escapes', () => {
    const content = `BT /F1 12 Tf (${prose.replace('a living', 'a \\(living\\)')} ${phone}) Tj ET`;
    const result = analysePdf(buildPdf({ content, compress: false }));

    expect(result.problems.join('\n')).toMatch(/phone/i);
  });

  it('fails when it cannot read any text, so a blank result is never taken as clean', () => {
    const result = analysePdf(Buffer.from('%PDF-1.7\n1 0 obj\n<< >>\nendobj\n%%EOF\n', 'latin1'));

    expect(result.problems.join('\n')).toMatch(/no readable text/i);
  });

  it('fails on an encrypted file', () => {
    const encrypted = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Encrypt 2 0 R >>\nendobj\n%%EOF\n', 'latin1');

    expect(analysePdf(encrypted).problems.join('\n')).toMatch(/encrypted/i);
  });
});

describe('the published résumé', () => {
  const resumeFile = join(projectRoot, 'public', 'resume.pdf');
  const denylistFile = join(projectRoot, DENYLIST_PATH);

  it.skipIf(!existsSync(resumeFile))('has a readable text layer with no phone, email or address in it', () => {
    const denied = existsSync(denylistFile) ? parseDenylist(readFileSync(denylistFile, 'utf8')) : [];
    const result = analysePdf(readFileSync(resumeFile), denied);

    expect(result.problems, result.problems.join('\n')).toEqual([]);
  });
});
