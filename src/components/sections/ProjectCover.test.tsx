import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { projects } from '@/data/projects';
import type { Project } from '@/lib/types';
import { ProjectCover } from './ProjectCover';

const base: Project = {
  slug: 'unknown-project',
  title: 'Unknown',
  summary: 'Nothing',
  year: 2026,
  tags: [],
  featured: false,
};

describe('ProjectCover', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('a project with a known slug renders an illustration', () => {
    const { container } = render(<ProjectCover project={{ ...base, slug: 'portfolio' }} />);

    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it.each(['cockatiel-recognition', '3d-card-game', 'portfolio'])(
    'the %s illustration is decorative, unfocusable and has no text',
    (slug) => {
      const { container } = render(<ProjectCover project={{ ...base, slug }} />);

      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveAttribute('focusable', 'false');
      expect(svg).toHaveAttribute('viewBox');
      expect(svg).toHaveClass('h-auto', 'w-full');
      expect(svg?.textContent).toBe('');
      expect(svg?.querySelector('text, title, desc')).toBeNull();
      expect(screen.queryByRole('img', { hidden: true })).not.toBeInTheDocument();
    },
  );

  it('renders the given image with its alt text when the project has a cover', () => {
    const { container } = render(
      <ProjectCover project={{ ...base, slug: 'portfolio', cover: { src: '/images/c.png', alt: 'A cover' } }} />,
    );

    expect(screen.getByRole('img', { name: 'A cover' })).toHaveAttribute('src', '/images/c.png');
    expect(container.querySelector('svg')).toBeNull();
  });

  it('prefixes the cover src with the base path', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/webportfolio2');
    render(<ProjectCover project={{ ...base, cover: { src: '/images/c.png', alt: 'A cover' } }} />);

    expect(screen.getByRole('img', { name: 'A cover' })).toHaveAttribute(
      'src',
      '/webportfolio2/images/c.png',
    );
  });

  it('renders nothing for an unknown slug without a cover', () => {
    const { container } = render(<ProjectCover project={base} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('renders nothing for a slug that is an object built-in name', () => {
    const { container } = render(<ProjectCover project={{ ...base, slug: 'constructor' }} />);

    expect(container).toBeEmptyDOMElement();
  });

  it.each(projects.map((project) => [project.slug, project] as const))(
    'the project %s has a cover or an illustration',
    (_slug, project) => {
      const { container } = render(<ProjectCover project={project} />);

      expect(container).not.toBeEmptyDOMElement();
    },
  );
});
