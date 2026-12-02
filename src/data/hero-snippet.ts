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
