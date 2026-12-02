import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '@testing-library/react';
import About, { metadata } from './page';
import { profile } from '@/data/profile';
import { findPrivacyIssues } from '@/lib/privacy';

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

  it('shows the echo card above the heading, in the server HTML too', () => {
    const { container } = render(<About />);

    const echo = container.querySelector('[data-echo]') as HTMLElement;
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(echo).toHaveTextContent('> developer.about()');
    expect(echo.compareDocumentPosition(h1) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(renderToString(<About />).replace(/<[^>]*>/g, '')).toContain('&gt; developer.about()');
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
