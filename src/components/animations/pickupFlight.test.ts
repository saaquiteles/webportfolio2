import { describe, expect, it } from 'vitest';
import { planFlight, sheetTransform } from './pickupFlight';

const CARD = { left: 20, top: 600, width: 300, height: 200 };
const PANEL = { left: 200, top: 100, width: 600, height: 400 };

function parts(transform: string) {
  const [x, y, z] = /translate3d\((-?[\d.]+)px, (-?[\d.]+)px, (-?[\d.]+)px\)/.exec(transform)!.slice(1).map(Number);
  const rotate = (axis: string) => Number(new RegExp(`rotate${axis}\\((-?[\\d.]+)deg\\)`).exec(transform)![1]);
  const [scaleX, scaleY] = /scale\((-?[\d.]+), (-?[\d.]+)\)/.exec(transform)!.slice(1).map(Number);
  return { x, y, z, rotateX: rotate('X'), rotateY: rotate('Y'), rotateZ: rotate('Z'), scaleX, scaleY };
}

describe('planFlight', () => {
  it('measures the move from the panel centre to the card centre and the scale from the panel size to the card size', () => {
    const flight = planFlight(CARD, PANEL, 1);

    expect(flight.dx).toBe(-330);
    expect(flight.dy).toBe(400);
    expect(flight.sx).toBe(0.5);
    expect(flight.sy).toBe(0.5);
    expect(flight.tilt).toBe(1);
    expect(flight.panel).toEqual(PANEL);
  });

  it('turns toward the left when the card is left of the panel and toward the right when it is right of it', () => {
    expect(planFlight(CARD, PANEL, 0).direction).toBe(1);
    expect(planFlight({ ...CARD, left: 900 }, PANEL, 0).direction).toBe(-1);
  });
});

describe('sheetTransform', () => {
  const flight = planFlight(CARD, PANEL, 2);

  it('starts at the card place, scaled to the card and at its resting tilt, with no lift', () => {
    const start = parts(sheetTransform(flight, 0, 0));

    expect(start).toMatchObject({ x: -330, y: 400, z: 0, rotateX: 0, rotateY: 0, rotateZ: 2, scaleX: 0.5, scaleY: 0.5 });
  });

  it('ends in the panel: no offset, full size, level', () => {
    const end = parts(sheetTransform(flight, 1, 0));

    expect(Math.abs(end.x)).toBeLessThan(0.01);
    expect(Math.abs(end.y)).toBeLessThan(0.01);
    expect(Math.abs(end.z)).toBeLessThan(0.01);
    expect(Math.abs(end.rotateZ)).toBeLessThan(0.01);
    expect(end.scaleX).toBe(1);
    expect(end.scaleY).toBe(1);
  });

  it('arcs toward the viewer halfway: raised in depth, tilted and turned away from the side it came from', () => {
    const middle = parts(sheetTransform(flight, 0.5, 0));

    expect(middle.z).toBe(140);
    expect(middle.rotateX).toBe(9);
    expect(middle.rotateY).toBe(-10);
    expect(middle.y).toBe(200 - 36);
    expect(middle.x).toBe(-165);
  });

  it('turns the other way when it comes from the right', () => {
    const fromRight = planFlight({ ...CARD, left: 900 }, PANEL, 0);

    expect(parts(sheetTransform(fromRight, 0.5, 0)).rotateY).toBe(10);
  });

  it('presses down and shrinks a little while dipped, and the dip fades as the sheet lifts', () => {
    const dipped = parts(sheetTransform(flight, 0, 1));

    expect(dipped.y).toBe(402);
    expect(dipped.scaleX).toBeCloseTo(0.49, 4);
    expect(parts(sheetTransform(flight, 1, 1)).scaleX).toBe(1);
  });
});
