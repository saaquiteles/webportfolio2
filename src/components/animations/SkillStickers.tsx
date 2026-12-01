'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { MouseEvent, SyntheticEvent } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import type { SkillGroup } from '@/lib/types';
import { useElevation } from './Elevation';
import { useFinePointer } from './useFinePointer';
import { useHydrated } from './useHydrated';
import { useReducedMotion } from './useReducedMotion';

const SETTLE_SPRING = { type: 'spring', stiffness: 260, damping: 21, restDelta: 0.02, restSpeed: 0.5 } as const;
const PRESS_SPRING = { type: 'spring', stiffness: 520, damping: 20, restDelta: 0.02, restSpeed: 0.5 } as const;
const TURN_AFTER_MS = 120;
const PRESS_AFTER_MS = 270;
const LIFTED_CORNER = 0.6;
const LIFT_RISE_PX = 2;
const PEEL_RISE_PX = 3;
const PEEL_SCALE = 0.02;

// The resting angle is a class so the static HTML is already tilted; the turn is the change to a second fixed angle.
const POSITIONS = [
  { tilt: '-rotate-1', turn: 3 },
  { tilt: 'rotate-1', turn: -3 },
  { tilt: 'rotate-2', turn: -4 },
] as const;

const STICKER_CLASS =
  'relative inline-flex min-h-11 max-w-full items-center rounded-md border-2 border-ink bg-surface px-4 py-1 font-semibold break-words shadow-md';

interface NotedStickerProps {
  skill: SkillGroup['skills'][number] & { usedIn: string };
  position: (typeof POSITIONS)[number];
  groupName: string;
  onChoose: (details: HTMLDetailsElement) => void;
}

function NotedSticker({ skill, position, groupName, onChoose }: NotedStickerProps) {
  const hydrated = useHydrated();
  const reducedMotion = useReducedMotion();
  const finePointer = useFinePointer();
  const motionAllowed = hydrated && !reducedMotion;
  const [chosen, setChosen] = useState(false);
  const { scale: lift, shadowOpacity, raise, lower } = useElevation();
  const press = useMotionValue(0);
  const corner = useMotionValue(0);
  const turn = useMotionValue(0);

  const y = useTransform([shadowOpacity, press], ([raised, peeled]: number[]) => -LIFT_RISE_PX * raised - PEEL_RISE_PX * peeled);
  const scale = useTransform([lift, press], ([lifted, peeled]: number[]) => lifted + PEEL_SCALE * peeled);

  useEffect(() => {
    if (!motionAllowed) {
      lower();
      press.jump(0);
      corner.jump(0);
      turn.jump(0);
      return;
    }
    const running: { stop: () => void }[] = [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (chosen) {
      running.push(animate(press, 1, SETTLE_SPRING), animate(corner, 1, SETTLE_SPRING));
      timers.push(setTimeout(() => running.push(animate(turn, position.turn, SETTLE_SPRING)), TURN_AFTER_MS));
      timers.push(
        setTimeout(() => running.push(animate(press, 0, PRESS_SPRING), animate(corner, LIFTED_CORNER, PRESS_SPRING)), PRESS_AFTER_MS),
      );
    } else {
      running.push(animate(press, 0, SETTLE_SPRING), animate(corner, 0, SETTLE_SPRING), animate(turn, 0, SETTLE_SPRING));
    }
    return () => {
      timers.forEach(clearTimeout);
      running.forEach((animation) => animation.stop());
    };
  }, [motionAllowed, chosen, position, lower, press, corner, turn]);

  function handleClick(event: MouseEvent<HTMLElement>) {
    const details = event.currentTarget.parentElement as HTMLDetailsElement;
    if (!details.open) onChoose(details);
  }

  function handleToggle(event: SyntheticEvent<HTMLDetailsElement>) {
    setChosen(event.currentTarget.open);
  }

  return (
    <li className="max-w-full min-w-0">
      <details name={groupName} onToggle={handleToggle} className="group">
        <motion.summary
          onClick={handleClick}
          onPointerEnter={() => motionAllowed && finePointer && raise()}
          onPointerLeave={lower}
          style={{ y, scale, rotate: turn }}
          className={`${STICKER_CLASS} ${position.tilt} cursor-pointer group-open:border-tomato group-open:bg-paper`}
        >
          {skill.name}
          <motion.span
            aria-hidden="true"
            style={{ scale: corner }}
            className="pointer-events-none absolute -right-0.5 -bottom-0.5 size-4 origin-bottom-right border-t-2 border-l-2 border-ink bg-paper"
          />
        </motion.summary>
        <p className="absolute right-0 left-0 top-full -mt-12 font-mono text-sm text-muted">
          <span aria-hidden="true">↳ </span>
          {skill.usedIn}
        </p>
      </details>
    </li>
  );
}

interface GroupProps {
  group: SkillGroup;
}

function Group({ group }: GroupProps) {
  const headingId = useId();
  const listRef = useRef<HTMLUListElement>(null);

  // Browsers that know the name attribute already keep one open; this covers the rest.
  function closeOthers(chosen: HTMLDetailsElement) {
    listRef.current?.querySelectorAll('details[open]').forEach((other) => {
      if (other !== chosen) (other as HTMLDetailsElement).open = false;
    });
  }

  return (
    <section aria-labelledby={headingId}>
      <h3 id={headingId} className="mb-4">
        {group.name}
      </h3>
      <ul ref={listRef} className="relative flex flex-wrap gap-3 pb-14">
        {group.skills.map((skill, index) => {
          const position = POSITIONS[index % POSITIONS.length];
          if (!skill.usedIn) {
            return (
              <li key={skill.name} className={`max-w-full min-w-0 ${STICKER_CLASS} ${position.tilt}`}>
                {skill.name}
              </li>
            );
          }
          return (
            <NotedSticker
              key={skill.name}
              skill={{ ...skill, usedIn: skill.usedIn }}
              position={position}
              groupName={headingId}
              onChoose={closeOthers}
            />
          );
        })}
      </ul>
    </section>
  );
}

interface SkillStickersProps {
  groups: SkillGroup[];
}

export function SkillStickers({ groups }: SkillStickersProps) {
  return (
    <div className="grid gap-x-12 gap-y-6 md:grid-cols-2">
      {groups
        .filter((group) => group.skills.length > 0)
        .map((group) => (
          <Group key={group.name} group={group} />
        ))}
    </div>
  );
}
