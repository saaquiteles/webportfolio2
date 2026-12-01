import { formatMonth } from '@/lib/dates';
import type { Education, Experience, Highlight, SkillGroup } from '@/lib/types';
import { DateRange } from './DateRange';

export interface ResumeContent {
  name: string;
  headline: string;
  experience: Experience[];
  education: Education[];
  highlights: Highlight[];
  skills: SkillGroup[];
}

interface DownloadLinkProps {
  href: string;
}

export function DownloadLink({ href }: DownloadLinkProps) {
  return (
    <a href={href} download className="self-start font-bold">
      Download résumé (PDF)
    </a>
  );
}

interface ResumeSheetProps {
  content: ResumeContent;
  titleId: string;
  href?: string;
}

const SECTION_HEADING = 'text-xl';
const ITEM = 'flex flex-col gap-1 border-l-2 border-rule pl-4';

// Only what the site already shows: no phone, address, ID number or email (ADR 0029).
export function ResumeSheet({ content, titleId, href }: ResumeSheetProps) {
  const { name, headline, experience, education, highlights, skills } = content;
  const groups = skills.filter((group) => group.skills.length > 0);

  return (
    <div className="flex flex-col gap-6 break-words">
      <h2 id={titleId}>Résumé</h2>
      <div className="flex flex-col gap-1">
        <p className="font-heading text-2xl font-bold">{name}</p>
        <p>{headline}</p>
      </div>
      {href && <DownloadLink href={href} />}
      {experience.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className={SECTION_HEADING}>Experience</h3>
          <ul className="flex flex-col gap-4">
            {experience.map((entry) => (
              <li key={`${entry.org}-${entry.start}`} className={ITEM}>
                <h4 className="font-bold">{entry.role}</h4>
                <p>{entry.org}</p>
                <DateRange start={entry.start} end={entry.end} />
                <p>{entry.summary}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {education.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className={SECTION_HEADING}>Education</h3>
          <ul className="flex flex-col gap-4">
            {education.map((entry) => (
              <li key={`${entry.school}-${entry.start}`} className={ITEM}>
                <h4 className="font-bold">{entry.degree}</h4>
                <p>{entry.school}</p>
                <DateRange start={entry.start} end={entry.end} />
              </li>
            ))}
          </ul>
        </div>
      )}
      {highlights.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className={SECTION_HEADING}>Also</h3>
          <ul className="flex flex-col gap-4">
            {highlights.map((highlight) => (
              <li key={`${highlight.title}-${highlight.date}`} className={ITEM}>
                <h4 className="font-bold">{highlight.title}</h4>
                <p>{highlight.org}</p>
                <p className="font-mono text-sm text-muted">
                  <time dateTime={highlight.date}>{formatMonth(highlight.date)}</time>
                </p>
                {highlight.summary && <p>{highlight.summary}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}
      {groups.length > 0 && (
        <div className="flex flex-col gap-3">
          <h3 className={SECTION_HEADING}>Skills</h3>
          <ul className="flex flex-col gap-4">
            {groups.map((group) => (
              <li key={group.name} className={ITEM}>
                <h4 className="font-bold">{group.name}</h4>
                <p>{group.skills.map((skill) => skill.name).join(', ')}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
