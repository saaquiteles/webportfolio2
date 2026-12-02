import { PageShell } from '@/components/global/PageShell';
import { ProjectGrid } from '@/components/sections/ProjectGrid';
import { HeroSnippet } from '@/components/sections/HeroSnippet';
import { ScrollRuler } from '@/components/animations/ScrollRuler';
import { PointerDepthField, PointerDepthLayer } from '@/components/animations/PointerDepth';
import { RunAbout } from '@/components/sections/RunAbout';
import { heroSnippet, typingEndMs } from '@/data/hero-snippet';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';

export default function Home() {
  return (
    <PageShell wide>
      <ScrollRuler />
      <section>
        <h1 className="sr-only">{profile.headline}</h1>
        <PointerDepthField>
          <PointerDepthLayer strength={4}>
            <HeroSnippet typed large className="rotate-1" />
          </PointerDepthLayer>
        </PointerDepthField>
        <RunAbout delayMs={typingEndMs(heroSnippet)} />
      </section>
      {projects.length > 0 && (
        <section aria-labelledby="projects" className="mt-20">
          <div className="mx-auto max-w-page-inner">
            <h2 id="projects">Projects</h2>
            <ProjectGrid projects={projects} pickup />
          </div>
        </section>
      )}
    </PageShell>
  );
}
