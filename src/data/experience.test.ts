import { describe, expect, it } from 'vitest';
import { education, experience, highlights } from './experience';
import { profile } from './profile';

const YEAR_MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

describe('experience data', () => {
  it('stores every date as a valid YYYY-MM string', () => {
    const dates = [
      ...experience.flatMap(({ start, end }) => [start, end]),
      ...education.flatMap(({ start, end }) => [start, end]),
      ...highlights.map(({ date }) => date),
    ].filter((date) => date !== undefined);

    for (const date of dates) expect(date).toMatch(YEAR_MONTH);
  });

  it('names the Vertere training programme Sprint Zero, in the role and in the profile intro', () => {
    const vertere = experience.find(({ org }) => org === 'Vertere Global Solutions');

    expect(vertere?.role).toBe('Programmer/Analyst');
    expect(vertere?.summary).toContain('Sprint Zero');
    expect(profile.intro).toContain('Sprint Zero');
    for (const text of [vertere?.role, vertere?.summary, profile.intro]) {
      expect(text).not.toMatch(/Hire|HTD/);
    }
  });
});
