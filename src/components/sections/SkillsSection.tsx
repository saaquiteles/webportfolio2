import { SkillStickers } from '@/components/animations/SkillStickers';
import type { SkillGroup } from '@/lib/types';

interface SkillsSectionProps {
  groups: SkillGroup[];
}

export function SkillsSection({ groups }: SkillsSectionProps) {
  if (!groups.some((group) => group.skills.length > 0)) return null;
  return (
    <>
      <h2>Skills</h2>
      <SkillStickers groups={groups} />
    </>
  );
}
