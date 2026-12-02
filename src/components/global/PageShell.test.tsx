import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { PageShell } from './PageShell';

describe('PageShell', () => {
  it('uses the page width by default and the wider cap only when asked', () => {
    const { rerender } = render(<PageShell>x</PageShell>);
    expect(screen.getByRole('main')).toHaveClass('max-w-page');
    expect(screen.getByRole('main')).not.toHaveClass('max-w-wide');

    rerender(<PageShell wide>x</PageShell>);
    expect(screen.getByRole('main')).toHaveClass('max-w-wide');
    expect(screen.getByRole('main')).not.toHaveClass('max-w-page');
  });

  it('renders one main landmark with the skip-link id around its children', () => {
    render(
      <PageShell>
        <h1>Hello</h1>
      </PageShell>,
    );

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
    expect(within(main).getByRole('heading', { name: 'Hello' })).toBeInTheDocument();
  });
});
