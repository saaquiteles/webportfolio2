import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { profile } from '@/data/profile';
import { heroSnippet } from '@/data/hero-snippet';
import { HeroSnippet } from './HeroSnippet';

const expectedText = [
  'const developer = {',
  `  name: "${profile.name}",`,
  '  role: "Programmer/Analyst",',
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

  it('is a figure named by its aria-label with no visible caption, with a pre and a code element', () => {
    const { container } = render(<HeroSnippet />);

    expect(container.querySelector('figcaption')).toBeNull();
    expect(screen.queryByText('About me, as code')).not.toBeInTheDocument();
    expect(screen.getByRole('figure', { name: 'About me, as code' })).toBeInTheDocument();
    expect(container.querySelector('figure pre > code')).not.toBeNull();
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

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, snippet);
      });

      expect(container.querySelector('figure')).toBe(figure);
      expect(container.querySelector('code')).toBe(code);
      expect(container.querySelector('code span')).toBe(firstSpan);
      expect(container.querySelector('code')?.textContent).toBe(expectedText);
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });

  it('has no typing spans and no cursor unless it is asked to type', () => {
    const { container } = render(<HeroSnippet />);

    expect(container.querySelectorAll('[data-typed]')).toHaveLength(0);
    expect(container.querySelector('[data-cursor]')).toBeNull();
  });

  it('keeps the exact snippet text when typed, and the cursor adds no text', () => {
    const { container } = render(<HeroSnippet typed />);
    const cursor = container.querySelector('[data-cursor]');

    expect(container.querySelector('pre code')?.textContent).toBe(expectedText);
    expect(cursor).not.toBeNull();
    expect(cursor?.textContent).toBe('');
  });

  it('wraps every non-blank character once, with a delay that strictly increases to at most 2600 ms', () => {
    const { container } = render(<HeroSnippet typed />);
    const typed = [...container.querySelectorAll<HTMLElement>('[data-typed]')];
    const delays = typed.map((span) => parseFloat(span.style.getPropertyValue('--type-delay')));

    expect(typed.map((span) => span.textContent).join('')).toBe(expectedText.replace(/\s/g, ''));
    delays.forEach((delay, index) => {
      expect(Number.isFinite(delay)).toBe(true);
      if (index > 0) expect(delay).toBeGreaterThan(delays[index - 1]);
    });
    expect(delays[delays.length - 1]).toBeLessThanOrEqual(2600);
  });

  it('puts the cursor after the last character', () => {
    const { container } = render(<HeroSnippet typed />);
    const typed = container.querySelectorAll('[data-typed]');
    const last = typed[typed.length - 1];
    const cursor = container.querySelector('[data-cursor]')!;

    expect(last.compareDocumentPosition(cursor) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps the colour spans around the typed characters', () => {
    const { container } = render(<HeroSnippet typed />);
    const first = container.querySelector('[data-typed]')!;

    expect(first.parentElement).toHaveClass('text-tomato');
  });

  it('starts the cursor when the last character has appeared', () => {
    const { container } = render(<HeroSnippet typed />);
    const typed = container.querySelectorAll<HTMLElement>('[data-typed]');
    const last = typed[typed.length - 1].style.getPropertyValue('--type-delay');
    const cursor = container.querySelector<HTMLElement>('[data-cursor]')!;

    expect(cursor.style.getPropertyValue('--cursor-delay')).toBe(last);
  });

  it('steps the mono type up with the screen only when large', () => {
    const { container, rerender } = render(<HeroSnippet large />);
    expect(container.querySelector('pre')).toHaveClass('text-code-sm', 'sm:text-lg', 'md:text-code-md', 'lg:text-code-lg', 'xl:text-code-xl');

    rerender(<HeroSnippet />);
    expect(container.querySelector('pre')).toHaveClass('text-sm');
    expect(container.querySelector('pre')).not.toHaveClass('md:text-2xl');
    expect(container.querySelector('pre')).not.toHaveClass('lg:text-code-lg');
  });

  it('uses font-size tokens that exist in the theme for the custom steps', () => {
    const css = readFileSync('src/app/globals.css', 'utf8');
    const { container } = render(<HeroSnippet large />);
    const used = (container.querySelector('pre')?.className ?? '')
      .split(' ')
      .map((name) => name.replace(/^.*:/, ''))
      .filter((name) => name.startsWith('text-code-'));

    expect(used).toHaveLength(4);
    used.forEach((name) => {
      expect(css).toMatch(new RegExp(`--${name}:\\s*[\\d.]+rem`));
    });
  });

  it('keeps the longest line on one line from 640 px up, with a classic scrollbar and 20 px to spare', () => {
    const css = readFileSync('src/app/globals.css', 'utf8');
    const tailwind = readFileSync('node_modules/tailwindcss/theme.css', 'utf8');
    const rem = (name: string) => {
      const match = (css.match(new RegExp(`--${name}:\\s*([\\d.]+)rem`)) ??
        tailwind.match(new RegExp(`--${name}:\\s*([\\d.]+)rem`)))?.[1];
      if (!match) throw new Error(`size ${name} missing`);
      return parseFloat(match) * 16;
    };
    const chars = Math.max(
      ...heroSnippet.map((line) => line.reduce((sum, segment) => sum + segment.text.length, 0)),
    );
    const { container } = render(<HeroSnippet large />);
    const preClasses = (container.querySelector('pre')?.className ?? '').split(' ');
    const cardClasses = (container.querySelector('figure')?.className ?? '').split(' ');
    const widths: Record<string, number> = { base: 0, sm: 640, md: 768, lg: 1024, xl: 1280 };
    const prefixOf = (name: string) => (name.includes(':') ? name.split(':')[0] : 'base');
    const latest = (classes: string[], pattern: RegExp, width: number) =>
      classes
        .filter((name) => pattern.test(name) && widths[prefixOf(name)] <= width)
        .sort((x, y) => widths[prefixOf(x)] - widths[prefixOf(y)])
        .pop()!;
    const scrollbar = 17;
    const pagePadding = 80;
    const border = 4;
    const wideCap = 90 * 16;

    [640, 768, 1024, 1280].forEach((width) => {
      const size = rem(latest(preClasses, /text-/, width).replace(/^.*:/, ''));
      const padding = parseInt(latest(cardClasses, /(^|:)p-\d+$/, width).replace(/^.*p-/, ''), 10) * 4;
      const line = 0.6 * size * chars;
      const box = (available: number) => available - pagePadding - border - 2 * padding;

      expect(line + 20).toBeLessThanOrEqual(box(width - scrollbar));
      if (width === 1280) expect(line + 20).toBeLessThanOrEqual(box(wideCap));
    });
  });

  it('shows the name line above the role line', () => {
    const { container } = render(<HeroSnippet />);
    const text = container.querySelector('code')?.textContent ?? '';

    expect(text.indexOf(`name: "${profile.name}"`)).toBeGreaterThan(-1);
    expect(text.indexOf('name:')).toBeLessThan(text.indexOf('role:'));
  });

  it('hugs its code and sits centred when large, so the left and right padding stay equal', () => {
    const { rerender } = render(<HeroSnippet large />);
    expect(screen.getByRole('figure')).toHaveClass('w-fit', 'max-w-full', 'mx-auto');
    expect(screen.getByRole('figure')).not.toHaveClass('w-full');

    rerender(<HeroSnippet />);
    expect(screen.getByRole('figure')).not.toHaveClass('mx-auto');
  });

  it('renders nothing for an empty snippet even when typed', () => {
    const { container } = render(<HeroSnippet lines={[]} typed />);

    expect(container).toBeEmptyDOMElement();
  });

  it('keeps the same DOM nodes when the typed card hydrates', async () => {
    const snippet = <HeroSnippet typed />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(snippet);
    document.body.appendChild(container);
    const figure = container.querySelector('figure');
    const firstTyped = container.querySelector('[data-typed]');
    const cursor = container.querySelector('[data-cursor]');
    const count = container.querySelectorAll('[data-typed]').length;
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, snippet);
      });

      expect(errors).not.toHaveBeenCalled();
      expect(container.querySelector('figure')).toBe(figure);
      expect(container.querySelector('[data-typed]')).toBe(firstTyped);
      expect(container.querySelector('[data-cursor]')).toBe(cursor);
      expect(container.querySelectorAll('[data-typed]')).toHaveLength(count);
      expect(container.querySelector('code')?.textContent).toBe(expectedText);
    } finally {
      errors.mockRestore();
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
