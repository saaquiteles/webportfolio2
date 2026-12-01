'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent, Ref } from 'react';
import { animate, motion, motionValue, useMotionValue, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import type { Experience } from '@/lib/types';
import { DateRange } from '@/components/sections/DateRange';
import { ExperienceDocument } from '@/components/sections/ExperienceDocument';
import { ElevationShadow, LIFT_SCALE, useElevation } from './Elevation';
import { clamp01, hasSize } from './pickupFlight';
import { useHydrated } from './useHydrated';
import { useReducedMotion } from './useReducedMotion';

const COVER_SPRING = { type: 'spring', stiffness: 150, damping: 17, restDelta: 0.5, restSpeed: 5 } as const;
const DOCUMENT_SPRING = { type: 'spring', stiffness: 260, damping: 21, restDelta: 0.01, restSpeed: 0.5 } as const;
const STEP_BACK_SPRING = { type: 'spring', stiffness: 260, damping: 21 } as const;
const COVER_OPEN_DEGREES = -96;
const COVER_PERSPECTIVE = 1600;
const OPEN_DOCUMENTS_DELAY_S = 0.2;
const OPEN_STAGGER_S = 0.11;
const CLOSE_STAGGER_S = 0.08;
const CLOSE_COVER_DELAY_S = 0.25;
const PILE_STEP_X_PX = 4;
const PILE_STEP_Y_PX = 3;
const PILE_ARC_PX = 14;
const PILE_TURN_DEGREES = 1.5;
const LIFT_RISE_PX = 10;
const STEP_BACK_SCALE = 0.015;
const STEP_BACK_OPACITY = 0.9;

const BUTTON_CLASS = 'border-2 border-ink px-3 py-1 font-mono text-sm';

interface Offset {
  x: MotionValue<number>;
  y: MotionValue<number>;
}

interface Transition {
  mode: 'opening' | 'closing';
  piles: { x: number; y: number }[];
}

interface FolderDocumentProps {
  entry: Experience;
  index: number;
  forward: boolean;
  anotherForward: boolean;
  hydrated: boolean;
  motionAllowed: boolean;
  slide: MotionValue<number>;
  offset: Offset;
  itemRef: Ref<HTMLLIElement>;
  buttonRef: Ref<HTMLButtonElement>;
  onBring: () => void;
  onPutDown: () => void;
}

function FolderDocument({
  entry,
  index,
  forward,
  anotherForward,
  hydrated,
  motionAllowed,
  slide,
  offset,
  itemRef,
  buttonRef,
  onBring,
  onPutDown,
}: FolderDocumentProps) {
  const titleId = useId();
  const { scale: lift, shadowOpacity, raise, lower } = useElevation();
  const stepBack = useMotionValue(0);
  const turn = index % 2 === 0 ? -PILE_TURN_DEGREES : PILE_TURN_DEGREES;

  const x = useTransform([slide, offset.x], ([progress, pile]: number[]) => pile * (1 - progress));
  const y = useTransform(
    [slide, offset.y, shadowOpacity],
    ([progress, pile, raised]: number[]) => pile * (1 - progress) - Math.round(PILE_ARC_PX * Math.sin(Math.PI * clamp01(progress)) * 100) / 100 - LIFT_RISE_PX * raised,
  );
  const rotate = useTransform(slide, (progress) => turn * (1 - progress));
  const scale = useTransform([lift, stepBack], ([lifted, back]: number[]) => lifted - STEP_BACK_SCALE * back);
  const opacity = useTransform(stepBack, [0, 1], [1, STEP_BACK_OPACITY]);

  useEffect(() => {
    if (!motionAllowed) {
      lower();
      lift.jump(forward ? LIFT_SCALE : 1);
      stepBack.set(0);
      return;
    }
    if (forward) raise();
    else lower();
    const settle = animate(stepBack, anotherForward ? 1 : 0, STEP_BACK_SPRING);
    return () => settle.stop();
  }, [motionAllowed, forward, anotherForward, lift, stepBack, raise, lower]);

  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>) {
    if (event.key === 'Escape' && forward) onPutDown();
  }

  return (
    <motion.li
      ref={itemRef}
      onKeyDown={handleKeyDown}
      style={{ x, y, rotate, scale, opacity }}
      className={`relative flex flex-col gap-2 border border-rule bg-surface px-5 pt-6 pb-5 break-words ${
        index % 2 === 0 ? '-rotate-1' : 'rotate-1'
      }${forward ? ' z-10' : ''}`}
    >
      <ElevationShadow opacity={shadowOpacity} />
      <ExperienceDocument entry={entry} titleId={titleId} />
      <button
        ref={buttonRef}
        type="button"
        hidden={!hydrated}
        aria-describedby={titleId}
        onClick={onBring}
        className={`self-start ${BUTTON_CLASS}`}
      >
        {forward ? 'Put it down' : 'Bring forward'}
      </button>
    </motion.li>
  );
}

interface ExperienceFolderProps {
  entries: Experience[];
}

