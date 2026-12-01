'use client';

import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, SyntheticEvent } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
import type { Project } from '@/lib/types';
import { ProjectDetail } from '@/components/sections/ProjectDetail';
import { ElevationShadow, useElevation } from './Elevation';
import { useReducedMotion } from './useReducedMotion';
import {
  FADE_SECONDS,
  FLIGHT_SPRING,
  GRAB_MS,
  GRAB_SPRING,
  LOWER_SHADOW_BELOW,
  RETURN_SPRING,
  TAPE_PRESS_BELOW,
  clamp01,
  hasSize,
  paintSheet,
  planFlight,
  restingTilt,
} from './pickupFlight';
import type { Flight } from './pickupFlight';

interface Sheet {
  flight: Flight;
  mode: 'opening' | 'returning';
}

interface ProjectOverlayProps {
  project: Project;
  card: HTMLElement | null;
  onClose: () => void;
}

export function ProjectOverlay({ project, card, onClose }: ProjectOverlayProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const tapeRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef(card);
  const fadeRef = useRef<{ stop: () => void } | null>(null);
  const progressRef = useRef(0);
  const closingRef = useRef(false);
  const titleId = useId();
  const reducedMotion = useReducedMotion();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const contentOpacity = useMotionValue(1);
  const { shadowOpacity, raise, lower } = useElevation();

  // Reduced motion ends the flight for good, so turning it off again cannot restart it.
  if (reducedMotion && sheet) setSheet(null);
  const flying = sheet !== null && !reducedMotion;

  function handleClosed() {
    if (cardRef.current) cardRef.current.style.visibility = '';
    onClose();
  }

  // A browser fires the close event in a later task, so the card is shown in the same task as close().
  function closeDialog() {
    if (cardRef.current) cardRef.current.style.visibility = '';
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.close === 'function') dialog.close();
    else handleClosed();
  }

  const finishClose = useEffectEvent(closeDialog);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const cardElement = cardRef.current;
    if (!dialog) return;
    const cardBox = cardElement?.getBoundingClientRect();
    if (!dialog.hasAttribute('open')) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    closeButtonRef.current?.focus();
    const panelBox = dialog.getBoundingClientRect();
    if (!cardElement || !cardBox || !hasSize(cardBox) || !hasSize(panelBox)) return;
    // Measuring the panel needs the open dialog, and the sheet must be in place before the first paint.
    setSheet({ flight: planFlight(cardBox, panelBox, restingTilt(cardElement)), mode: 'opening' });
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) {
      contentOpacity.set(1);
      if (cardRef.current) cardRef.current.style.visibility = '';
      return;
    }
    const element = sheetRef.current;
    const tape = tapeRef.current;
    const cardElement = cardRef.current;
    if (!sheet || sheet.mode !== 'opening' || !element || !tape || !cardElement) return;
    const { flight } = sheet;

    cardElement.style.visibility = 'hidden';
    contentOpacity.set(0);
    let grab = 0;
    let progress = 0;
    progressRef.current = 0;
    const paint = () => paintSheet(element, tape, flight, progress, grab, grab);
    paint();

    const running: { stop: () => void }[] = [
      animate(0, 1, {
        ...GRAB_SPRING,
        onUpdate: (value) => {
          grab = value;
          paint();
        },
      }),
    ];
    const lift = setTimeout(() => {
      raise();
      running.push(
        animate(0, 1, {
          ...FLIGHT_SPRING,
          onUpdate: (value) => {
            progress = value;
            progressRef.current = value;
            paint();
          },
          onComplete: () => {
            progressRef.current = 1;
            lower();
            fadeRef.current = animate(contentOpacity, 1, { duration: FADE_SECONDS });
            setSheet(null);
          },
        }),
      );
    }, GRAB_MS);
    return () => {
      clearTimeout(lift);
      running.forEach((animation) => animation.stop());
    };
  }, [sheet, reducedMotion, contentOpacity, raise, lower]);

  useLayoutEffect(() => {
    const element = sheetRef.current;
    const tape = tapeRef.current;
    if (reducedMotion || !sheet || sheet.mode !== 'returning' || !element || !tape) return;
    const { flight } = sheet;

    fadeRef.current?.stop();
    contentOpacity.set(0);
    if (cardRef.current) cardRef.current.style.visibility = 'hidden';
    const paint = (progress: number) =>
      paintSheet(element, tape, flight, progress, 0, clamp01(progress / TAPE_PRESS_BELOW));
    paint(progressRef.current);
    raise();
    let lowered = false;
    const animation = animate(progressRef.current, 0, {
      ...RETURN_SPRING,
      onUpdate: (value) => {
        progressRef.current = value;
        paint(value);
        if (!lowered && value < LOWER_SHADOW_BELOW) {
          lowered = true;
          lower();
        }
      },
      onComplete: finishClose,
    });
    return () => animation.stop();
  }, [sheet, reducedMotion, contentOpacity, raise, lower]);

  useEffect(() => {
    if (reducedMotion && closingRef.current) finishClose();
  }, [reducedMotion]);

  useEffect(() => {
    const cardElement = cardRef.current;
    return () => {
      fadeRef.current?.stop();
      if (cardElement) cardElement.style.visibility = '';
    };
  }, []);

  function requestClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    const dialog = dialogRef.current;
    const cardElement = cardRef.current;
    const cardBox = cardElement?.getBoundingClientRect();
    const panelBox = dialog?.getBoundingClientRect();
    if (reducedMotion || !cardElement || !cardBox || !hasSize(cardBox) || !panelBox || !hasSize(panelBox)) {
      closeDialog();
      return;
    }
    setSheet({ flight: planFlight(cardBox, panelBox, restingTilt(cardElement)), mode: 'returning' });
  }

  function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
    event.preventDefault();
    requestClose();
  }

  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) requestClose();
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={handleCancel}
      onClose={handleClosed}
      onClick={handleClick}
      className={`m-auto max-h-11/12 w-11/12 max-w-xl overflow-y-auto border-2 p-0 text-ink backdrop:bg-ink/60 ${
        flying ? 'border-transparent bg-transparent' : 'border-rule bg-surface'
      }`}
    >
      {flying && sheet && (
        <div
          ref={sheetRef}
          aria-hidden="true"
          className="pointer-events-none fixed border-2 border-rule bg-surface"
          style={{
            left: sheet.flight.panel.left,
            top: sheet.flight.panel.top,
            width: sheet.flight.panel.width,
            height: sheet.flight.panel.height,
          }}
        >
          <ElevationShadow opacity={shadowOpacity} />
          <div
            ref={tapeRef}
            className="pointer-events-none absolute -top-3 left-1/2 -ml-12 h-6 w-24 origin-right bg-blueprint/30"
          />
        </div>
      )}
      <motion.div style={{ opacity: contentOpacity }} className="flex flex-col gap-6 p-6">
        <ProjectDetail project={project} titleId={titleId} />
        <button
          ref={closeButtonRef}
          type="button"
          onClick={requestClose}
          className="self-start border-2 border-ink px-3 py-1 font-mono text-sm"
        >
          Put back
        </button>
      </motion.div>
    </dialog>
  );
}
