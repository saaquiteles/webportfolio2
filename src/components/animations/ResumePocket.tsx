'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { DownloadLink, ResumeSheet } from '@/components/sections/ResumeSheet';
import type { ResumeContent } from '@/components/sections/ResumeSheet';
import { withBasePath } from '@/lib/base-path';
import { ElevationShadow } from './Elevation';
import { PickupDialog } from './PickupDialog';
import { hasSize } from './pickupFlight';
import { useHydrated } from './useHydrated';
import { useReducedMotion } from './useReducedMotion';

const SLIDE_SPRING = { type: 'spring', stiffness: 260, damping: 21, restDelta: 0.05, restSpeed: 2 } as const;
const SLIDE_PX = 96;

interface ResumePocketProps {
  content: ResumeContent;
  file?: string;
}

export function ResumePocket({ content, file }: ResumePocketProps) {
  const titleId = useId();
  const hydrated = useHydrated();
  const reducedMotion = useReducedMotion();
  const [picked, setPicked] = useState<HTMLElement | null>(null);
  const slide = useMotionValue(0);
  const y = useTransform(slide, (progress) => -SLIDE_PX * progress);
  const sheetRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const slidingRef = useRef(false);
  const slideRef = useRef<{ stop: () => void } | null>(null);
  const href = file ? withBasePath(file) : undefined;

  useEffect(() => () => slideRef.current?.stop(), []);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!reducedMotion || !slidingRef.current || !sheet) return;
    slideRef.current?.stop();
    slidingRef.current = false;
    slide.set(0);
    setPicked(sheet);
  }, [reducedMotion, slide]);

  function pullOut() {
    const sheet = sheetRef.current;
    if (picked || slidingRef.current || !sheet) return;
    const box = sheet.getBoundingClientRect();
    if (reducedMotion || !hasSize(box)) {
      setPicked(sheet);
      return;
    }
    slidingRef.current = true;
    slideRef.current = animate(slide, 1, {
      ...SLIDE_SPRING,
      onComplete: () => {
        slidingRef.current = false;
        setPicked(sheet);
      },
    });
  }

  function handleClosed() {
    setPicked(null);
    buttonRef.current?.focus();
    slideRef.current?.stop();
    if (reducedMotion) slide.set(0);
    else slideRef.current = animate(slide, 0, SLIDE_SPRING);
  }

  return (
    <div hidden={!hydrated && !href} className="flex flex-col gap-6">
      <h2>Résumé</h2>
      <div className="flex flex-wrap items-end gap-10">
        <div className="relative h-64 w-75 flex-none">
          <motion.div
            ref={sheetRef}
            aria-hidden="true"
            style={{ y }}
            className="absolute inset-x-7 top-0 flex h-64 -rotate-1 flex-col gap-2 border border-rule bg-surface p-4"
          >
            <ElevationShadow opacity={slide} />
            <div className="h-3 w-1/2 bg-rule" />
            <div className="h-2 bg-rule" />
            <div className="h-2 bg-rule" />
            <div className="h-2 w-3/4 bg-rule" />
          </motion.div>
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 z-10 h-36 rounded-b-md border-2 border-manila-edge bg-manila"
          />
        </div>
        <div className="flex flex-col items-start gap-3">
          <button
            ref={buttonRef}
            type="button"
            hidden={!hydrated}
            aria-haspopup="dialog"
            onClick={pullOut}
            className="border-2 border-ink px-3 py-1 font-mono text-sm"
          >
            Pull out the résumé
          </button>
          {href && <DownloadLink href={href} />}
        </div>
      </div>
      {picked && (
        <PickupDialog source={picked} grab="pocket" titleId={titleId} onClose={handleClosed}>
          <ResumeSheet content={content} titleId={titleId} href={href} />
        </PickupDialog>
      )}
    </div>
  );
}
