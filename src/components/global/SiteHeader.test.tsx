import { describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { SiteHeader } from './SiteHeader';

const router = vi.hoisted(() => ({ pathname: '/' as string | null }));
vi.mock('next/navigation', () => ({ usePathname: () => router.pathname }));

function currentLinks(pathname: string | null): string[] {
  router.pathname = pathname;
  render(<SiteHeader />);
  return screen
    .getAllByRole('link')
    .filter((link) => link.getAttribute('aria-current') === 'page')
    .map((link) => link.textContent ?? '');
}

describe('SiteHeader', () => {
  it('has a banner landmark with a navigation named Main', () => {
    render(<SiteHeader />);

    const banner = screen.getByRole('banner');
    expect(within(banner).getByRole('navigation', { name: 'Main' })).toBeInTheDocument();
  });

  // next/link adds the trailing slash from next.config.mjs only in the real build (the built
  // pages link to /about/ and /contact/), so the test environment sees the slashless form.
  it('links to Home, About and Contact only', () => {
    render(<SiteHeader />);

    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(within(nav).queryByRole('link', { name: 'Projects' })).not.toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Contact' })).toHaveAttribute('href', '/contact');
    expect(within(nav).getAllByRole('link')).toHaveLength(3);
  });

  it('marks only About as the current page on /about/ and on /about', () => {
    expect(currentLinks('/about/')).toEqual(['About']);
    cleanup();
    expect(currentLinks('/about')).toEqual(['About']);
  });

  it('marks only Home as the current page on /', () => {
    expect(currentLinks('/')).toEqual(['Home']);
  });

  it('draws the current note flat, heavier and bold, and the others tilted', () => {
    router.pathname = '/about/';
    render(<SiteHeader />);

    const current = screen.getByRole('link', { name: 'About' });
    expect(current.className).not.toMatch(/rotate-/);
    expect(current.className).toContain('border-4');
    expect(current.className).toContain('aria-[current=page]:border-ink');
    expect(current.className).toContain('aria-[current=page]:font-bold');
    for (const name of ['Home', 'Contact']) {
      const other = screen.getByRole('link', { name });
      expect(other.className).toMatch(/(^|\s)-?rotate-\d/);
      expect(other.className).toContain('border-rule');
      expect(other.className).toContain('border-4');
      expect(other.className).not.toContain('aria-[current=page]:border-4');
    }
  });

  it('gives every note the same box, with a narrow tape', () => {
    render(<SiteHeader />);

    for (const link of screen.getAllByRole('link')) {
      expect(link.className.match(/(^|\s)border-\d/g)).toHaveLength(1);
      expect(link.className).toContain('border-4');
      expect(link.className).not.toMatch(/aria-\[current=page\]:border-\d/);
      expect(link.querySelector('[aria-hidden]')?.className).toContain('w-12');
      expect(link.querySelector('[aria-hidden]')?.className).not.toContain('w-24');
    }
  });

  it('gives every note a 44 px target and keeps the three notes in one row', () => {
    render(<SiteHeader />);

    for (const link of screen.getAllByRole('link')) {
      expect(link.className).toContain('min-h-11');
    }
    const row = screen.getByRole('list');
    expect(row.className).toMatch(/(^|\s)flex(\s|$)/);
    expect(row.className).not.toContain('flex-wrap');
  });

  it('has no bar: no bottom border, no strip background and no underlined tabs', () => {
    render(<SiteHeader />);

    const header = screen.getByRole('banner');
    expect(header.className).not.toMatch(/border|bg-/);
    for (const link of screen.getAllByRole('link')) {
      expect(link.className.replace('no-underline', '')).not.toMatch(/underline|decoration/);
    }
  });

  it('has the three links in the static HTML', () => {
    router.pathname = '/';
    const markup = renderToString(<SiteHeader />);

    expect(markup).toMatch(/<header/);
    expect(markup).toMatch(/<nav[^>]*aria-label="Main"/);
    expect(markup.match(/<a /g)).toHaveLength(3);
    for (const label of ['Home', 'About', 'Contact']) {
      expect(markup).toContain(label);
    }
  });

  it('keeps the same DOM nodes when it hydrates', async () => {
    router.pathname = '/about/';
    const header = <SiteHeader />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(header);
    document.body.appendChild(container);
    const nodes = [...container.querySelectorAll('header, nav, ul, li, a')];
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, header);
      });

      expect(nodes).toHaveLength(9);
      expect(errors).not.toHaveBeenCalled();
      nodes.forEach((node, index) => expect(container.querySelectorAll('header, nav, ul, li, a')[index]).toBe(node));
    } finally {
      errors.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });

  it('marks Contact as current on its own page', () => {
    expect(currentLinks('/contact/')).toEqual(['Contact']);
  });

  it('marks no link as current when there is no router path', () => {
    expect(currentLinks(null)).toEqual([]);
  });

  it('marks no link as current on a case-study page', () => {
    expect(currentLinks('/projects/3d-card-game/')).toEqual([]);
  });
});
