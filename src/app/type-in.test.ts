// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { motionSafe, outside } from './css-helpers';

describe('the code card typing reveal in globals.css', () => {
  it('has the type-in keyframes and the typed rule inside the no-preference block', () => {
    expect(motionSafe).toMatch(/@keyframes\s+type-in\s*\{/);
    expect(motionSafe).toMatch(/\[data-typed\]\s*\{[^}]*animation:\s*type-in/);
    expect(motionSafe).toMatch(/animation-delay:\s*var\(--type-delay\)/);
  });

  it('fades in with opacity only, so the card never changes size', () => {
    const keyframes = motionSafe.match(/@keyframes\s+type-in\s*\{[^]*?\}\s*\}/)?.[0] ?? '';

    expect(keyframes).toMatch(/opacity/);
    expect(keyframes).not.toMatch(/transform|width|height|margin|padding/);
  });

  it('has the cursor keyframes and the cursor rule inside the block', () => {
    expect(motionSafe).toMatch(/@keyframes\s+cursor-blink\s*\{/);
    expect(motionSafe).toMatch(/\[data-cursor\]\s*\{[^}]*animation:\s*cursor-blink/);
  });

  it('hides the cursor at first and starts blinking only after the typing, without backwards fill', () => {
    const rule = motionSafe.match(/\[data-cursor\]\s*\{([^}]*)\}/)?.[1] ?? '';

    expect(rule).toMatch(/opacity:\s*0\s*;/);
    expect(rule).toMatch(/animation:[^;]*var\(--cursor-delay\)/);
    expect(rule).not.toMatch(/animation:[^;]*\b(both|backwards)\b/);
  });

  it('blinks a finite number of times (at most 6, under 5 s) and ends as a steady visible block', () => {
    const rule = motionSafe.match(/\[data-cursor\]\s*\{([^}]*)\}/)?.[1] ?? '';
    const keyframes = motionSafe.match(/@keyframes\s+cursor-blink\s*\{[^]*?\}\s*\}/)?.[0] ?? '';
    const lastOpacity = keyframes.match(/to\s*\{[^}]*opacity:\s*([\d.]+)/)?.[1];
    const count = Number(rule.match(/animation:[^;]*\s(\d+)\s+forwards/)?.[1]);
    const seconds = Number(rule.match(/animation:\s*cursor-blink\s+([\d.]+)s/)?.[1]);

    expect(lastOpacity).toBe('1');
    expect(rule).not.toMatch(/infinite/);
    expect(rule).toMatch(/animation:[^;]*\bforwards\b/);
    expect(count).toBeGreaterThan(0);
    expect(count).toBeLessThanOrEqual(6);
    expect(seconds).toBeGreaterThan(0);
    expect(count * seconds).toBeLessThan(5);
  });

  it('puts nothing of it outside that block, so reduced motion shows all text and no cursor', () => {
    expect(outside).not.toMatch(/type-in|data-typed|data-cursor|cursor-blink|type-delay/);
  });
});
