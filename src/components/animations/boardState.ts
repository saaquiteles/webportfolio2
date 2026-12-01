import { createContext, useContext } from 'react';
import type { Project } from '@/lib/types';

export interface Board {
  open: (project: Project, trigger: HTMLElement) => void;
  isOpen: boolean;
}

export const BoardContext = createContext<Board | null>(null);

export function useBoardOpen(): boolean {
  return useContext(BoardContext)?.isOpen ?? false;
}
