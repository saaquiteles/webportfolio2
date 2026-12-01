import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ExperienceFolder } from './ExperienceFolder';
import { experience } from '@/data/experience';

vi.setConfig({ testTimeout: 30000 });

function stubMotion(initiallyReduced: boolean) {
  let reduced = initiallyReduced;
  const listeners = new Set<() => void>();
  vi.stubGlobal('matchMedia', (media: string) => ({
    get matches() {
      return media.includes('reduced') ? reduced : true;
    },
    media,
    addEventListener: (_type: string, callback: () => void) => listeners.add(callback),
    removeEventListener: (_type: string, callback: () => void) => listeners.delete(callback),
  }));
  return {
    setReduced(next: boolean) {
      reduced = next;
      act(() => listeners.forEach((callback) => callback()));
    },
  };
}

function documentsList() {
  return screen.getAllByRole('heading', { level: 3, hidden: true })[0].closest('ul')!;
}

function toggleButton() {
  return screen.getByRole('button', { name: /the folder$/ });
}

function folderBody(root: ParentNode, toggle: Element) {
  return root.querySelector(`[id="${toggle.getAttribute('aria-controls')}"]`) as HTMLElement;
}

function coverOf(root: ParentNode, toggle: Element = toggleButton()) {
  return folderBody(root, toggle).lastElementChild as HTMLElement;
}

function bringButtons() {
  return screen.getAllByRole('button', { name: /^(Bring forward|Put it down)$/ });
}

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

