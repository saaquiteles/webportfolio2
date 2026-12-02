import { profile } from './profile';

export type SnippetKind = 'keyword' | 'property' | 'string' | 'punctuation' | 'plain';

export interface SnippetSegment {
  kind: SnippetKind;
  text: string;
}

export type SnippetLine = SnippetSegment[];

export const heroSnippet: SnippetLine[] = [
  [
    { kind: 'keyword', text: 'const' },
    { kind: 'plain', text: ' developer ' },
    { kind: 'punctuation', text: '= {' },
  ],
  [
    { kind: 'plain', text: '  ' },
    { kind: 'property', text: 'name' },
    { kind: 'punctuation', text: ': ' },
    { kind: 'string', text: `"${profile.name}"` },
    { kind: 'punctuation', text: ',' },
  ],
  [
    { kind: 'plain', text: '  ' },
    { kind: 'property', text: 'role' },
    { kind: 'punctuation', text: ': ' },
    { kind: 'string', text: '"Programmer/Analyst"' },
    { kind: 'punctuation', text: ',' },
  ],
  [
    { kind: 'plain', text: '  ' },
    { kind: 'property', text: 'frontend' },
    { kind: 'punctuation', text: ': ' },
    { kind: 'string', text: '"Making things look pretty"' },
    { kind: 'punctuation', text: ',' },
  ],
  [
    { kind: 'plain', text: '  ' },
    { kind: 'property', text: 'backend' },
    { kind: 'punctuation', text: ': ' },
    { kind: 'string', text: '"Making things actually work"' },
    { kind: 'punctuation', text: ',' },
  ],
  [
    { kind: 'plain', text: '  ' },
    { kind: 'property', text: 'status' },
    { kind: 'punctuation', text: ': ' },
    { kind: 'string', text: `"git commit -m 'still learning'"` },
  ],
  [{ kind: 'punctuation', text: '};' }],
];

const MAX_DELAY_MS = 2600;
const STEP_MS = 14;

function typedCount(lines: SnippetLine[]): number {
  return lines.reduce(
    (sum, line) => sum + line.reduce((n, segment) => n + segment.text.replace(/\s/g, '').length, 0),
    0,
  );
}

export function typingStepMs(lines: SnippetLine[]): number {
  return Math.min(STEP_MS, MAX_DELAY_MS / Math.max(typedCount(lines), 1));
}

export function typingEndMs(lines: SnippetLine[]): number {
  return Math.round(Math.max(typedCount(lines) - 1, 0) * typingStepMs(lines));
}
