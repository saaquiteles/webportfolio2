import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ResumeSheet } from './ResumeSheet';
import type { ResumeContent } from './ResumeSheet';
import { education, experience, highlights, skills } from '@/data/experience';
import { profile } from '@/data/profile';
import { formatMonth } from '@/lib/dates';
import { findPrivacyIssues } from '@/lib/privacy';

const CONTENT: ResumeContent = { name: profile.name, headline: profile.headline, experience, education, highlights, skills };

function textOf(container: HTMLElement) {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
  const lines: string[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const line = node.textContent?.trim();
    if (line) lines.push(line);
  }
  return lines;
}

function dates(start: string, end?: string) {
  return [formatMonth(start), '–', end ? formatMonth(end) : 'Present'];
}

describe('ResumeSheet', () => {
  it('renders exactly the name, headline, experience, education, Also items and skills from the site data, in that order', () => {
    const { container } = render(<ResumeSheet content={CONTENT} titleId="title" />);

    expect(textOf(container)).toEqual([
      'Résumé',
      profile.name,
      profile.headline,
      'Experience',
      ...experience.flatMap((entry) => [entry.role, entry.org, ...dates(entry.start, entry.end), entry.summary]),
      'Education',
      ...education.flatMap((entry) => [entry.degree, entry.school, ...dates(entry.start, entry.end)]),
      'Also',
      ...highlights.flatMap((item) => [item.title, item.org, formatMonth(item.date), ...(item.summary ? [item.summary] : [])]),
      'Skills',
      ...skills.flatMap((group) => [group.name, group.skills.map((skill) => skill.name).join(', ')]),
    ]);
  });

  it('contains no phone number, no email address and no street-address word', () => {
    const { container } = render(<ResumeSheet content={CONTENT} titleId="title" />);
    const text = textOf(container).join(' ');

    expect(findPrivacyIssues(text)).toEqual([]);
    expect(text).not.toContain('@');
    expect(text).not.toMatch(/\+?\d[\d\s().-]{7,}\d/);
    expect(text).not.toMatch(/\b(street|st|avenue|ave|road|rd|boulevard|blvd|barangay|brgy|subdivision|village|zip)\b/i);
  });

  it('is named by its Résumé heading', () => {
    render(<ResumeSheet content={CONTENT} titleId="title" />);

    expect(screen.getByRole('heading', { level: 2, name: 'Résumé' })).toHaveAttribute('id', 'title');
  });

  it('leaves out the Skills part when there are no skills, and any other part that is empty', () => {
    render(<ResumeSheet content={{ ...CONTENT, skills: [], highlights: [] }} titleId="title" />);

    expect(screen.queryByRole('heading', { name: 'Skills' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Also' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Experience' })).toBeInTheDocument();
  });

  it('shows the Download link only when there is a file', () => {
    const { rerender } = render(<ResumeSheet content={CONTENT} titleId="title" />);
    expect(screen.queryByRole('link', { name: /Download/ })).not.toBeInTheDocument();

    rerender(<ResumeSheet content={CONTENT} titleId="title" href="/resume.pdf" />);
    expect(screen.getByRole('link', { name: 'Download résumé (PDF)' })).toHaveAttribute('href', '/resume.pdf');
  });
});
