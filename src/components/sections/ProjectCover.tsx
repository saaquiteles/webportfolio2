import type { JSX } from 'react';
import { withBasePath } from '@/lib/base-path';
import type { Project } from '@/lib/types';

interface ProjectCoverProps {
  project: Project;
}

const svgProps = {
  viewBox: '0 0 400 300',
  'aria-hidden': true,
  focusable: false,
  className: 'block h-auto w-full',
  xmlns: 'http://www.w3.org/2000/svg',
} as const;

function CockatielIllustration() {
  return (
    <svg {...svgProps}>
      <rect width="400" height="300" className="fill-paper" />
      <path d="M0 250H400" className="stroke-rule" strokeWidth="2" />
      <path d="M150 90 L140 50 L165 75 L172 40 L188 78 L205 55 L205 100Z" className="fill-tomato" />
      <path d="M130 220 L60 270 L110 275 L160 235Z" className="fill-ink" />
      <ellipse cx="190" cy="170" rx="70" ry="62" transform="rotate(-20 190 170)" className="fill-ink" />
      <circle cx="205" cy="110" r="38" className="fill-ink" />
      <circle cx="218" cy="102" r="6" className="fill-surface" />
      <circle cx="220" cy="103" r="2.5" className="fill-ink" />
      <circle cx="195" cy="122" r="9" className="fill-tomato" />
      <path d="M238 108 L268 124 L238 136Z" className="fill-blueprint" />
      <path d="M165 175 Q205 215 245 170 Q215 235 160 215Z" className="fill-muted" />
      <path d="M150 250 V232 M175 250 V235" className="stroke-ink" strokeWidth="4" />
      <rect x="55" y="30" width="230" height="230" fill="none" className="stroke-tomato" strokeWidth="3" strokeDasharray="10 6" />
      <rect x="160" y="62" width="110" height="100" fill="none" className="stroke-blueprint" strokeWidth="3" />
      <rect x="150" y="48" width="40" height="14" className="fill-blueprint" />
      <rect x="45" y="20" width="22" height="22" className="fill-tomato" />
      <rect x="273" y="20" width="22" height="22" className="fill-tomato" />
      <rect x="45" y="248" width="22" height="22" className="fill-tomato" />
      <rect x="273" y="248" width="22" height="22" className="fill-tomato" />
      <rect x="45" y="20" width="250" height="250" fill="none" className="stroke-rule" strokeWidth="1" />
    </svg>
  );
}

function CardGameIllustration() {
  return (
    <svg {...svgProps}>
      <rect width="400" height="300" className="fill-paper" />
      <ellipse cx="200" cy="262" rx="130" ry="14" className="fill-rule" />
      <g transform="rotate(-24 200 260)">
        <rect x="140" y="60" width="120" height="180" rx="10" className="fill-surface stroke-ink" strokeWidth="3" />
        <rect x="152" y="72" width="96" height="156" rx="6" fill="none" className="stroke-blueprint" strokeWidth="2" />
        <path d="M152 72 L248 228 M248 72 L152 228" className="stroke-blueprint" strokeWidth="2" />
      </g>
      <g transform="rotate(24 200 260)">
        <rect x="140" y="60" width="120" height="180" rx="10" className="fill-surface stroke-ink" strokeWidth="3" />
        <rect x="152" y="72" width="96" height="156" rx="6" fill="none" className="stroke-tomato" strokeWidth="2" />
        <circle cx="200" cy="150" r="26" fill="none" className="stroke-tomato" strokeWidth="2" />
        <circle cx="200" cy="150" r="10" className="fill-tomato" />
      </g>
      <g>
        <rect x="140" y="60" width="120" height="180" rx="10" className="fill-surface stroke-ink" strokeWidth="3" />
        <path d="M200 105 L226 150 L200 195 L174 150Z" className="fill-tomato" />
        <circle cx="160" cy="84" r="6" className="fill-tomato" />
        <circle cx="240" cy="216" r="6" className="fill-tomato" />
        <rect x="154" y="98" width="12" height="3" className="fill-ink" />
        <rect x="234" y="198" width="12" height="3" className="fill-ink" />
      </g>
    </svg>
  );
}

function PortfolioIllustration() {
  return (
    <svg {...svgProps}>
      <rect width="400" height="300" className="fill-paper" />
      <g transform="rotate(-6 110 110)">
        <rect x="40" y="50" width="140" height="130" className="fill-manila stroke-manila-edge" strokeWidth="2" />
        <path d="M60 90H160M60 115H160M60 140H130" className="stroke-muted" strokeWidth="3" />
        <rect x="80" y="38" width="60" height="22" className="fill-blueprint/30" />
      </g>
      <g transform="rotate(5 290 110)">
        <rect x="220" y="40" width="140" height="130" className="fill-surface stroke-rule" strokeWidth="2" />
        <path d="M240 82H340M240 107H340M240 132H310" className="stroke-blueprint" strokeWidth="3" />
        <rect x="260" y="28" width="60" height="22" className="fill-blueprint/30" />
      </g>
      <g transform="rotate(-3 200 230)">
        <rect x="120" y="170" width="160" height="110" className="fill-manila-in stroke-manila-edge" strokeWidth="2" />
        <circle cx="152" cy="205" r="9" className="fill-tomato" />
        <path d="M175 205H255M140 235H255M140 255H215" className="stroke-ink" strokeWidth="3" />
        <rect x="170" y="158" width="60" height="22" className="fill-blueprint/30" />
      </g>
    </svg>
  );
}

const illustrations: Record<string, () => JSX.Element> = {
  'cockatiel-recognition': CockatielIllustration,
  '3d-card-game': CardGameIllustration,
  portfolio: PortfolioIllustration,
};

export function hasCover(project: Project) {
  return Boolean(project.cover) || Object.hasOwn(illustrations, project.slug);
}

export function ProjectCover({ project }: ProjectCoverProps) {
  if (project.cover) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- images.unoptimized is set for the static export
      <img
        src={withBasePath(project.cover.src)}
        alt={project.cover.alt}
        className="aspect-4/3 h-auto w-full object-cover"
      />
    );
  }
  const Illustration = Object.hasOwn(illustrations, project.slug)
    ? illustrations[project.slug]
    : undefined;
  return Illustration ? <Illustration /> : null;
}
