'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import type { MouseEvent, ReactNode, SyntheticEvent } from 'react';
import { animate, motion, useMotionValue } from 'framer-motion';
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

interface PickupDialogProps {
  source: HTMLElement | null;
  // A note dips and peels its tape before it lifts; a pocket sheet has already slid out and has no tape.
  grab: 'note' | 'pocket';
  titleId: string;
  onClose: () => void;
  children: ReactNode;
}

export function PickupDialog({ source, grab, titleId, onClose, children }: PickupDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const tapeRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef(source);
  const fadeRef = useRef<{ stop: () => void } | null>(null);
  const progressRef = useRef(0);
  const closingRef = useRef(false);
  const reducedMotion = useReducedMotion();
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const contentOpacity = useMotionValue(1);
  const { shadowOpacity, raise, lower } = useElevation();

  // Reduced motion ends the flight for good, so turning it off again cannot restart it.
  if (reducedMotion && sheet) setSheet(null);
  const flying = sheet !== null && !reducedMotion;

  function handleClosed() {
    if (sourceRef.current) sourceRef.current.style.visibility = '';
    onClose();
  }

  // A browser fires the close event in a later task, so the source is shown in the same task as close().
  function closeDialog() {
    if (sourceRef.current) sourceRef.current.style.visibility = '';
    const dialog = dialogRef.current;
    if (dialog && typeof dialog.close === 'function') dialog.close();
    else handleClosed();
  }

  const finishClose = useEffectEvent(closeDialog);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const sourceElement = sourceRef.current;
    if (!dialog) return;
    const sourceBox = sourceElement?.getBoundingClientRect();
    if (!dialog.hasAttribute('open')) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    closeButtonRef.current?.focus();
    const panelBox = dialog.getBoundingClientRect();
    if (!sourceElement || !sourceBox || !hasSize(sourceBox) || !hasSize(panelBox)) return;
    // Measuring the panel needs the open dialog, and the sheet must be in place before the first paint.
    setSheet({ flight: planFlight(sourceBox, panelBox, restingTilt(sourceElement)), mode: 'opening' });
  }, []);

  useLayoutEffect(() => {
    if (reducedMotion) {
      contentOpacity.set(1);
      if (sourceRef.current) sourceRef.current.style.visibility = '';
      return;
    }
    const element = sheetRef.current;
    const tape = tapeRef.current;
    const sourceElement = sourceRef.current;
    if (!sheet || sheet.mode !== 'opening' || !element || !sourceElement) return;
    const { flight } = sheet;

    sourceElement.style.visibility = 'hidden';
    contentOpacity.set(0);
    let dip = 0;
    let progress = 0;
    progressRef.current = 0;
    const paint = () => paintSheet(element, tape, flight, progress, dip, dip);
    paint();

    const running: { stop: () => void }[] = [];
    const fly = () => {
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
    };
    let lift: ReturnType<typeof setTimeout> | undefined;
    if (grab === 'note') {
      running.push(
        animate(0, 1, {
          ...GRAB_SPRING,
          onUpdate: (value) => {
            dip = value;
            paint();
          },
        }),
      );
      lift = setTimeout(fly, GRAB_MS);
    } else {
      fly();
    }
    return () => {
      clearTimeout(lift);
      running.forEach((animation) => animation.stop());
    };
  }, [sheet, grab, reducedMotion, contentOpacity, raise, lower]);

  useLayoutEffect(() => {
    const element = sheetRef.current;
    const tape = tapeRef.current;
    if (reducedMotion || !sheet || sheet.mode !== 'returning' || !element) return;
    const { flight } = sheet;

    fadeRef.current?.stop();
    contentOpacity.set(0);
    if (sourceRef.current) sourceRef.current.style.visibility = 'hidden';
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
    const sourceElement = sourceRef.current;
    return () => {
      fadeRef.current?.stop();
      if (sourceElement) sourceElement.style.visibility = '';
    };
  }, []);

  function requestClose() {
    if (closingRef.current) return;
    closingRef.current = true;
    const dialog = dialogRef.current;
    const sourceElement = sourceRef.current;
    const sourceBox = sourceElement?.getBoundingClientRect();
    const panelBox = dialog?.getBoundingClientRect();
    if (reducedMotion || !sourceElement || !sourceBox || !hasSize(sourceBox) || !panelBox || !hasSize(panelBox)) {
      closeDialog();
      return;
    }
    setSheet({ flight: planFlight(sourceBox, panelBox, restingTilt(sourceElement)), mode: 'returning' });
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
          {grab === 'note' && (
            <div
              ref={tapeRef}
              className="pointer-events-none absolute -top-3 left-1/2 -ml-12 h-6 w-24 origin-right bg-blueprint/30"
            />
          )}
        </div>
      )}
      <motion.div style={{ opacity: contentOpacity }} className="flex flex-col gap-6 p-6">
        {children}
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
