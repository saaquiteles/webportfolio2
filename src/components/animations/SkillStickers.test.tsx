import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { SkillStickers } from './SkillStickers';

vi.setConfig({ testTimeout: 30000 });

const groups = [
  {
    name: 'Back end',
    skills: [
      { name: 'Java', usedIn: 'Programmer/Analyst, Vertere Global Solutions' },
      { name: 'Spring Boot', usedIn: 'Programmer/Analyst, Vertere Global Solutions' },
      { name: 'REST APIs' },
    ],
  },
  {
    name: 'Front end and 3D',
    skills: [{ name: 'GSAP', usedIn: '3D Card Game' }],
  },
];

function stubMotion(reduced: boolean, finePointer = true) {
  vi.stubGlobal('matchMedia', (media: string) => ({
    matches: media.includes('reduced') ? reduced : media.includes('hover') ? finePointer : true,
    media,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function sticker(name: string) {
  return screen.getByText(name).closest('summary')!;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SkillStickers', () => {
  it('shows where a skill was used when its sticker is chosen, and un-chooses the first when another in the group is chosen', async () => {
    stubMotion(false);
    render(<SkillStickers groups={groups} />);
    const note = 'Programmer/Analyst, Vertere Global Solutions';

    fireEvent.click(sticker('Java'));
    await vi.waitFor(() => expect(screen.getAllByText(note)[0]).toBeVisible());
    expect(sticker('Java').closest('details')).toHaveAttribute('open');

    fireEvent.click(sticker('Spring Boot'));
    await vi.waitFor(() => expect(sticker('Java').closest('details')).not.toHaveAttribute('open'));
    expect(sticker('Spring Boot').closest('details')).toHaveAttribute('open');
  });
});

const LANDING_TIMEOUT = 8000;

function cornerOf(element: HTMLElement) {
  return element.querySelector('[aria-hidden="true"]') as HTMLElement;
}

function numberIn(element: HTMLElement, fn: string, fallback: number) {
  const match = element.style.transform.match(new RegExp(fn + '\\((-?[0-9.]+)'));
  return match ? Number(match[1]) : fallback;
}

// Records the largest corner scale over the whole motion: a mutation observer sees every style write, so a slow poll cannot miss the peak.
function trackPeak(corner: HTMLElement) {
  let peak = 0;
  const observer = new MutationObserver(() => {
    peak = Math.max(peak, numberIn(corner, 'scale', 0));
  });
  observer.observe(corner, { attributes: true, attributeFilter: ['style'] });
  return { peak: () => peak, stop: () => observer.disconnect() };
}

describe('SkillStickers motion', () => {
  it('peels the corner, turns the sticker and presses it back with one corner still lifted, then re-sticks it flat', async () => {
    stubMotion(false);
    render(<SkillStickers groups={groups} />);
    const java = sticker('Java');
    const corner = cornerOf(java);
    expect(numberIn(corner, 'scale', 1)).toBe(0);

    const tracker = trackPeak(corner);
    fireEvent.click(java);
    await vi.waitFor(() => expect(Math.abs(numberIn(java, 'rotate', 0))).toBeGreaterThan(1), { timeout: LANDING_TIMEOUT });
    await vi.waitFor(() => expect(numberIn(corner, 'scale', 0)).toBeCloseTo(0.6, 1), { timeout: LANDING_TIMEOUT });
    await vi.waitFor(() => expect(numberIn(java, 'scale', 1)).toBe(1), { timeout: LANDING_TIMEOUT });
    expect(tracker.peak()).toBeGreaterThan(0.7);
    tracker.stop();

    fireEvent.click(java);
    await vi.waitFor(() => expect(numberIn(corner, 'scale', 1)).toBe(0), { timeout: LANDING_TIMEOUT });
    await vi.waitFor(() => expect(numberIn(java, 'rotate', 0)).toBe(0), { timeout: LANDING_TIMEOUT });
  });
});

describe('SkillStickers fallbacks and static markup', () => {
  it('makes a skill with no note a plain sticker, not a disclosure', () => {
    stubMotion(false);
    render(<SkillStickers groups={groups} />);

    expect(screen.getByText('REST APIs').closest('details')).toBeNull();
    expect(screen.getByText('REST APIs').closest('summary')).toBeNull();
    expect(screen.getAllByRole('listitem').some((item) => item.textContent === 'REST APIs')).toBe(true);
  });

  it('puts every skill and note in the static HTML, with each noted skill a closed disclosure', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<SkillStickers groups={groups} />);

    for (const text of ['Back end', 'Front end and 3D', 'Java', 'Spring Boot', 'REST APIs', 'GSAP', '3D Card Game']) {
      expect(container).toHaveTextContent(text);
    }
    const disclosures = [...container.querySelectorAll('details')];
    expect(disclosures).toHaveLength(3);
    disclosures.forEach((details) => expect(details).not.toHaveAttribute('open'));
    expect(container.querySelectorAll('[hidden]')).toHaveLength(0);
  });

  it('keeps the same DOM nodes when the server HTML is hydrated', async () => {
    stubMotion(false);
    const container = document.createElement('div');
    document.body.appendChild(container);
    container.innerHTML = renderToString(<SkillStickers groups={groups} />);
    const before = [...container.querySelectorAll('*')];

    await act(async () => {
      hydrateRoot(container, <SkillStickers groups={groups} />);
    });

    const after = [...container.querySelectorAll('*')];
    expect(after).toHaveLength(before.length);
    after.forEach((node, index) => expect(node).toBe(before[index]));
    container.remove();
  });

  it('gives the same sticker the same tilt on every render', () => {
    stubMotion(false);
    const first = render(<SkillStickers groups={groups} />);
    const tilts = ['Java', 'Spring Boot'].map((name) => sticker(name).className.match(/-?rotate-\d/)?.[0]);
    first.unmount();
    render(<SkillStickers groups={groups} />);

    expect(tilts[0]).toBeDefined();
    expect(tilts[0]).not.toBe(tilts[1]);
    expect(['Java', 'Spring Boot'].map((name) => sticker(name).className.match(/-?rotate-\d/)?.[0])).toEqual(tilts);
  });

  it('does not render a group with no skills', () => {
    stubMotion(false);
    render(<SkillStickers groups={[...groups, { name: 'Empty group', skills: [] }]} />);

    expect(screen.queryByText('Empty group')).not.toBeInTheDocument();
    expect(screen.getByText('Back end')).toBeInTheDocument();
  });
});

describe('SkillStickers reduced motion and touch', () => {
  it('uses one disclosure name inside a group and a different one in each other group', () => {
    stubMotion(false);
    render(<SkillStickers groups={groups} />);
    const nameOf = (skill: string) => sticker(skill).closest('details')!.getAttribute('name');

    expect(nameOf('Java')).toBeTruthy();
    expect(nameOf('Java')).toBe(nameOf('Spring Boot'));
    expect(nameOf('GSAP')).toBeTruthy();
    expect(nameOf('GSAP')).not.toBe(nameOf('Java'));
  });

  it('jumps to rest, with the note still showing, when reduced motion is switched on mid-motion', async () => {
    let reduced = false;
    const listeners = new Set<() => void>();
    vi.stubGlobal('matchMedia', (media: string) => ({
      get matches() {
        return media.includes('reduced') ? reduced : true;
      },
      media,
      addEventListener: (_type: string, callback: () => void) => listeners.add(callback),
      removeEventListener: (_type: string, callback: () => void) => listeners.delete(callback),
    }));
    render(<SkillStickers groups={groups} />);
    const java = sticker('Java');
    const corner = cornerOf(java);

    fireEvent.click(java);
    await vi.waitFor(() => expect(numberIn(corner, 'scale', 0)).toBeGreaterThan(0.3), { timeout: LANDING_TIMEOUT });
    reduced = true;
    act(() => listeners.forEach((callback) => callback()));
    await vi.waitFor(() => expect(numberIn(corner, 'scale', 1)).toBe(0), { timeout: LANDING_TIMEOUT });
    await new Promise((resolve) => setTimeout(resolve, 700));

    expect(numberIn(corner, 'scale', 1)).toBe(0);
    expect(numberIn(java, 'rotate', 0)).toBe(0);
    expect(numberIn(java, 'scale', 1)).toBe(1);
    expect(screen.getAllByText('Programmer/Analyst, Vertere Global Solutions')[0]).toBeVisible();
  });

  it('shows the note with no lift, peel or turn under reduced motion', async () => {
    stubMotion(true);
    render(<SkillStickers groups={groups} />);
    const java = sticker('Java');

    fireEvent.pointerEnter(java);
    fireEvent.click(java);
    await vi.waitFor(() => expect(java.closest('details')).toHaveAttribute('open'));
    await new Promise((resolve) => setTimeout(resolve, 700));

    expect(screen.getAllByText('Programmer/Analyst, Vertere Global Solutions')[0]).toBeVisible();
    expect(numberIn(cornerOf(java), 'scale', 1)).toBe(0);
    expect(numberIn(java, 'rotate', 0)).toBe(0);
    expect(numberIn(java, 'scale', 1)).toBe(1);
  });

  it('lifts a sticker under a fine pointer and not on touch, where a tap still chooses it', async () => {
    stubMotion(false, true);
    const fine = render(<SkillStickers groups={groups} />);
    fireEvent.pointerEnter(sticker('GSAP'));
    await vi.waitFor(() => expect(numberIn(sticker('GSAP'), 'scale', 1)).toBeGreaterThan(1.02), { timeout: LANDING_TIMEOUT });
    fireEvent.pointerLeave(sticker('GSAP'));
    await vi.waitFor(() => expect(numberIn(sticker('GSAP'), 'scale', 1)).toBe(1), { timeout: LANDING_TIMEOUT });
    fine.unmount();

    stubMotion(false, false);
    render(<SkillStickers groups={groups} />);
    const gsap = sticker('GSAP');
    fireEvent.pointerEnter(gsap);
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(numberIn(gsap, 'scale', 1)).toBe(1);

    fireEvent.click(gsap);
    await vi.waitFor(() => expect(numberIn(cornerOf(gsap), 'scale', 0)).toBeCloseTo(0.6, 1), { timeout: LANDING_TIMEOUT });
    expect(screen.getByText('3D Card Game')).toBeVisible();
  });

  it('re-sticks the first sticker flat when another in the group is chosen mid-motion', async () => {
    stubMotion(false);
    render(<SkillStickers groups={groups} />);
    const java = sticker('Java');
    const spring = sticker('Spring Boot');

    fireEvent.click(java);
    await vi.waitFor(() => expect(numberIn(cornerOf(java), 'scale', 0)).toBeGreaterThan(0.5), { timeout: LANDING_TIMEOUT });
    fireEvent.click(spring);

    await vi.waitFor(() => expect(numberIn(cornerOf(java), 'scale', 1)).toBe(0), { timeout: LANDING_TIMEOUT });
    await vi.waitFor(() => expect(numberIn(java, 'rotate', 0)).toBe(0), { timeout: LANDING_TIMEOUT });
    await vi.waitFor(() => expect(numberIn(cornerOf(spring), 'scale', 0)).toBeCloseTo(0.6, 1), { timeout: LANDING_TIMEOUT });
  });
});
