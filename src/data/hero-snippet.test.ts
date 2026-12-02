import { describe, expect, it } from 'vitest';
import { heroSnippet, typingEndMs } from './hero-snippet';

describe('typingEndMs', () => {
  it('is 0 for no lines and for one character', () => {
    expect(typingEndMs([])).toBe(0);
    expect(typingEndMs([[{ kind: 'plain', text: 'a' }]])).toBe(0);
  });

  it('ignores whitespace and uses the 14 ms step for a short snippet', () => {
    expect(typingEndMs([[{ kind: 'plain', text: 'a b c' }]])).toBe(28);
  });

  it('is the delay of the last typed character of the real snippet, within the 2.6 s budget', () => {
    const value = typingEndMs(heroSnippet);

    expect(value).toBeGreaterThan(1000);
    expect(value).toBeLessThanOrEqual(2600);
  });
});
