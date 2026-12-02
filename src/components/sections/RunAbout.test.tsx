import { describe, expect, it, vi } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { RunAbout } from './RunAbout';

describe('RunAbout', () => {
  it('is a link to the About page with the full accessible name', () => {
    render(<RunAbout />);

    expect(screen.getByRole('link', { name: 'developer.about(), opens the About page' })).toHaveAttribute(
      'href',
      '/about',
    );
  });

  it('shows ▶ developer.about() and keeps the triangle out of the name', () => {
    const { container } = render(<RunAbout />);
    const link = screen.getByRole('link');
    const visible = [...link.childNodes]
      .filter((node) => !(node instanceof HTMLElement && node.classList.contains('sr-only')))
      .map((node) => node.textContent)
      .join('');

    expect(visible).toBe('▶ developer.about()');
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe('▶');
    expect(link).toHaveAttribute('data-run');
  });

  it('keeps the same DOM nodes when it hydrates', async () => {
    const control = <RunAbout />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(control);
    document.body.appendChild(container);
    const link = container.querySelector('a');
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, control);
      });

      expect(link).not.toBeNull();
      expect(errors).not.toHaveBeenCalled();
      expect(container.querySelector('a')).toBe(link);
    } finally {
      errors.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });
});
