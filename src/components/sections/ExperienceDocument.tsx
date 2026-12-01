import type { Experience } from '@/lib/types';
import { DateRange } from './DateRange';

interface ExperienceDocumentProps {
  entry: Experience;
  titleId?: string;
}

// The role is an h3 because the page supplies the h2 "Experience" above it.
export function ExperienceDocument({ entry, titleId }: ExperienceDocumentProps) {
  return (
    <>
      <h3 id={titleId}>{entry.role}</h3>
      <p>{entry.org}</p>
      <DateRange start={entry.start} end={entry.end} />
      <p>{entry.summary}</p>
    </>
  );
}