function Folder({ entries }: ExperienceFolderProps) {
  const folderId = useId();
  const hydrated = useHydrated();
  const reducedMotion = useReducedMotion();
  const [chosenOpen, setChosenOpen] = useState<boolean | null>(null);
  const [forward, setForward] = useState<number | null>(null);
  const [transition, setTransition] = useState<Transition | null>(null);
  const [slides] = useState(() => entries.map(() => motionValue(1)));
  const [offsets] = useState<Offset[]>(() => entries.map(() => ({ x: motionValue(0), y: motionValue(0) })));
  const coverAngle = useMotionValue(0);
  const coverRotation = useTransform(coverAngle, (degrees) => Math.min(degrees, 0));
  const toggleRef = useRef<HTMLButtonElement>(null);
  const documentsRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const motionAllowed = hydrated && !reducedMotion;
  // Static HTML, reduced motion and no JavaScript show the open folder; a visitor who allows motion gets it closed.
  const open = chosenOpen ?? !motionAllowed;

  // Reduced motion ends the transition for good: the settle effect below then shows the end state.
  if (!motionAllowed && transition) setTransition(null);

  function measurePiles() {
    const boxes = itemRefs.current.map((item) => item?.getBoundingClientRect());
    const first = boxes[0];
    if (!first || !hasSize(first)) return null;
    return boxes.map((box, index) => ({
      x: first.left - (box?.left ?? first.left) + index * PILE_STEP_X_PX,
      y: first.top - (box?.top ?? first.top) + index * PILE_STEP_Y_PX,
    }));
  }

  function toggle() {
    if (!hydrated || transition) return;
    if (open && documentsRef.current?.contains(document.activeElement)) toggleRef.current?.focus();
    setForward(null);
    setChosenOpen(!open);
    if (!motionAllowed) return;
    const piles = measurePiles();
    if (piles) setTransition({ mode: open ? 'closing' : 'opening', piles });
  }

  function bring(index: number) {
    if (transition) return;
    setForward(forward === index ? null : index);
  }

  function putDown(index: number) {
    setForward(null);
    buttonRefs.current[index]?.focus();
  }

  useLayoutEffect(() => {
    if (transition) return;
    coverAngle.set(open ? COVER_OPEN_DEGREES : 0);
    slides.forEach((slide) => slide.set(1));
  }, [transition, open, coverAngle, slides]);

  useLayoutEffect(() => {
    if (!transition) return;
    const { mode, piles } = transition;
    piles.forEach((pile, index) => {
      offsets[index].x.set(pile.x);
      offsets[index].y.set(pile.y);
    });

    let remaining = slides.length + 1;
    const finished = () => {
      remaining -= 1;
      if (remaining === 0) setTransition(null);
    };
    const running: { stop: () => void }[] = [];
    if (mode === 'opening') {
      slides.forEach((slide) => slide.set(0));
      coverAngle.set(0);
      running.push(animate(coverAngle, COVER_OPEN_DEGREES, { ...COVER_SPRING, onComplete: finished }));
      slides.forEach((slide, index) => {
        const delay = OPEN_DOCUMENTS_DELAY_S + index * OPEN_STAGGER_S;
        running.push(animate(slide, 1, { ...DOCUMENT_SPRING, delay, onComplete: finished }));
      });
    } else {
      slides.forEach((slide) => slide.set(1));
      coverAngle.set(COVER_OPEN_DEGREES);
      slides.forEach((slide, index) => {
        const delay = (slides.length - 1 - index) * CLOSE_STAGGER_S;
        running.push(animate(slide, 0, { ...DOCUMENT_SPRING, delay, onComplete: finished }));
      });
      running.push(animate(coverAngle, 0, { ...COVER_SPRING, delay: CLOSE_COVER_DELAY_S, onComplete: finished }));
    }
    return () => running.forEach((animation) => animation.stop());
  }, [transition, offsets, slides, coverAngle]);

  return (
    <div className="relative mt-12">
      <div
        aria-hidden="true"
        className="absolute -top-6 left-0 h-6 w-44 rounded-t-md border-2 border-b-0 border-manila-edge bg-manila-in"
      />
      <button
        ref={toggleRef}
        type="button"
        hidden={!hydrated}
        aria-expanded={open}
        aria-controls={folderId}
        onClick={toggle}
        className={`absolute -top-12 right-0 ${BUTTON_CLASS}`}
      >
        {open ? 'Close the folder' : 'Open the folder'}
      </button>
      <div id={folderId} className="relative">
        <ul
          ref={documentsRef}
          inert={!open}
          className="grid gap-7 border-2 border-manila-edge bg-manila-in p-4 md:grid-cols-2 md:p-7"
        >
          {entries.map((entry, index) => (
            <FolderDocument
              key={`${entry.org}-${entry.start}`}
              entry={entry}
              index={index}
              forward={forward === index}
              anotherForward={forward !== null && forward !== index}
              hydrated={hydrated}
              motionAllowed={motionAllowed}
              slide={slides[index]}
              offset={offsets[index]}
              itemRef={(element) => {
                itemRefs.current[index] = element;
              }}
              buttonRef={(element) => {
                buttonRefs.current[index] = element;
              }}
              onBring={() => bring(index)}
              onPutDown={() => putDown(index)}
            />
          ))}
        </ul>
        <motion.div
          hidden={!hydrated || (open && !transition)}
          inert={open}
          onClick={open ? undefined : toggle}
          style={{ rotateX: coverRotation, transformPerspective: COVER_PERSPECTIVE }}
          className="absolute inset-0 origin-top border-2 border-manila-edge bg-manila p-4 backface-hidden md:p-7"
        >
          <ul className="flex max-w-xl flex-col gap-3">
            {entries.map((entry) => (
              <li
                key={`${entry.org}-${entry.start}`}
                className="flex flex-wrap justify-between gap-x-4 border-b border-manila-edge pb-2"
              >
                <span className="font-heading text-xl font-bold">{`${entry.role} · ${entry.org}`}</span>
                <DateRange start={entry.start} end={entry.end} />
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </div>
  );
}

export function ExperienceFolder({ entries }: ExperienceFolderProps) {
  if (entries.length === 0) return null;
  return <Folder entries={entries} />;
}