describe('ExperienceFolder', () => {
  it('starts closed after hydration when motion is allowed, and Open the folder makes the documents reachable', () => {
    stubMotion(false);
    render(<ExperienceFolder entries={experience} />);

    expect(documentsList()).toHaveAttribute('inert');
    expect(toggleButton()).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton()).toHaveTextContent('Open the folder');

    fireEvent.click(toggleButton());

    expect(documentsList()).not.toHaveAttribute('inert');
    expect(toggleButton()).toHaveAttribute('aria-expanded', 'true');
    expect(toggleButton()).toHaveTextContent('Close the folder');
    expect(within(documentsList()).getByRole('heading', { level: 3, name: 'Programmer/Analyst' })).toBeInTheDocument();
  });

  it('puts every document in the static HTML, open, with the toggle, the cover and the Bring forward buttons hidden', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<ExperienceFolder entries={experience} />);

    const list = container.querySelector('ul')!;
    expect(list).not.toHaveAttribute('inert');
    for (const entry of experience) {
      expect(list).toHaveTextContent(entry.role);
      expect(list).toHaveTextContent(entry.org);
      expect(list).toHaveTextContent(entry.summary);
    }
    expect(list).toHaveTextContent('Jun 2026 – Present');
    const buttons = [...container.querySelectorAll('button')];
    expect(buttons).toHaveLength(1 + experience.length);
    buttons.forEach((button) => expect(button).toHaveAttribute('hidden'));
    expect(coverOf(container, buttons[0])).toHaveAttribute('hidden');
  });

  it('keeps the same DOM nodes when the server HTML is hydrated, then closes at once', async () => {
    stubMotion(false);
    const container = document.createElement('div');
    document.body.appendChild(container);
    container.innerHTML = renderToString(<ExperienceFolder entries={experience} />);
    const before = [...container.querySelectorAll('*')];

    await act(async () => {
      hydrateRoot(container, <ExperienceFolder entries={experience} />);
    });

    const after = [...container.querySelectorAll('*')];
    expect(after).toHaveLength(before.length);
    after.forEach((node, index) => expect(node).toBe(before[index]));
    expect(container.querySelector('ul')).toHaveAttribute('inert');
    expect(container.querySelector('button')).not.toHaveAttribute('hidden');
  });

  it('starts open with reduced motion, and the toggle closes and opens it at once', () => {
    stubMotion(true);
    const { container } = render(<ExperienceFolder entries={experience} />);

    expect(documentsList()).not.toHaveAttribute('inert');
    expect(toggleButton()).toHaveAttribute('aria-expanded', 'true');
    expect(coverOf(container)).toHaveAttribute('hidden');

    fireEvent.click(toggleButton());
    expect(documentsList()).toHaveAttribute('inert');
    expect(coverOf(container)).not.toHaveAttribute('hidden');
    expect(coverOf(container)).not.toHaveAttribute('inert');
    expect(within(coverOf(container)).getByText('Programmer/Analyst · Vertere Global Solutions')).toBeInTheDocument();

    fireEvent.click(toggleButton());
    expect(documentsList()).not.toHaveAttribute('inert');
    expect(coverOf(container)).toHaveAttribute('inert');
  });

  it('opens when the cover is clicked', () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);

    fireEvent.click(coverOf(container));

    expect(toggleButton()).toHaveAttribute('aria-expanded', 'true');
    expect(documentsList()).not.toHaveAttribute('inert');
  });

  it('renders nothing when there are no entries', () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={[]} />);

    expect(container).toBeEmptyDOMElement();
  });

  it('works with one entry', () => {
    stubMotion(false);
    render(<ExperienceFolder entries={experience.slice(0, 1)} />);

    fireEvent.click(toggleButton());
    fireEvent.click(screen.getByRole('button', { name: 'Bring forward' }));

    expect(screen.getByRole('button', { name: 'Put it down' })).toBeInTheDocument();
  });

  it('gives the Bring forward buttons no aria-pressed in any state, because the label carries it', () => {
    stubMotion(false);
    render(<ExperienceFolder entries={experience} />);
    const noPressed = () => bringButtons().forEach((button) => expect(button).not.toHaveAttribute('aria-pressed'));

    noPressed();
    fireEvent.click(toggleButton());
    noPressed();
    fireEvent.click(bringButtons()[0]);
    noPressed();
  });

  it('brings one document forward at a time', () => {
    stubMotion(true);
    render(<ExperienceFolder entries={experience} />);
    const [first, second] = bringButtons();

    fireEvent.click(first);
    expect(first).toHaveAccessibleName('Put it down');
    expect(first).toHaveTextContent('Put it down');

    fireEvent.click(second);
    expect(first).toHaveAccessibleName('Bring forward');
    expect(first).toHaveTextContent('Bring forward');
    expect(second).toHaveAccessibleName('Put it down');

    fireEvent.click(second);
    expect(second).toHaveAccessibleName('Bring forward');
  });

  it('puts the forward document down on Escape and returns focus to its button', () => {
    stubMotion(true);
    render(<ExperienceFolder entries={experience} />);
    const [first, second] = bringButtons();
    fireEvent.click(second);
    first.focus();

    fireEvent.keyDown(first, { key: 'Escape' });
    expect(second).toHaveAccessibleName('Put it down');

    fireEvent.keyDown(second, { key: 'Escape' });
    expect(second).toHaveAccessibleName('Bring forward');
    expect(second).toHaveFocus();
  });

  it('moves focus to the toggle when the folder closes with focus inside a document', () => {
    stubMotion(true);
    render(<ExperienceFolder entries={experience} />);
    bringButtons()[1].focus();

    fireEvent.click(toggleButton());

    expect(toggleButton()).toHaveFocus();
  });

  it('puts a forward document down when the folder closes', () => {
    stubMotion(true);
    render(<ExperienceFolder entries={experience} />);
    fireEvent.click(bringButtons()[0]);

    fireEvent.click(toggleButton());
    fireEvent.click(toggleButton());

    expect(bringButtons()[0]).toHaveAccessibleName('Bring forward');
  });
});

const LANDING_TIMEOUT = 15000;
const FIRST = { left: 20, top: 100, width: 400, height: 300 };
const SECOND = { left: 500, top: 100, width: 400, height: 300 };

function box({ left, top, width, height }: typeof FIRST): DOMRect {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top } as DOMRect;
}

function setBoxes(sizes: (typeof FIRST)[]) {
  [...documentsList().children].forEach((item, index) => {
    (item as HTMLElement).getBoundingClientRect = () => box(sizes[index]);
  });
}

function shiftOf(element: HTMLElement) {
  return Number(/translateX\((-?[\d.]+)px\)/.exec(element.style.transform)?.[1] ?? 0);
}


function scaleOf(element: HTMLElement) {
  return Number(/scale\((-?[\d.]+)\)/.exec(element.style.transform)?.[1] ?? 1);
}

function items() {
  return [...documentsList().children] as HTMLElement[];
}

async function openAndSettle(container: HTMLElement) {
  fireEvent.click(toggleButton());
  await waitFor(() => expect(coverOf(container)).toHaveAttribute('hidden'), { timeout: LANDING_TIMEOUT });
  await waitFor(() => expect(shiftOf(items()[1])).toBe(0), { timeout: LANDING_TIMEOUT });
}

