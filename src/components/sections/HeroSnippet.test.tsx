import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { HeroSnippet } from './HeroSnippet';

const expectedText = [
  'const developer = {',
  '  role: "Aspiring Full-Stack Developer",',
  '  frontend: "Making things look pretty",',
  '  backend: "Making things actually work",',
  "  status: \"git commit -m 'still learning'\"",
  '};',
].join('\n');

describe('HeroSnippet', () => {
  it('holds the snippet text exactly, so copy and paste gives the snippet', () => {
    render(<HeroSnippet />);

    expect(screen.getByRole('figure').querySelector('pre code')?.textContent).toBe(expectedText);
  });

  it('is a figure named by its caption, with a pre and a code element', () => {
    const { container } = render(<HeroSnippet />);

    expect(screen.getByRole('figure', { name: 'About me, as code' })).toBeInTheDocument();
    expect(container.querySelector('figure pre > code')).not.toBeNull();
  });

  it('gives each card its own caption id, so two cards on a page do not clash', () => {
    const { container } = render(
      <>
        <HeroSnippet />
        <HeroSnippet />
      </>,
    );
    const ids = [...container.querySelectorAll('figcaption')].map((caption) => caption.id);

    expect(new Set(ids).size).toBe(2);
    expect(screen.getAllByRole('figure', { name: 'About me, as code' })).toHaveLength(2);
  });

  it('renders nothing for an empty snippet', () => {
    const { container } = render(<HeroSnippet lines={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('is plain static markup with no button, link or focus stop', () => {
    const { container } = render(<HeroSnippet />);

    expect(container.querySelector('button, a, [tabindex]')).toBeNull();
  });

  it('keeps the same DOM nodes when it hydrates', async () => {
    const snippet = <HeroSnippet />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(snippet);
    document.body.appendChild(container);
    const figure = container.querySelector('figure');
    const code = container.querySelector('code');
    const firstSpan = container.querySelector('code span');
    const captionId = container.querySelector('figcaption')?.id;

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, snippet);
      });

      expect(container.querySelector('figure')).toBe(figure);
      expect(container.querySelector('code')).toBe(code);
      expect(container.querySelector('code span')).toBe(firstSpan);
      expect(container.querySelector('code')?.textContent).toBe(expectedText);
      expect(container.querySelector('figcaption')?.id).toBe(captionId);
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });

  it('colours the snippet only with colours that read at AA on the white card', () => {
    const css = readFileSync('src/app/globals.css', 'utf8');
    const token = (name: string) => {
      const match = css.match(new RegExp(`--color-${name}:\\s*#([0-9A-Fa-f]{6})`));
      if (!match) throw new Error(`token ${name} missing`);
      return match[1];
    };
    const channel = (hex: string, at: number) => {
      const value = parseInt(hex.slice(at, at + 2), 16) / 255;
      return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    const luminance = (hex: string) =>
      0.2126 * channel(hex, 0) + 0.7152 * channel(hex, 2) + 0.0722 * channel(hex, 4);
    const ratio = (a: string, b: string) => {
      const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
      return (light + 0.05) / (dark + 0.05);
    };

    const { container } = render(<HeroSnippet />);
    const used = new Set<string>();
    container.querySelectorAll('code span').forEach((span) => {
      span.className
        .split(' ')
        .filter((name) => name.startsWith('text-'))
        .forEach((name) => used.add(name.slice(5)));
    });

    expect(used.size).toBeGreaterThanOrEqual(2);
    used.forEach((name) => {
      expect(ratio(token(name), token('surface'))).toBeGreaterThanOrEqual(4.5);
    });
  });
});
