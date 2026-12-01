import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { ResumePocket } from './ResumePocket';
import { education, experience, highlights, skills } from '@/data/experience';
import { profile } from '@/data/profile';

const CONTENT = { name: profile.name, headline: profile.headline, experience, education, highlights, skills };
const SHEET = { left: 40, top: 500, width: 244, height: 256 };
const PANEL = { left: 200, top: 100, width: 600, height: 400 };
const LANDING_TIMEOUT = 15000;

vi.setConfig({ testTimeout: 30000 });

function box({ left, top, width, height }: typeof SHEET): DOMRect {
  return { left, top, width, height, right: left + width, bottom: top + height, x: left, y: top } as DOMRect;
}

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

function setBoxes(sheet: typeof SHEET, panel: typeof PANEL) {
  HTMLDialogElement.prototype.getBoundingClientRect = () => box(panel);
  HTMLDivElement.prototype.getBoundingClientRect = () => box(sheet);
}

function pullButton() {
  return screen.getByRole('button', { name: 'Pull out the résumé' });
}

function pullOut() {
  pullButton().focus();
  fireEvent.click(pullButton());
}

function putBack() {
  fireEvent.click(screen.getByRole('button', { name: 'Put back' }));
}

// The pocket sheet is the first decorative element in the section.
function pocketSheet() {
  return document.querySelector('[aria-hidden="true"]') as HTMLElement;
}

function flightSheetOf(dialog: HTMLElement) {
  return dialog.querySelector(':scope > [aria-hidden="true"]') as HTMLElement | null;
}

function slideOf(element: HTMLElement) {
  return Number(/translateY\((-?[\d.]+)px\)/.exec(element.style.transform)?.[1] ?? 0);
}

function translateOf(element: HTMLElement) {
  const match = /translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec(element.style.transform);
  return { x: Number(match?.[1] ?? 0), y: Number(match?.[2] ?? 0) };
}

function visibleOpacity(element: HTMLElement, dialog: HTMLElement) {
  let opacity = 1;
  for (let node: HTMLElement | null = element; node && node !== dialog; node = node.parentElement) {
    if (node.style.opacity !== '') opacity *= Number(node.style.opacity);
  }
  return opacity;
}

async function pullOutAndLand() {
  pullOut();
  const dialog = await screen.findByRole('dialog', { name: 'Résumé' });
  await waitFor(() => expect(flightSheetOf(dialog)).not.toBeNull(), { timeout: LANDING_TIMEOUT });
  await waitFor(() => expect(flightSheetOf(dialog)).toBeNull(), { timeout: LANDING_TIMEOUT });
  return dialog;
}

let closes: { sheetVisibility: string; flightSheet: string | null }[] = [];

beforeEach(() => {
  closes = [];
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function close() {
    closes.push({
      sheetVisibility: pocketSheet().style.visibility,
      flightSheet: flightSheetOf(this)?.style.transform ?? null,
    });
    this.removeAttribute('open');
    // A browser fires the close event in a later task, not inside close().
    setTimeout(() => this.dispatchEvent(new Event('close')), 0);
  };
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  delete (HTMLDialogElement.prototype as { getBoundingClientRect?: unknown }).getBoundingClientRect;
  delete (HTMLDivElement.prototype as { getBoundingClientRect?: unknown }).getBoundingClientRect;
});

