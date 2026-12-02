'use client';

import type { CSSProperties, MouseEvent } from 'react';
import Link from 'next/link';
import { markArrival } from '@/components/animations/arrival';

interface RunAboutProps {
  delayMs?: number;
}

// A modified click opens a tab or window, so it must not leave a flag that a later visit would act on.
function handleClick(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  markArrival();
}

export function RunAbout({ delayMs = 0 }: RunAboutProps) {
  return (
    <Link
      href="/about/"
      transitionTypes={['run-about']}
      onClick={handleClick}
      data-run
      style={{ '--run-delay': `${delayMs}ms` } as CSSProperties}
      className="mx-auto mt-8 block w-fit -rotate-1 border-2 border-ink bg-surface px-4 py-2 font-mono text-lg text-ink hover:bg-ink hover:text-surface"
    >
      <span aria-hidden="true">▶</span> developer.about()
      <span className="sr-only">, opens the About page</span>
    </Link>
  );
}
