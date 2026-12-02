import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { act, render, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { SiteHeader } from '@/components/global/SiteHeader';
import Home from './page';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { heroSnippet, typingEndMs } from '@/data/hero-snippet';

const router = vi.hoisted(() => ({ pathname: '/' as string | null }));
vi.mock('next/navigation', () => ({ usePathname: () => router.pathname }));

describe('Home page', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('shows exactly one level-1 heading', () => {
    render(<Home />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('uses the approved headline as a screen-reader-only level-1 heading in plain text', () => {
    render(<Home />);
    const h1 = screen.getByRole('heading', {
      level: 1,
      name: 'I build full-stack apps with Spring Boot and React.',
    });

    expect(h1).toHaveClass('sr-only');
    expect(h1.textContent).toBe('I build full-stack apps with Spring Boot and React.');
    expect(h1.querySelector('[data-letter]')).toBeNull();
  });

  it('shows no visible copy of the headline outside the level-1 heading', () => {
    const { container } = render(<Home />);
    const copies = [...container.querySelectorAll('*')].filter(
      (node) =>
        node.textContent?.includes('I build full-stack apps') && !node.closest('h1'),
    );

    expect(copies.filter((node) => node.children.length === 0)).toHaveLength(0);
  });

  it('shows the typed code card in the hero, with the name inside it', () => {
    const { container } = render(<Home />);
    const figure = screen.getByRole('figure', { name: 'About me, as code' });

    expect(screen.getAllByRole('figure')).toHaveLength(1);
    expect(container.querySelector('section')).toContainElement(figure);
    expect(figure.querySelector('[data-typed]')).not.toBeNull();
    expect(figure.querySelector('code')?.textContent).toContain(profile.name);
  });

  it('has no name tag, no sketch arrow, no tagline and no email link in the hero', () => {
    const { container } = render(<Home />);

    expect(container.querySelector('p.-rotate-2')).toBeNull();
    expect(container.querySelector('svg.sketch-draw')).toBeNull();
    expect(screen.queryByText(profile.tagline)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: profile.email })).not.toBeInTheDocument();
    expect(container.querySelector('a[href^="mailto:"]')).toBeNull();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('lets the hero use the wider cap while the projects keep the page column', () => {
    render(<Home />);

    expect(screen.getByRole('main')).toHaveClass('max-w-wide');
    const heading = screen.getByRole('heading', { level: 2, name: 'Projects' });
    expect(heading.parentElement).toHaveClass('mx-auto', 'max-w-page-inner');
    expect(heading.parentElement).toContainElement(screen.getAllByRole('list')[0]);
  });

  it('shows one card per project in data order, the thesis first, in a tilted grid', () => {
    render(<Home />);

    const cards = screen.getAllByRole('listitem').filter((item) => item.querySelector('article'));
    expect(cards).toHaveLength(projects.length);
    expect(cards.map((card) => card.querySelector('h2')?.textContent)).toEqual(
      projects.map((project) => project.title),
    );
    expect(cards[0]).toHaveTextContent('A Vision System That Tells Cockatiels Apart');
    cards.forEach((card, index) => {
      expect(card).toHaveClass(index % 2 === 0 ? 'rotate-1' : '-rotate-1');
    });
    expect(cards[0].parentElement).toHaveClass('grid', 'grid-cols-1');
  });

  it('offers a Pick up button on every card', () => {
    render(<Home />);

    expect(screen.getAllByRole('button', { name: /^Pick up/ })).toHaveLength(projects.length);
  });

  it('has every Pick up button in the server HTML as hidden, so no dead control shows without JavaScript', () => {
    const html = renderToString(<Home />);
    const buttons = html.match(/<button[^>]*>/g) ?? [];

    expect(buttons).toHaveLength(projects.length);
    buttons.forEach((button) => expect(button).toContain('hidden'));
  });

  it('lists the projects under a Projects heading', () => {
    render(<Home />);

    expect(screen.getByRole('heading', { level: 2, name: 'Projects' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'A Vision System That Tells Cockatiels Apart case study' }),
    ).toHaveAttribute('href', '/projects/cockatiel-recognition');
    expect(screen.getByRole('link', { name: 'This portfolio case study' })).toHaveAttribute(
      'href',
      '/projects/portfolio',
    );
    expect(screen.getByRole('link', { name: '3D Card Game case study' })).toBeInTheDocument();
  });

  it('has a main landmark', () => {
    render(<Home />);
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('shows no scroll ruler when motion is not known to be allowed', () => {
    const { container } = render(<Home />);
    expect(container.querySelector('.fixed[aria-hidden="true"]')).toBeNull();
  });

  it('shows one decorative scroll ruler when motion is allowed', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const { container } = render(<Home />);
    expect(container.querySelectorAll('div.fixed[aria-hidden="true"]')).toHaveLength(1);
  });

  it('has no scroll ruler in the server HTML even when the browser allows motion', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: false,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const html = renderToString(<Home />);
    expect(html).not.toContain('pointer-events-none fixed');
  });

  it('has no depth transform in the server HTML', () => {
    const html = renderToString(<Home />);
    expect(html).not.toMatch(/style="[^"]*translate/);
    expect(html).not.toMatch(/style="[^"]*transform:(?!none)/);
  });

  it('has no developer.about() link or text under the card, in the browser tree or the server HTML', () => {
    const { container } = render(<Home />);

    expect(container.textContent).not.toContain('developer.about()');
    expect(screen.queryByRole('link', { name: /developer\.about/ })).not.toBeInTheDocument();
    expect(screen.getByRole('figure').closest('section')?.querySelector('a')).toBeNull();
    expect(container.querySelector('[data-run]')).toBeNull();
    const html = renderToString(<Home />);
    expect(html).not.toContain('developer.about()');
    expect(html).not.toContain('data-run');
  });

  it('starts the cursor blink when the typing ends', () => {
    const cursor = renderToString(<Home />).match(/<span[^>]*data-cursor[^>]*>/)?.[0] ?? '';

    expect(cursor).toContain(`--cursor-delay:${typingEndMs(heroSnippet)}ms`);
    expect(typingEndMs(heroSnippet)).toBeGreaterThan(0);
  });

  it('keeps the three notes in the row on /, with only Home current and About a normal link', () => {
    router.pathname = '/';
    render(
      <>
        <SiteHeader />
        <Home />
      </>,
    );

    const nav = screen.getByRole('navigation', { name: 'Main' });
    const links = within(nav).getAllByRole('link');
    expect(links.map((link) => link.textContent)).toEqual(['Home', 'About', 'Contact']);
    expect(links.filter((link) => link.getAttribute('aria-current') === 'page').map((link) => link.textContent)).toEqual([
      'Home',
    ]);
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute('href', '/about');
    expect(nav.querySelector('[aria-hidden="true"].invisible')).toBeNull();
  });

  it('wraps the hero card in the tilt wrapper', () => {
    render(<Home />);
    const figure = screen.getByRole('figure', { name: 'About me, as code' });
    const wrapper = figure.parentElement as HTMLElement;

    expect(wrapper).toHaveClass('relative', 'h-full', 'mx-auto', 'w-fit', 'max-w-full');
    expect(wrapper.querySelector('[aria-hidden="true"].shadow-2xl')).not.toBeNull();
  });

  it('keeps the card markup in the server HTML', () => {
    const html = renderToString(<Home />);

    expect(html).toContain('aria-label="About me, as code"');
    expect(html).toContain('data-typed');
    expect(html).toContain('data-cursor');
  });

  it('has the figure as the direct child of the tilt wrapper and nothing after the card in the hero', () => {
    const html = renderToString(<Home />);

    expect(html).toMatch(/<\/div><figure aria-label="About me, as code" class="relative border-2/);
    expect(html).toContain('</figure></div></section>');
  });

  it('keeps the same hero card nodes when Home hydrates on a fine pointer', async () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: !query.includes('reduce'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const container = document.createElement('div');
    container.innerHTML = renderToString(<Home />);
    document.body.appendChild(container);
    const figure = container.querySelector('figure');
    const typed = container.querySelector('[data-typed]');
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, <Home />);
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      expect(figure).not.toBeNull();
      expect(container.querySelector('figure')).toBe(figure);
      expect(container.querySelector('[data-typed]')).toBe(typed);
    } finally {
      errors.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });
});
