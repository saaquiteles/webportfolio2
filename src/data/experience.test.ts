import { describe, expect, it } from 'vitest';
import { education, experience, highlights, skills } from './experience';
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

  it('lists the confirmed skill groups in display order', () => {
    expect(skills.map(({ name }) => name)).toEqual([
      'Back end',
      'Front end and 3D',
      'Data and vision',
      'Testing and practice',
      'Systems and tools',
    ]);
    expect(skills.map(({ skills: items }) => items.length)).toEqual([10, 7, 6, 7, 9]);
    expect(skills[0].skills.map(({ name }) => name)).toEqual([
      'Java', 'Spring Boot', 'Thymeleaf', 'REST APIs', 'DTO patterns', 'API integration', 'Node.js', 'Express.js', 'MongoDB', 'PostgreSQL',
    ]);
  });

  it('names no skill twice and leaves no placeholder in the skills', () => {
    const names = skills.flatMap(({ skills: items }) => items.map(({ name }) => name));

    expect(new Set(names).size).toBe(names.length);
    expect(JSON.stringify(skills)).not.toContain('TODO(human)');
  });

  it('gives a note only to the skills the site already says were used somewhere', () => {
    const notes = Object.fromEntries(
      skills.flatMap(({ skills: items }) => items.filter(({ usedIn }) => usedIn).map(({ name, usedIn }) => [name, usedIn])),
    );
    const vertere = 'Programmer/Analyst, Vertere Global Solutions';
    const cockatiels = 'A Vision System That Tells Cockatiels Apart';

    expect(notes).toEqual({
      Java: vertere,
      'Spring Boot': vertere,
      Thymeleaf: vertere,
      JUnit: vertere,
      Mockito: vertere,
      'React (JSX)': vertere,
      'React Three Fiber': '3D Card Game',
      GSAP: '3D Card Game',
      Python: cockatiels,
      OpenCV: cockatiels,
      PyTorch: cockatiels,
      'Raspberry Pi': cockatiels,
      'Next.js': 'This portfolio',
      'Tailwind CSS': 'This portfolio',
      'Test-first development': 'This portfolio',
    });
  });
});
