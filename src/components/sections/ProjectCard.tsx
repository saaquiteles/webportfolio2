import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Project } from '@/lib/types';
import { Tape } from './Tape';
import { ProjectCover, hasCover } from './ProjectCover';

interface ProjectCardProps {
  project: Project;
  action?: ReactNode;
}

// The title is an h2 because the page supplies the h1 above its list of cards.
// The cover is the one link to the case study; the details live in the overlay.
export function ProjectCard({ project, action }: ProjectCardProps) {
  const { slug, title, year } = project;

  return (
    <article className="relative flex h-full flex-col gap-4 border-2 border-rule bg-surface p-6">
      <Tape />
      {hasCover(project) && (
        <Link
          href={`/projects/${slug}/`}
          aria-label={`${title} case study`}
          className="block rounded-sm"
        >
          <ProjectCover project={project} />
        </Link>
      )}
      <p className="font-mono text-sm text-muted">{year}</p>
      <h2 className="text-2xl break-words">{title}</h2>
      {action}
    </article>
  );
}
