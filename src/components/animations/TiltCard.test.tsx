import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { TiltCard } from './TiltCard';
import { useReducedMotion } from './useReducedMotion';

vi.mock('./useReducedMotion', () => ({ useReducedMotion: vi.fn() }));

function mockMedia({ reduced, finePointer }: { reduced: boolean; finePointer: boolean }) {
  vi.mocked(useReducedMotion).mockReturnValue(reduced);
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: finePointer,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

function renderCard() {
  const view = render(
    <TiltCard>
      <button type="button">Case study</button>
    </TiltCard>,
  );
  const wrapper = view.container.firstElementChild as HTMLElement;
  wrapper.getBoundingClientRect = () =>
    ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0 }) as DOMRect;
  return wrapper;
}

function shadowOpacity(wrapper: HTMLElement) {
  const layer = wrapper.querySelector('[aria-hidden="true"]') as HTMLElement;
  return Number(layer.style.opacity);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('TiltCard', () => {
  it('renders the children with no transform when motion is reduced', () => {
    mockMedia({ reduced: true, finePointer: true });
    const wrapper = renderCard();

    expect(screen.getByRole('button', { name: 'Case study' })).toBeInTheDocument();
    fireEvent.pointerMove(wrapper, { clientX: 190, clientY: 5 });
    expect(wrapper.style.transform).toBe('');
  });

  it('renders the children with no transform when there is no fine pointer', () => {
    mockMedia({ reduced: false, finePointer: false });
    const wrapper = renderCard();

    fireEvent.pointerMove(wrapper, { clientX: 190, clientY: 5 });
    fireEvent.focus(screen.getByRole('button', { name: 'Case study' }));
    expect(wrapper.style.transform).toBe('');
  });

  it('tilts toward the pointer when motion is allowed', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const wrapper = renderCard();

    fireEvent.pointerMove(wrapper, { clientX: 190, clientY: 5 });

    await waitFor(() => expect(wrapper.style.transform).toMatch(/rotateY\((?!0deg)/));
  });

  it('never tilts past the bound', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const wrapper = renderCard();

    fireEvent.pointerMove(wrapper, { clientX: 100000, clientY: -100000 });

    await waitFor(() => expect(wrapper.style.transform).toMatch(/rotateY\((?!0deg)/));
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const angles = [...wrapper.style.transform.matchAll(/rotate[XY]\((-?[\d.]+)deg\)/g)].map((m) =>
      Math.abs(Number(m[1])),
    );
    expect(angles.length).toBeGreaterThan(0);
    for (const angle of angles) expect(angle).toBeLessThanOrEqual(10.5);
  });

  it('settles flat when the pointer leaves', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const wrapper = renderCard();

    fireEvent.pointerMove(wrapper, { clientX: 190, clientY: 5 });
    await waitFor(() => expect(wrapper.style.transform).toMatch(/rotateY\((?!0deg)/));
    fireEvent.pointerLeave(wrapper);

    await waitFor(() => expect(wrapper.style.transform).not.toMatch(/rotateY\((?!0deg)/));
    expect(wrapper.style.transform).not.toMatch(/rotateX\((?!0deg)/);
  });

  it('lifts on keyboard focus and settles on blur', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const wrapper = renderCard();
    const link = screen.getByRole('button', { name: 'Case study' });

    fireEvent.focus(link);
    await waitFor(() => expect(wrapper.style.transform).toMatch(/scale\((?!1\))/));

    await waitFor(() => expect(shadowOpacity(wrapper)).toBe(1));

    fireEvent.blur(link);
    await waitFor(() => expect(wrapper.style.transform).not.toMatch(/scale\((?!1\))/));
  });

  it('drops the lifted shadow when reduced motion is switched on while the card is lifted', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const card = () => (
      <TiltCard>
        <button type="button">Case study</button>
      </TiltCard>
    );
    const view = render(card());
    const wrapper = view.container.firstElementChild as HTMLElement;

    fireEvent.focus(screen.getByRole('button', { name: 'Case study' }));
    await waitFor(() => expect(shadowOpacity(wrapper)).toBe(1));
    vi.mocked(useReducedMotion).mockReturnValue(true);
    view.rerender(card());

    expect(shadowOpacity(wrapper)).toBe(0);
  });

  it('raises the shadow gradually with the lift instead of switching it on', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const wrapper = renderCard();
    const link = screen.getByRole('button', { name: 'Case study' });
    expect(shadowOpacity(wrapper)).toBe(0);

    const rising: number[] = [];
    const sample = setInterval(() => rising.push(shadowOpacity(wrapper)), 5);
    fireEvent.focus(link);
    await waitFor(() => expect(shadowOpacity(wrapper)).toBe(1));
    clearInterval(sample);
    expect(rising.some((value) => value > 0 && value < 1)).toBe(true);

    const falling: number[] = [];
    const settle = setInterval(() => falling.push(shadowOpacity(wrapper)), 5);
    fireEvent.blur(link);
    await waitFor(() => expect(shadowOpacity(wrapper)).toBe(0));
    clearInterval(settle);
    expect(falling.some((value) => value > 0 && value < 1)).toBe(true);
  });

  it('shows no shadow when motion is reduced or there is no fine pointer', async () => {
    for (const media of [{ reduced: true, finePointer: true }, { reduced: false, finePointer: false }]) {
      mockMedia(media);
      const wrapper = renderCard();
      fireEvent.pointerMove(wrapper, { clientX: 190, clientY: 5 });
      fireEvent.focus(screen.getByRole('button', { name: 'Case study' }));
      await new Promise((resolve) => setTimeout(resolve, 300));
      expect(shadowOpacity(wrapper)).toBe(0);
      cleanup();
    }
  });

  it('stays lifted when focus moves to another element inside the card', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const view = render(
      <TiltCard>
        <button type="button">First</button>
        <button type="button">Second</button>
      </TiltCard>,
    );
    const wrapper = view.container.firstElementChild as HTMLElement;
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });

    fireEvent.focus(first);
    await waitFor(() => expect(wrapper.style.transform).toMatch(/scale\((?!1\))/));
    fireEvent.blur(first, { relatedTarget: second });

    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(wrapper.style.transform).toMatch(/scale\((?!1\))/);
  });

  it('ignores the pointer over a box with no size', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const wrapper = renderCard();
    wrapper.getBoundingClientRect = () => ({ left: 0, top: 0, width: 0, height: 0 }) as DOMRect;

    fireEvent.pointerMove(wrapper, { clientX: 50, clientY: 50 });

    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(wrapper.style.transform).not.toMatch(/rotateY\((?!0deg)/);
  });

  it('tilts no more than maxTilt degrees at the edge when it is given', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const view = render(
      <TiltCard maxTilt={4}>
        <button type="button">Case study</button>
      </TiltCard>,
    );
    const wrapper = view.container.firstElementChild as HTMLElement;
    wrapper.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 200, height: 100, right: 200, bottom: 100, x: 0, y: 0 }) as DOMRect;

    fireEvent.pointerMove(wrapper, { clientX: 100000, clientY: -100000 });
    const angles = () =>
      [...wrapper.style.transform.matchAll(/rotate[XY]\((-?[\d.]+)deg\)/g)].map((m) => Math.abs(Number(m[1])));
    await waitFor(() => expect(Math.max(0, ...angles())).toBeGreaterThan(3.9), { timeout: 4000 });
    for (const angle of angles()) expect(angle).toBeLessThanOrEqual(4.2);
  });

  it('adds its className to the wrapper and keeps the base classes', () => {
    mockMedia({ reduced: false, finePointer: true });
    const view = render(
      <TiltCard className="mx-auto w-fit">
        <button type="button">Case study</button>
      </TiltCard>,
    );

    expect(view.container.firstElementChild).toHaveClass('relative', 'h-full', 'mx-auto', 'w-fit');
  });

  it('works with no neighbour field around it', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const wrapper = renderCard();
    const link = screen.getByRole('button', { name: 'Case study' });

    fireEvent.focus(link);
    await waitFor(() => expect(wrapper.style.transform).toMatch(/scale\((?!1\))/));
    fireEvent.blur(link);
    await waitFor(() => expect(wrapper.style.transform).not.toMatch(/scale\((?!1\))/));
  });

  it('keeps the same DOM nodes when the page hydrates on a fine pointer, so the card stays in place', async () => {
    mockMedia({ reduced: false, finePointer: true });
    const card = (
      <TiltCard>
        <button type="button">Case study</button>
      </TiltCard>
    );
    const container = document.createElement('div');
    container.innerHTML = renderToString(card);
    document.body.appendChild(container);
    const button = screen.getByRole('button', { name: 'Case study' });

    let root!: ReturnType<typeof hydrateRoot>;
    try {
      await act(async () => {
        root = hydrateRoot(container, card);
      });
      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
      });

      expect(screen.getByRole('button', { name: 'Case study' })).toBe(button);
      expect(document.body.contains(button)).toBe(true);
    } finally {
      act(() => root?.unmount());
      container.remove();
    }
  });
});
