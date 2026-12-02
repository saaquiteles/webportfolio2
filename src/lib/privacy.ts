export const APPROVED_EMAIL = 'seanargieq@gmail.com';

// The first pattern is written as `6[3]` so this file does not match its own pattern.
// Up to two separator characters (space, dot, dash, bracket, slash) may sit between digits.
const PHONE_PATTERNS: readonly RegExp[] = [
  /\+6[3]/g,
  /(?<!\d)09(?:[\s.\-–()/_]{0,2}\d){9}(?!\d)/g,
  /(?<!\d)(?:00)?63[\s.\-–()/_]{0,2}9(?:[\s.\-–()/_]{0,2}\d){9}(?!\d)/g,
];

const EMAIL_PATTERN = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+/g;

export function findPrivacyIssues(text: string): string[] {
  const issues: string[] = [];

  for (const pattern of PHONE_PATTERNS) {
    issues.push(...Array.from(text.matchAll(pattern), (match) => match[0]));
  }
  for (const match of text.matchAll(EMAIL_PATTERN)) {
    if (match[0].toLowerCase() !== APPROVED_EMAIL) issues.push(match[0]);
  }

  return issues;
}

export function hasPrivateIgnoreLine(gitignore: string): boolean {
  return gitignore.split(/\r?\n/).some((line) => line.trim() === '/private/');
}

export const DENYLIST_PATH = 'private/never-publish.txt';

// One string per line; blank lines and lines starting with # are ignored.
export function parseDenylist(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line !== '' && !line.startsWith('#'));
}

function escapeForRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Case-insensitive. An entry that starts or ends with a letter or digit must not touch another
// letter or digit, so a listed word is not found inside a longer word.
export function findDeniedEntries(text: string, denied: readonly string[]): number[] {
  const hits: number[] = [];
  denied.forEach((entry, index) => {
    const before = /^[\p{L}\p{N}]/u.test(entry) ? '(?<![\\p{L}\\p{N}])' : '';
    const after = /[\p{L}\p{N}]$/u.test(entry) ? '(?![\\p{L}\\p{N}])' : '';
    if (new RegExp(before + escapeForRegExp(entry) + after, 'iu').test(text)) hits.push(index);
  });
  return hits;
}

// Reports the file and the entry number, never the string, so a failure does not print it.
export function findDeniedInFiles(
  files: ReadonlyArray<{ path: string; content: string }>,
  denied: readonly string[],
): string[] {
  return files.flatMap(({ path, content }) =>
    findDeniedEntries(content, denied).map((index) => `${path}: entry ${index + 1} of ${DENYLIST_PATH}`),
  );
}
