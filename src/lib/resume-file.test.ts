// @vitest-environment node
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { profile } from '@/data/profile';

describe('the résumé file', () => {
  it('exists under public/ whenever the profile points to one, so the Download link is never dead', () => {
    if (profile.resume === undefined) return;

    expect(profile.resume.startsWith('/')).toBe(true);
    expect(existsSync(join('public', profile.resume))).toBe(true);
  });
});
