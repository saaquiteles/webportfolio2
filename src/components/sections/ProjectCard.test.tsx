import { describe, expect, it } from 'vitest';
import { act, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ProjectCard } from './ProjectCard';
import { projects } from '@/data/projects';

const cardGame = projects.find((project) => project.slug === '3d-card-game')!;
const thesis = projects.find((project) => project.slug === 'cockatiel-recognition')!;

describe('ProjectCard', () => {
  it('shows the title and no summary', () => {
    render(<ProjectCard project={cardGame} />);

    expect(screen.getByRole('heading', { level: 2, name: cardGame.title })).toBeInTheDocument();
    expect(screen.queryByText(cardGame.summary)).not.toBeInTheDocument();
    for (const tag of cardGame.tags) expect(screen.queryByText(tag)).not.toBeInTheDocument();
  });

  it('links the cover to the case study with an accessible name', () => {
    render(<ProjectCard project={cardGame} />);

    // next/link adds the trailing slash only in the real build, so the test sees /projects/3d-card-game.
    expect(screen.getByRole('link', { name: `${cardGame.title} case study` })).toHaveAttribute(
      'href',
      '/projects/3d-card-game',
    );
  });

  it('keeps the title as plain text, not a link', () => {
    render(<ProjectCard project={cardGame} />);

    const title = screen.getByRole('heading', { level: 2, name: cardGame.title });
    expect(title.querySelector('a')).toBeNull();
    expect(screen.queryByRole('link', { name: cardGame.title })).not.toBeInTheDocument();
  });

  it('shows the project year', () => {
    render(<ProjectCard project={cardGame} />);

    expect(screen.getByText(String(cardGame.year))).toBeInTheDocument();
  });

  it('has one link only and no external links or tags on the card', () => {
    render(<ProjectCard project={thesis} />);

    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('carries one decorative tape strip and one decorative cover, both hidden from assistive technology', () => {
    const { container } = render(<ProjectCard project={cardGame} />);

    const hidden = container.querySelectorAll('[aria-hidden="true"]');
    expect(hidden).toHaveLength(2);
    expect(container.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('renders a long title as one heading', () => {
    const title = 'A Very Long Project Title '.repeat(8).trim();
    render(<ProjectCard project={{ ...cardGame, title }} />);

    expect(screen.getByRole('heading', { level: 2, name: title })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: `${title} case study` })).toBeInTheDocument();
  });

  it('uses the image for a project with a cover', () => {
    const cover = { src: '/projects/x.png', alt: 'A screenshot of x' };
    const { container } = render(<ProjectCard project={{ ...cardGame, cover }} />);

    expect(screen.getByRole('img', { name: cover.alt })).toBeInTheDocument();
    expect(container.querySelector('svg')).toBeNull();
    expect(screen.getByRole('link', { name: `${cardGame.title} case study` })).toContainElement(
      screen.getByRole('img'),
    );
  });

  it('shows no link when there is no cover and no illustration', () => {
    render(<ProjectCard project={{ ...cardGame, slug: 'no-such-project' }} />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: cardGame.title })).toBeInTheDocument();
  });

  it('keeps the same DOM nodes when the card hydrates', async () => {
    const card = <ProjectCard project={cardGame} />;
    const container = document.createElement('div');
    container.innerHTML = renderToString(card);
    document.body.appendChild(container);
    const link = container.querySelector('a');
    const cover = container.querySelector('svg');
    const heading = container.querySelector('h2');

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, card);
      });

      expect(container.querySelector('a')).toBe(link);
      expect(container.querySelector('svg')).toBe(cover);
      expect(container.querySelector('h2')).toBe(heading);
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });
});
