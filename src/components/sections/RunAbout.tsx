import type { CSSProperties } from 'react';
import Link from 'next/link';

interface RunAboutProps {
  delayMs?: number;
}

export function RunAbout({ delayMs = 0 }: RunAboutProps) {
  return (
    <Link
      href="/about/"
      data-run
      style={{ '--run-delay': `${delayMs}ms` } as CSSProperties}
      className="mx-auto mt-8 block w-fit -rotate-1 border-2 border-ink bg-surface px-4 py-2 font-mono text-lg text-ink hover:bg-ink hover:text-surface"
    >
      <span aria-hidden="true">▶</span> developer.about()
      <span className="sr-only">, opens the About page</span>
    </Link>
  );
}
