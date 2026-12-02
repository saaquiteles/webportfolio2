import { ViewTransition } from 'react';
import type { ReactNode } from 'react';

// Home and About give their card this same name, so React pairs the two and morphs one into the other.
// Only a navigation typed run-about morphs; header links, Back and Forward stay plain.
export function HeroCardTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition name="hero-card" share={{ 'run-about': 'morph', default: 'none' }} default="none">
      {children}
    </ViewTransition>
  );
}