describe('ExperienceFolder motion', () => {
  it('opens in order: the cover tips back, the documents leave the pile and settle, and nothing gets stuck', async () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);
    setBoxes([FIRST, SECOND]);

    fireEvent.click(toggleButton());

    expect(toggleButton()).toHaveAttribute('aria-expanded', 'true');
    expect(coverOf(container)).not.toHaveAttribute('hidden');
    await waitFor(() => expect(shiftOf(items()[1])).toBeLessThan(-100));
    await waitFor(() => expect(coverOf(container)).toHaveAttribute('hidden'), { timeout: LANDING_TIMEOUT });
    await waitFor(() => expect(shiftOf(items()[1])).toBe(0), { timeout: LANDING_TIMEOUT });
    expect(documentsList()).not.toHaveAttribute('inert');
  });

  it('ignores presses while it moves, and the label and aria-expanded stay true', async () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);
    setBoxes([FIRST, SECOND]);

    fireEvent.click(toggleButton());
    fireEvent.click(toggleButton());
    fireEvent.click(bringButtons()[0]);

    expect(toggleButton()).toHaveAttribute('aria-expanded', 'true');
    expect(toggleButton()).toHaveTextContent('Close the folder');
    expect(bringButtons()[0]).toHaveAccessibleName('Bring forward');
    await waitFor(() => expect(coverOf(container)).toHaveAttribute('hidden'), { timeout: LANDING_TIMEOUT });
    expect(toggleButton()).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes in order: the documents go back to the pile, the cover comes down, and it accepts a press again', async () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);
    setBoxes([FIRST, SECOND]);
    await openAndSettle(container);

    fireEvent.click(toggleButton());

    expect(toggleButton()).toHaveAttribute('aria-expanded', 'false');
    expect(toggleButton()).toHaveTextContent('Open the folder');
    expect(documentsList()).toHaveAttribute('inert');
    expect(coverOf(container)).not.toHaveAttribute('hidden');
    await waitFor(() => expect(shiftOf(items()[1])).toBeLessThan(-100), { timeout: LANDING_TIMEOUT });
    await waitFor(
      () => {
        fireEvent.click(toggleButton());
        expect(toggleButton()).toHaveAttribute('aria-expanded', 'true');
      },
      { timeout: LANDING_TIMEOUT },
    );
  });

  it('puts a forward document down at once when the folder starts to close', async () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);
    setBoxes([FIRST, SECOND]);
    await openAndSettle(container);
    fireEvent.click(bringButtons()[1]);
    await waitFor(() => expect(scaleOf(items()[1])).toBeGreaterThan(1.02));

    fireEvent.click(toggleButton());

    expect(bringButtons()[1]).toHaveAccessibleName('Bring forward');
  });

  it('jumps to the end state when motion becomes reduced mid-opening', async () => {
    const motion = stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);
    setBoxes([FIRST, SECOND]);
    fireEvent.click(toggleButton());
    await waitFor(() => expect(shiftOf(items()[1])).toBeLessThan(-100));

    motion.setReduced(true);

    expect(coverOf(container)).toHaveAttribute('hidden');
    await waitFor(() => expect(shiftOf(items()[1])).toBe(0));
    fireEvent.click(toggleButton());
    expect(toggleButton()).toHaveAttribute('aria-expanded', 'false');
    expect(coverOf(container)).not.toHaveAttribute('hidden');
  });

  it('opens and closes at once when the browser reports no size for the documents', () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);

    fireEvent.click(toggleButton());
    expect(coverOf(container)).toHaveAttribute('hidden');

    fireEvent.click(toggleButton());
    expect(toggleButton()).toHaveAttribute('aria-expanded', 'false');
    expect(coverOf(container)).not.toHaveAttribute('hidden');
  });

  it('lifts the forward document and steps the other back when motion is allowed', async () => {
    stubMotion(false);
    const { container } = render(<ExperienceFolder entries={experience} />);
    setBoxes([FIRST, SECOND]);
    await openAndSettle(container);

    fireEvent.click(bringButtons()[0]);

    await waitFor(() => expect(scaleOf(items()[0])).toBeGreaterThan(1.02), { timeout: LANDING_TIMEOUT });
    await waitFor(() => expect(scaleOf(items()[1])).toBeLessThan(1), { timeout: LANDING_TIMEOUT });
  });

  it('shows the forward document lifted at once, with no spring, under reduced motion', async () => {
    stubMotion(true);
    render(<ExperienceFolder entries={experience} />);

    fireEvent.click(bringButtons()[0]);

    await waitFor(() => expect(scaleOf(items()[0])).toBeCloseTo(1.03, 2));
    expect(scaleOf(items()[1])).toBe(1);
  });
});
