// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { motionSafe, outsideBoth, reduceBlock } from './css-helpers';

const escape = (text: string) => text.replace(/[()*.:]/g, (char) => '\\' + char);
const rule = (selector: string, from: string) =>
  from.match(new RegExp(`${escape(selector)}[^{]*\\{([^}]*)\\}`))?.[1] ?? '';

describe('the Home to About transition in globals.css', () => {
  it('morphs the named card for about 500 ms with ease-out, inside the no-preference block', () => {
    for (const selector of ['::view-transition-group(.morph)', '::view-transition-image-pair(.morph)']) {
      const body = rule(selector, motionSafe);

      expect(body, selector).toMatch(/animation-duration:\s*500ms/);
      expect(body, selector).toMatch(/animation-timing-function:\s*ease-out/);
    }
  });

  it('cross-fades the rest of the page quickly and only for the run-about type', () => {
    const body = rule('html:active-view-transition-type(run-about)::view-transition-old(root)', motionSafe);

    expect(body).toMatch(/animation-duration:\s*(\d+)ms/);
    expect(Number(body.match(/animation-duration:\s*(\d+)ms/)?.[1])).toBeLessThanOrEqual(300);
    expect(rule('::view-transition-old(root)', motionSafe)).toMatch(/animation:\s*none/);
  });

  it('names the UA fade keyframes for the run-about root cross-fade, inside the no-preference block', () => {
    const oldRule = rule('html:active-view-transition-type(run-about)::view-transition-old(root)', motionSafe);
    const newRules = motionSafe.match(/html:active-view-transition-type\(run-about\)::view-transition-new\(root\)[^{]*\{[^}]*\}/g) ?? [];

    expect(oldRule).toMatch(/animation-name:\s*-ua-view-transition-fade-out/);
    expect(newRules.join('')).toMatch(/animation-name:\s*-ua-view-transition-fade-in/);
  });

  it('turns every transition animation off under reduced motion', () => {
    for (const part of ['group', 'old', 'new', 'image-pair']) {
      expect(rule(`::view-transition-${part}(*)`, reduceBlock), part).toMatch(/animation:\s*none/);
    }
  });

  it('puts no transition rule outside those two blocks', () => {
    expect(outsideBoth).not.toMatch(/view-transition/);
  });
});
