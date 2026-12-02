import { useId } from 'react';
import { heroSnippet, type SnippetKind, type SnippetLine } from '@/data/hero-snippet';
import { Tape } from './Tape';

interface HeroSnippetProps {
  lines?: SnippetLine[];
  className?: string;
}

const kindClass: Record<SnippetKind, string> = {
  keyword: 'text-tomato',
  property: 'text-blueprint',
  string: 'text-ink',
  punctuation: 'text-muted',
  plain: 'text-ink',
};

// The lines wrap inside the card instead of scrolling, so the pre needs no focus stop.
export function HeroSnippet({ lines = heroSnippet, className = '' }: HeroSnippetProps) {
  const captionId = useId();
  if (lines.length === 0) return null;

  return (
    <figure
      aria-labelledby={captionId}
      className={`relative m-0 w-fit max-w-full border-2 border-rule bg-surface p-6 ${className}`}
    >
      <Tape />
      <figcaption id={captionId} className="mb-3 font-mono text-sm text-muted">
        About me, as code
      </figcaption>
      <pre className="m-0 font-mono text-sm break-words whitespace-pre-wrap">
        <code>
          {lines.map((line, lineIndex) => (
            <span key={lineIndex}>
              {line.map((segment, segmentIndex) => (
                <span key={segmentIndex} className={kindClass[segment.kind]}>
                  {segment.text}
                </span>
              ))}
              {lineIndex < lines.length - 1 ? '\n' : null}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
