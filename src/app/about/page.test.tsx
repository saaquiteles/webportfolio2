import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { act, render, screen, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { ARRIVAL_KEY, markArrival } from '@/components/animations/arrival';
import { SiteHeader } from '@/components/global/SiteHeader';
import About, { metadata } from './page';
import { profile } from '@/data/profile';
import { findPrivacyIssues } from '@/lib/privacy';

const router = vi.hoisted(() => ({ pathname: '/about/' as string | null }));
vi.mock('next/navigation', () => ({ usePathname: () => router.pathname }));

describe('About page', () => {
  it('sets the page title to About', () => {
    expect(metadata.title).toBe('About');
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('has one level-1 heading, a main landmark and an Experience section', () => {
    render(<About />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('About');
    expect(screen.getByRole('main')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Experience' })).toBeInTheDocument();
  });

  it('draws the one level-1 heading as a taped note above the photo, not as a link', () => {
    render(<About />);

    const h1 = screen.getByRole('heading', { level: 1, name: 'About' });
    const note = h1.closest('[data-page-note]') as HTMLElement;
    expect(h1.closest('a')).toBeNull();
    expect(h1.children).toHaveLength(0);
    expect(note.className).toContain('border-4');
    expect(note.className).toMatch(/(^|\s)-?rotate-\d/);
    expect(note.querySelector('[aria-hidden="true"]')).not.toBeNull();
    const photo = screen.getByRole('img', { name: /graduation gown/ });
    expect(h1.compareDocumentPosition(photo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('has no developer.about() text, in the browser tree or the server HTML', () => {
    const { container } = render(<About />);

    expect(container.textContent).not.toContain('developer.about()');
    expect(renderToString(<About />)).not.toContain('developer.about()');
    expect(container.querySelector('[data-echo], [data-run]')).toBeNull();
  });

  it('shows the heading note first under main in the server HTML', () => {
    const html = renderToString(<About />);

    expect(html).toMatch(
      /<main[^>]*><div data-page-note="true" class="[^"]*border-4[^"]*"><div aria-hidden="true"[^>]*><\/div><h1 class="[^"]*">About<\/h1><\/div>/,
    );
  });

  it('keeps the same heading note node when About hydrates', async () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<About />);
    document.body.appendChild(container);
    const h1 = container.querySelector('h1');
    const note = container.querySelector('[data-page-note]');
    const tape = container.querySelector('[data-page-note] > div');
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, <About />);
      });

      expect(h1).not.toBeNull();
      expect(note).not.toBeNull();
      expect(tape).not.toBeNull();
      expect(errors).not.toHaveBeenCalled();
      expect(container.querySelector('h1')).toBe(h1);
      expect(container.querySelector('[data-page-note]')).toBe(note);
      expect(container.querySelector('[data-page-note] > div')).toBe(tape);
    } finally {
      errors.mockRestore();
      act(() => root?.unmount());
      container.remove();
    }
  });

  it('sits beside a row with two links and an empty About place on /about/', () => {
    router.pathname = '/about/';
    render(
      <>
        <SiteHeader />
        <About />
      </>,
    );

    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(within(nav).getAllByRole('link').map((link) => link.textContent)).toEqual(['Home', 'Contact']);
    expect(within(nav).queryByRole('link', { name: 'About' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    const slot = nav.querySelector('span[aria-hidden="true"]') as HTMLElement;
    expect(slot).toHaveTextContent('About');
    expect(slot.className).toContain('invisible');
    expect(slot.className).toContain('border-4');
    expect(slot.className).toContain('px-4');
    expect(slot.className).toContain('min-h-11');
  });

  it('moves focus to the heading only when the run-about flag is set', () => {
    const first = render(<About />);
    expect(document.body).toHaveFocus();
    first.unmount();

    markArrival();
    render(<About />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(sessionStorage.getItem(ARRIVAL_KEY)).toBeNull();
  });

  it('shows the intro and both roles', () => {
    render(<About />);

    expect(screen.getByText(profile.intro)).toBeInTheDocument();
    expect(screen.getByText('Programmer/Analyst')).toBeInTheDocument();
    expect(screen.getByText('Software Developer Intern')).toBeInTheDocument();
  });

  it('shows the profile photo with alt text and no placeholder', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', undefined);
    render(<About />);

    const photo = screen.getByRole('img', {
      name: 'Sean Argie A. Quiteles in a Mapúa University graduation gown',
    });
    expect(photo).toHaveAttribute('src', '/images/sean-quiteles.webp');
    expect(screen.queryByText('TODO(human): photo')).not.toBeInTheDocument();
  });

  it('lists Education with the degree, school, specialization and dates', () => {
    render(<About />);

    expect(screen.getByRole('heading', { level: 2, name: 'Education' })).toBeInTheDocument();
    const degree = screen.getByRole('heading', {
      level: 3,
      name: 'BS Computer Engineering (UNIX Administration specialization)',
    });
    const item = degree.closest('li');
    expect(item).toHaveTextContent('Mapúa University');
    expect(item).toHaveTextContent('Aug 2018 – Jan 2026');
  });

  it('lists the Also section with the certification and the Japan site visits', () => {
    render(<About />);

    expect(screen.getByRole('heading', { level: 2, name: 'Also' })).toBeInTheDocument();
    const cert = screen.getByRole('heading', { level: 3, name: /Associate Data Engineer/ });
    expect(cert.closest('li')).toHaveTextContent('DataCamp');
    expect(cert.closest('li')).toHaveTextContent('Aug 2026');
    const japan = screen.getByRole('heading', { level: 3, name: /Japan/ });
    expect(japan.closest('li')).toHaveTextContent('Nov 2024');
  });

  it('lists the Skills section after Also, with the groups and a skill', () => {
    render(<About />);

    const also = screen.getByRole('heading', { level: 2, name: 'Also' });
    const skills = screen.getByRole('heading', { level: 2, name: 'Skills' });
    expect(also.compareDocumentPosition(skills) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('heading', { level: 3, name: 'Back end' })).toBeInTheDocument();
    expect(screen.getByText('Spring Boot')).toBeInTheDocument();
  });

  it('ends with the Résumé section, after Skills', () => {
    render(<About />);

    const headings = screen.getAllByRole('heading', { level: 2 });
    expect(headings.at(-1)).toHaveTextContent('Résumé');
    expect(screen.getByRole('button', { name: 'Pull out the résumé' })).toBeInTheDocument();
    const download = screen.getByRole('link', { name: 'Download résumé (PDF)' });
    expect(download).toHaveAttribute('href', '/resume.pdf');
    expect(download).toHaveAttribute('download');
  });

  it('shows no phone number, email address or street-address word on the page, the Résumé section included', () => {
    render(<About />);
    const walker = document.createTreeWalker(screen.getByRole('main'), NodeFilter.SHOW_TEXT);
    const words: string[] = [];
    for (let node = walker.nextNode(); node; node = walker.nextNode()) words.push(node.textContent ?? '');
    const text = words.join(' ');

    expect(text).toContain('Résumé');
    expect(findPrivacyIssues(text)).toEqual([]);
    expect(text).not.toContain('@');
    expect(text).not.toMatch(/\+?\d[\d\s().-]{7,}\d/);
    expect(text).not.toMatch(/\b(street|st|avenue|ave|road|rd|boulevard|blvd|barangay|brgy|subdivision|village|zip)\b/i);
  });
});
