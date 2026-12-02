import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { PageNote } from './PageNote';

describe('PageNote', () => {
  it('has a level-1 heading with the visible text, not a link', () => {
    render(<PageNote>About</PageNote>);

    const h1 = screen.getByRole('heading', { level: 1, name: 'About' });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(h1).toHaveTextContent('About');
    expect(h1.closest('a')).toBeNull();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('keeps only text inside the heading, so no block element sits in it', () => {
    render(<PageNote>About</PageNote>);

    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.children).toHaveLength(0);
    expect(h1.className).not.toMatch(/border|rotate-|bg-/);
  });

  it('draws the note on a wrapper with the tape, holding the heading', () => {
    const { container } = render(<PageNote>About</PageNote>);

    const note = container.querySelector('[data-page-note]') as HTMLElement;
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(note).not.toBeNull();
    expect(note.tagName).toBe('DIV');
    expect(note).toContainElement(h1);
    expect(note.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(note.className).toMatch(/(^|\s)-?rotate-\d/);
    for (const name of ['relative', 'w-fit', 'max-w-full', 'border-4', 'border-ink', 'bg-surface']) {
      expect(note.className, name).toContain(name);
    }
    expect(h1.className).toContain('text-3xl');
  });

  it('adds the class it is given to the wrapper and renders the same in the server HTML', () => {
    const { container } = render(<PageNote className="mb-6">About</PageNote>);

    expect(container.querySelector('[data-page-note]')).toHaveClass('mb-6');
    expect(renderToString(<PageNote>About</PageNote>)).toMatch(
      /^<div data-page-note="true" class="[^"]*border-4[^"]*"><div aria-hidden="true"[^>]*><\/div><h1 class="[^"]*">About<\/h1><\/div>$/,
    );
  });
});