describe('ResumePocket', () => {
  it('opens a dialog named Résumé with the experience and education, and no Download link when there is no file', async () => {
    stubMotion(true);
    render(<ResumePocket content={CONTENT} />);

    pullOut();

    const dialog = await screen.findByRole('dialog', { name: 'Résumé' });
    expect(within(dialog).getByRole('heading', { level: 4, name: 'Programmer/Analyst' })).toBeInTheDocument();
    expect(within(dialog).getByRole('heading', { level: 4, name: education[0].degree })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Download/ })).not.toBeInTheDocument();
  });

  it('is hidden in the static HTML when there is no file, with the button hidden and no dialog', () => {
    const container = document.createElement('div');
    container.innerHTML = renderToString(<ResumePocket content={CONTENT} />);

    expect(container.firstElementChild).toHaveAttribute('hidden');
    expect(container.querySelector('button')).toHaveAttribute('hidden');
    expect(container.querySelector('dialog')).toBeNull();
    expect(container.querySelector('a')).toBeNull();
  });

  it('shows the section with a working Download link in the static HTML when there is a file, and keeps the button hidden', () => {
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/webportfolio2');
    const container = document.createElement('div');
    container.innerHTML = renderToString(<ResumePocket content={CONTENT} file="/resume.pdf" />);

    expect(container.firstElementChild).not.toHaveAttribute('hidden');
    const link = container.querySelector('a')!;
    expect(link).toHaveAttribute('href', '/webportfolio2/resume.pdf');
    expect(link).toHaveAttribute('download');
    expect(link).toHaveTextContent('Download résumé (PDF)');
    expect(container.querySelector('button')).toHaveAttribute('hidden');
  });

  it('keeps the same DOM nodes when the server HTML is hydrated, then shows the section and the button, with no dialog yet', async () => {
    stubMotion(false);
    const container = document.createElement('div');
    document.body.appendChild(container);
    container.innerHTML = renderToString(<ResumePocket content={CONTENT} />);
    const before = [...container.querySelectorAll('*')];

    await act(async () => {
      hydrateRoot(container, <ResumePocket content={CONTENT} />);
    });

    const after = [...container.querySelectorAll('*')];
    expect(after).toHaveLength(before.length);
    after.forEach((node, index) => expect(node).toBe(before[index]));
    expect(container.firstElementChild).not.toHaveAttribute('hidden');
    expect(container.querySelector('button')).not.toHaveAttribute('hidden');
    expect(container.querySelector('dialog')).toBeNull();
  });

  it('puts the Download link on the page and in the sheet, with the base path and the download attribute', async () => {
    stubMotion(true);
    vi.stubEnv('NEXT_PUBLIC_BASE_PATH', '/webportfolio2');
    render(<ResumePocket content={CONTENT} file="/resume.pdf" />);

    const pageLink = screen.getByRole('link', { name: 'Download résumé (PDF)' });
    expect(pageLink).toHaveAttribute('href', '/webportfolio2/resume.pdf');
    expect(pageLink).toHaveAttribute('download');

    pullOut();

    const dialog = await screen.findByRole('dialog', { name: 'Résumé' });
    const sheetLink = within(dialog).getByRole('link', { name: 'Download résumé (PDF)' });
    expect(sheetLink).toHaveAttribute('href', '/webportfolio2/resume.pdf');
    expect(sheetLink).toHaveAttribute('download');
  });

  it('moves focus to Put back on open and back to Pull out the résumé on close, and adds no history entry', async () => {
    stubMotion(true);
    const pushed = vi.spyOn(window.history, 'pushState');
    render(<ResumePocket content={CONTENT} />);

    pullOut();
    expect(screen.getByRole('button', { name: 'Put back' })).toHaveFocus();
    putBack();

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: LANDING_TIMEOUT });
    expect(pullButton()).toHaveFocus();
    expect(pushed).not.toHaveBeenCalled();
    expect(window.location.hash).toBe('');
  });

  it('opens and closes at once, with no slide and no flight, when motion is reduced', async () => {
    stubMotion(true);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);

    pullOut();

    const dialog = screen.getByRole('dialog', { name: 'Résumé' });
    expect(flightSheetOf(dialog)).toBeNull();
    expect(slideOf(pocketSheet())).toBe(0);
    expect(pocketSheet().style.visibility).toBe('');
    expect(visibleOpacity(within(dialog).getByText(profile.headline), dialog)).toBe(1);

    putBack();
    expect(closes).toHaveLength(1);
    expect(closes[0].flightSheet).toBeNull();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: LANDING_TIMEOUT });
    expect(pullButton()).toHaveFocus();
  });

  it('opens at once, with no slide, when the browser reports no size for the pocket sheet', () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes({ ...SHEET, width: 0, height: 0 }, PANEL);

    pullOut();

    const dialog = screen.getByRole('dialog', { name: 'Résumé' });
    expect(flightSheetOf(dialog)).toBeNull();
    expect(slideOf(pocketSheet())).toBe(0);
    expect(visibleOpacity(within(dialog).getByText(profile.headline), dialog)).toBe(1);
  });

  it('opens with no flight, and the details visible, when the browser reports no size for the panel', async () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, { ...PANEL, width: 0, height: 0 });

    pullOut();

    const dialog = await screen.findByRole('dialog', { name: 'Résumé' });
    expect(flightSheetOf(dialog)).toBeNull();
    expect(pocketSheet().style.visibility).toBe('');
    expect(visibleOpacity(within(dialog).getByText(profile.headline), dialog)).toBe(1);
  });

  it('slides the sheet out of the pocket first, then flies it into the dialog, with the pocket sheet hidden while it is away', async () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);

    pullOut();

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(slideOf(pocketSheet())).toBeLessThan(-40), { timeout: LANDING_TIMEOUT });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const dialog = await screen.findByRole('dialog', { name: 'Résumé' });
    expect(slideOf(pocketSheet())).toBe(-96);
    const summary = within(dialog).getByText(profile.headline);
    await waitFor(() => expect(flightSheetOf(dialog)).not.toBeNull(), { timeout: LANDING_TIMEOUT });
    expect(pocketSheet().style.visibility).toBe('hidden');
    expect(visibleOpacity(summary, dialog)).toBe(0);
    expect(flightSheetOf(dialog)!.children).toHaveLength(1);

    await waitFor(() => expect(flightSheetOf(dialog)).toBeNull(), { timeout: LANDING_TIMEOUT });
    await waitFor(() => expect(visibleOpacity(summary, dialog)).toBe(1), { timeout: LANDING_TIMEOUT });
    expect(pocketSheet().style.visibility).toBe('hidden');
  });

  it.each([
    ['Escape', (dialog: HTMLElement) => fireEvent(dialog, new Event('cancel', { cancelable: true }))],
    ['the Put back button', () => putBack()],
    ['a click on the backdrop', (dialog: HTMLElement) => fireEvent.click(dialog)],
  ])('flies the sheet back, shows it again as the dialog closes and slides it into the pocket, when closed by %s', async (_name, close) => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);
    const dialog = await pullOutAndLand();

    close(dialog);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(flightSheetOf(dialog)).not.toBeNull();
    expect(closes).toHaveLength(0);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: LANDING_TIMEOUT });
    expect(closes).toHaveLength(1);
    expect(closes[0].flightSheet).not.toBeNull();
    expect(closes[0].sheetVisibility).toBe('');
    expect(pocketSheet().style.visibility).toBe('');
    expect(pullButton()).toHaveFocus();
    expect(slideOf(pocketSheet())).toBeLessThan(0);
    await waitFor(() => expect(slideOf(pocketSheet())).toBe(0), { timeout: LANDING_TIMEOUT });
  });

  it('ignores extra presses while the sheet is flying back', async () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);
    const dialog = await pullOutAndLand();

    putBack();
    setBoxes({ ...SHEET, width: 0, height: 0 }, PANEL);
    fireEvent(dialog, new Event('cancel', { cancelable: true }));
    fireEvent.click(dialog);
    putBack();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(closes).toHaveLength(0);

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: LANDING_TIMEOUT });
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(closes).toHaveLength(1);
  });

  it('resets everything at once, with no return flight, when the browser closes the dialog by itself', async () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);
    const dialog = await pullOutAndLand();
    putBack();

    fireEvent(dialog, new Event('close'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(pocketSheet().style.visibility).toBe('');
    expect(pullButton()).toHaveFocus();
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(closes).toHaveLength(0);
  });

  it('reverses from where the sheet is when closed during the opening flight, not from its start', async () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);
    pullOut();
    const dialog = await screen.findByRole('dialog', { name: 'Résumé' });
    await waitFor(() => expect(flightSheetOf(dialog)).not.toBeNull(), { timeout: LANDING_TIMEOUT });
    const sheet = flightSheetOf(dialog)!;
    await waitFor(() => expect(translateOf(sheet).x).toBeGreaterThan(-200), { timeout: LANDING_TIMEOUT });
    const button = screen.getByRole('button', { name: 'Put back' });
    const before = translateOf(sheet);

    fireEvent.click(button);

    const after = translateOf(sheet);
    expect(Math.abs(after.x - before.x)).toBeLessThan(100);
    expect(Math.abs(after.y - before.y)).toBeLessThan(100);
    await waitFor(() => expect(translateOf(sheet).x).toBeLessThan(after.x - 10), { timeout: LANDING_TIMEOUT });
    expect(closes).toHaveLength(0);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument(), { timeout: LANDING_TIMEOUT });
    expect(pocketSheet().style.visibility).toBe('');
    expect(pullButton()).toHaveFocus();
  });

  it('never makes the sheet taller than the pocket, so no part of it hangs out below', () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);

    const heightOf = (element: Element) => Number(/(?:^|\s)h-(\d+)(?:\s|$)/.exec(element.className)![1]);
    expect(heightOf(pocketSheet())).toBeLessThanOrEqual(heightOf(pocketSheet().parentElement!));
  });

  it('opens at once, with no flight and the focus on Put back, when motion turns reduced during the slide', async () => {
    const motion = stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);
    pullOut();
    await waitFor(() => expect(slideOf(pocketSheet())).toBeLessThan(-10), { timeout: LANDING_TIMEOUT });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    motion.setReduced(true);

    const dialog = screen.getByRole('dialog', { name: 'Résumé' });
    expect(flightSheetOf(dialog)).toBeNull();
    expect(pocketSheet().style.visibility).toBe('');
    expect(screen.getByRole('button', { name: 'Put back' })).toHaveFocus();
    await waitFor(() => expect(slideOf(pocketSheet())).toBe(0), { timeout: LANDING_TIMEOUT });
  });

  it('ignores a second press while the sheet is sliding, and opens one dialog', async () => {
    stubMotion(false);
    render(<ResumePocket content={CONTENT} />);
    setBoxes(SHEET, PANEL);
    pullOut();
    await waitFor(() => expect(slideOf(pocketSheet())).toBeLessThan(-40), { timeout: LANDING_TIMEOUT });
    const mid = slideOf(pocketSheet());

    fireEvent.click(pullButton());

    expect(slideOf(pocketSheet())).toBeLessThanOrEqual(mid);
    await screen.findByRole('dialog', { name: 'Résumé' }, { timeout: LANDING_TIMEOUT });
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(slideOf(pocketSheet())).toBe(-96);
  });
});
