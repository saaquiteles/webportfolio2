import type { Metadata } from 'next';
import { ArrivalFocus } from '@/components/animations/ArrivalFocus';
import { ExperienceFolder } from '@/components/animations/ExperienceFolder';
import { ResumePocket } from '@/components/animations/ResumePocket';
import { PageShell } from '@/components/global/PageShell';
import { EducationList } from '@/components/sections/EducationList';
import { PageNote } from '@/components/sections/PageNote';
import { ProfilePhoto } from '@/components/sections/ProfilePhoto';
import { HighlightList } from '@/components/sections/HighlightList';
import { SkillsSection } from '@/components/sections/SkillsSection';
import { education, experience, highlights, skills } from '@/data/experience';
import { profile } from '@/data/profile';

export const metadata: Metadata = { title: 'About' };

export default function About() {
  return (
    <PageShell>
      <ArrivalFocus />
      <PageNote className="mb-6">About</PageNote>
      <ProfilePhoto photo={profile.photo} />
      <p>{profile.intro}</p>
      <h2>Experience</h2>
      <ExperienceFolder entries={experience} />
      <h2>Education</h2>
      <EducationList entries={education} />
      <h2>Also</h2>
      <HighlightList highlights={highlights} />
      <SkillsSection groups={skills} />
      <ResumePocket
        content={{ name: profile.name, headline: profile.headline, experience, education, highlights, skills }}
        file={profile.resume}
      />
    </PageShell>
  );
}
