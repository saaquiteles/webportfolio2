import { describe, expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

const captured = vi.hoisted(() => ({ props: undefined as Record<string, unknown> | undefined }));

vi.mock('react', async (importOriginal) => {
  const actual = await importOriginal<typeof import('react')>();
  return {
    ...actual,
    ViewTransition: (props: Record<string, unknown> & { children: React.ReactNode }) => {
      captured.props = props;
      return props.children;
    },
  };
});

import { HeroCardTransition } from './HeroCardTransition';

describe('HeroCardTransition', () => {
  it('names the card hero-card and morphs it only for the run-about navigation', () => {
    renderToStaticMarkup(
      <HeroCardTransition>
        <p>card</p>
      </HeroCardTransition>,
    );

    expect(captured.props).toMatchObject({
      name: 'hero-card',
      share: { 'run-about': 'morph', default: 'none' },
      default: 'none',
    });
  });

  it('adds no element to the page', () => {
    const html = renderToStaticMarkup(
      <HeroCardTransition>
        <p>card</p>
      </HeroCardTransition>,
    );

    expect(html).toBe('<p>card</p>');
  });
});
