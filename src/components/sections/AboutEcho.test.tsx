import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { render, screen } from '@testing-library/react';
import { AboutEcho } from './AboutEcho';

function echo(container: HTMLElement) {
  return container.querySelector('[data-echo]') as HTMLElement;
}

describe('AboutEcho', () => {
  it('shows exactly the command line as text', () => {
    const { container } = render(<AboutEcho />);

    expect(echo(container)).toHaveTextContent(/^> developer\.about\(\)$/);
    expect(echo(container).textContent).toBe('> developer.about()');
  });

  it('is hidden from assistive technology, because it only echoes the command on Home', () => {
    const { container } = render(<AboutEcho />);

    expect(echo(container)).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByText(/developer/)).toBeInTheDocument();
  });

  it('adds no heading', () => {
    const { container } = render(<AboutEcho />);

    expect(echo(container).querySelector('h1, h2, h3, h4, h5, h6')).toBeNull();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('puts the text in the server HTML', () => {
    const html = renderToString(<AboutEcho />);

    expect(html).toContain('data-echo');
    expect(html.replace(/<[^>]*>/g, '')).toContain('&gt; developer.about()');
  });
});
