export const GRAB_SPRING = { type: 'spring', stiffness: 520, damping: 20 } as const;
export const FLIGHT_SPRING = { type: 'spring', stiffness: 120, damping: 16, restDelta: 0.01, restSpeed: 0.5 } as const;
export const RETURN_SPRING = { type: 'spring', stiffness: 80, damping: 13, restDelta: 0.01, restSpeed: 0.5 } as const;
export const GRAB_MS = 140;
export const FADE_SECONDS = 0.2;
export const TAPE_PRESS_BELOW = 0.3;
export const LOWER_SHADOW_BELOW = 0.5;

const PERSPECTIVE = 1200;
const ARC_PX = 36;
const LIFT_Z_PX = 140;
const TILT_DEGREES = 9;
const TURN_DEGREES = 10;
const SWING_DEGREES = 5;
const DIP_SCALE = 0.02;
const DIP_PX = 2;
const TAPE_REST_DEGREES = 2;
const TAPE_PEEL_DEGREES = 48;
const TAPE_FADE_FROM = 0.6;

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Flight {
  panel: Box;
  dx: number;
  dy: number;
  sx: number;
  sy: number;
  direction: 1 | -1;
  tilt: number;
}

export function hasSize(box: Box) {
  return box.width > 0 && box.height > 0;
}

export function clamp01(value: number) {
  return Math.min(1, Math.max(0, value));
}

// Tailwind sets the grid tilt with the rotate property, so the resting angle is read, not hard-coded.
export function restingTilt(card: HTMLElement) {
  const degrees = parseFloat(window.getComputedStyle(card).rotate);
  return Number.isFinite(degrees) ? degrees : 0;
}

export function planFlight(card: Box, panel: Box, tilt: number): Flight {
  const dx = card.left + card.width / 2 - (panel.left + panel.width / 2);
  const dy = card.top + card.height / 2 - (panel.top + panel.height / 2);
  return {
    panel: { left: panel.left, top: panel.top, width: panel.width, height: panel.height },
    dx,
    dy,
    sx: card.width / panel.width,
    sy: card.height / panel.height,
    direction: dx <= 0 ? 1 : -1,
    tilt,
  };
}

// progress 0 is the card's place and 1 the panel's (a little past on the overshoot); dip is the press before the lift.
export function sheetTransform(flight: Flight, progress: number, dip: number) {
  const arc = Math.sin(Math.PI * clamp01(progress));
  const press = dip * (1 - clamp01(progress));
  const x = flight.dx * (1 - progress);
  const y = flight.dy * (1 - progress) - ARC_PX * arc + DIP_PX * press;
  const scale = 1 - DIP_SCALE * press;
  const scaleX = (flight.sx + (1 - flight.sx) * progress) * scale;
  const scaleY = (flight.sy + (1 - flight.sy) * progress) * scale;
  return (
    `perspective(${PERSPECTIVE}px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${(LIFT_Z_PX * arc).toFixed(2)}px) ` +
    `rotateX(${(TILT_DEGREES * arc).toFixed(2)}deg) rotateY(${(-flight.direction * TURN_DEGREES * arc).toFixed(2)}deg) ` +
    `rotateZ(${(-flight.direction * SWING_DEGREES * arc + flight.tilt * (1 - progress)).toFixed(2)}deg) scale(${scaleX.toFixed(4)}, ${scaleY.toFixed(4)})`
  );
}

export function paintSheet(
  sheet: HTMLElement,
  tape: HTMLElement | null,
  flight: Flight,
  progress: number,
  dip: number,
  peel: number,
) {
  sheet.style.transform = sheetTransform(flight, progress, dip);
  if (!tape) return;
  tape.style.transform = `rotate(${-(TAPE_REST_DEGREES + TAPE_PEEL_DEGREES * Math.min(peel, 1))}deg)`;
  tape.style.opacity = String(1 - clamp01((progress - TAPE_FADE_FROM) / (1 - TAPE_FADE_FROM)));
}
