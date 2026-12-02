import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { ARRIVAL_KEY } from '@/components/animations/arrival';

const captured = vi.hoisted(() => ({ props: undefined as Record<string, unknown> | undefined }));

vi.mock('next/link', () => ({
  default: ({ transitionTypes, children, ...rest }: Record<string, unknown> & { children: React.ReactNode }) => {
    captured.props = { transitionTypes, ...rest };
    return <a {...(rest as object)}>{children}</a>;
  },
}));

import { RunAbout } from './RunAbout';

describe('RunAbout transition contract', () => {
  afterEach(() => {
    sessionStorage.clear();
    vi.restoreAllMocks();
  });

  it('tags its navigation with the run-about type and keeps its href', () => {
    render(<RunAbout />);

    expect(captured.props?.transitionTypes).toEqual(['run-about']);
    expect(screen.getByRole('link', { name: /developer\.about\(\)/ })).toHaveAttribute('href', '/about/');
  });

  it('sets the arrival flag on click and does not stop the navigation', () => {
    render(<RunAbout />);
    const link = screen.getByRole('link', { name: /developer\.about\(\)/ });

    const notCancelled = fireEvent.click(link);

    expect(sessionStorage.getItem(ARRIVAL_KEY)).not.toBeNull();
    expect(notCancelled).toBe(true);
  });

  it('still navigates when sessionStorage throws', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    render(<RunAbout />);
    const link = screen.getByRole('link', { name: /developer\.about\(\)/ });

    expect(fireEvent.click(link)).toBe(true);
    expect(link).toHaveAttribute('href', '/about/');
  });

  it('does not set the flag on a click that was not a plain left click', () => {
    render(<RunAbout />);

    fireEvent.click(screen.getByRole('link', { name: /developer\.about\(\)/ }), { ctrlKey: true });

    expect(sessionStorage.getItem(ARRIVAL_KEY)).toBeNull();
  });
});
