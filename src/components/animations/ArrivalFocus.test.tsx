import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ArrivalFocus } from './ArrivalFocus';
import { ARRIVAL_KEY, markArrival } from './arrival';

function page() {
  return render(
    <main>
      <ArrivalFocus />
      <h1>About</h1>
      <a href="/contact/">Contact</a>
    </main>,
  );
}

describe('ArrivalFocus', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('moves focus to the heading after arriving through the run-about link, and clears the flag', () => {
    markArrival();
    page();

    const heading = screen.getByRole('heading', { level: 1, name: 'About' });
    expect(heading).toHaveFocus();
    expect(heading).toHaveAttribute('tabindex', '-1');
    expect(sessionStorage.getItem(ARRIVAL_KEY)).toBeNull();
  });

  it('does not move focus on a direct visit or any other navigation', () => {
    page();

    expect(document.body).toHaveFocus();
    expect(screen.getByRole('heading', { level: 1 })).not.toHaveAttribute('tabindex');
  });

  it('moves focus only once: a later render without the link does not steal it', () => {
    markArrival();
    const first = page();
    first.unmount();
    page();

    expect(document.body).toHaveFocus();
  });

  it('ignores and clears a flag older than 5 seconds, so a cancelled navigation steals nothing', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
      markArrival();
      vi.setSystemTime(new Date('2026-01-01T00:00:06Z'));
      page();

      expect(document.body).toHaveFocus();
      expect(sessionStorage.getItem(ARRIVAL_KEY)).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('focuses the heading for a fresh flag', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));
      markArrival();
      vi.setSystemTime(new Date('2026-01-01T00:00:04Z'));
      page();

      expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignores a flag dated in the future', () => {
    sessionStorage.setItem(ARRIVAL_KEY, String(Date.now() + 60_000));
    page();

    expect(document.body).toHaveFocus();
  });

  it('ignores and clears a flag that is not a time', () => {
    sessionStorage.setItem(ARRIVAL_KEY, 'garbage');
    page();

    expect(document.body).toHaveFocus();
    expect(sessionStorage.getItem(ARRIVAL_KEY)).toBeNull();
  });

  it('renders nothing of its own', () => {
    const { container } = render(<ArrivalFocus />);

    expect(container).toBeEmptyDOMElement();
  });

  it('survives a sessionStorage that throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(() => page()).not.toThrow();
    expect(document.body).toHaveFocus();
  });
});
