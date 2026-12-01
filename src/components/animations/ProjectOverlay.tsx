'use client';

import { useId } from 'react';
import type { Project } from '@/lib/types';
import { ProjectDetail } from '@/components/sections/ProjectDetail';
import { PickupDialog } from './PickupDialog';

interface ProjectOverlayProps {
  project: Project;
  card: HTMLElement | null;
  onClose: () => void;
}

export function ProjectOverlay({ project, card, onClose }: ProjectOverlayProps) {
  const titleId = useId();

  return (
    <PickupDialog source={card} grab="note" titleId={titleId} onClose={onClose}>
      <ProjectDetail project={project} titleId={titleId} />
    </PickupDialog>
  );
}
