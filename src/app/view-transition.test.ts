// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { motionSafe, outsideBoth, reduceBlock } from './css-helpers';

const escape = (text: string) => text.replace(/[()*.:]/g, (char) => '\\' + char);
const rule = (selector: string, from: string) =>
  from.match(new RegExp(`${escape(selector)}[^{]*\\{([^}]*)\\}`))?.[1] ?? '';

describe('the view-transition rules in globals.css', () => {
  it('keeps the browser root cross-fade off, inside the no-preference block', () => {
    expect(rule('::view-transition-old(root)', motionSafe)).toMatch(/animation:\s*none/);
    expect(rule('::view-transition-new(root)', motionSafe)).toMatch(/animation:\s*none/);
  });

  it('has no rule left for the removed card morph or the run-about type', () => {
    expect(`${motionSafe}${reduceBlock}${outsideBoth}`).not.toMatch(/\.morph|run-about|hero-card/);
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
