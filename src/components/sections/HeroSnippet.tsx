import type { CSSProperties } from 'react';
import { heroSnippet, type SnippetKind, type SnippetLine } from '@/data/hero-snippet';
import { Tape } from './Tape';

interface HeroSnippetProps {
  lines?: SnippetLine[];
  className?: string;
  typed?: boolean;
  large?: boolean;
}

const kindClass: Record<SnippetKind, string> = {
  keyword: 'text-tomato',
  property: 'text-blueprint',
  string: 'text-ink',
  punctuation: 'text-muted',
  plain: 'text-ink',
};

const MAX_DELAY_MS = 2600;
const STEP_MS = 14;

// The lines wrap inside the card instead of scrolling, so the pre needs no focus stop.
export function HeroSnippet({ lines = heroSnippet, className = '', typed = false, large = false }: HeroSnippetProps) {
  if (lines.length === 0) return null;

  const visible = lines.reduce(
    (sum, line) => sum + line.reduce((n, segment) => n + segment.text.replace(/\s/g, '').length, 0),
    0,
  );
  const step = Math.min(STEP_MS, MAX_DELAY_MS / Math.max(visible, 1));
  const cursorDelay = Math.round(Math.max(visible - 1, 0) * step);
  let typedCount = 0;

  const typeText = (text: string) =>
    [...text].map((char, charIndex) => {
      if (/\s/.test(char)) return char;
      const delay = Math.round(typedCount++ * step);
      return (
        <span key={charIndex} data-typed style={{ '--type-delay': `${delay}ms` } as CSSProperties}>
          {char}
        </span>
      );
    });

  return (
    <figure
      aria-label="About me, as code"
      className={`relative border-2 border-rule bg-surface ${large ? 'mx-auto w-fit max-w-full p-6 lg:p-8' : 'm-0 w-fit max-w-full p-6'} ${className}`}
    >
      <Tape />
      <pre
        className={`m-0 font-mono break-words whitespace-pre-wrap ${large ? 'text-code-sm sm:text-lg md:text-code-md lg:text-code-lg xl:text-code-xl' : 'text-sm'}`}
      >
        <code>
          {lines.map((line, lineIndex) => (
            <span key={lineIndex}>
              {line.map((segment, segmentIndex) => (
                <span key={segmentIndex} className={kindClass[segment.kind]}>
                  {typed ? typeText(segment.text) : segment.text}
                </span>
              ))}
              {lineIndex < lines.length - 1 ? '\n' : null}
            </span>
          ))}
          {typed ? (
            <span
              data-cursor
              aria-hidden="true"
              style={{ '--cursor-delay': `${cursorDelay}ms` } as CSSProperties}
            />
          ) : null}
        </code>
      </pre>
    </figure>
  );
}
