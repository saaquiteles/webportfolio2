import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { SkillsSection } from './SkillsSection';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('SkillsSection', () => {
  it('shows a Skills heading above the skill groups', () => {
    render(<SkillsSection groups={[{ name: 'Back end', skills: [{ name: 'Java' }] }]} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Skills' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Back end' })).toBeInTheDocument();
    expect(screen.getByText('Java')).toBeInTheDocument();
  });

  it('renders nothing, not even the heading, when there are no skills', () => {
    const none = render(<SkillsSection groups={[]} />);
    expect(none.container).toBeEmptyDOMElement();
    none.unmount();

    const empty = render(<SkillsSection groups={[{ name: 'Back end', skills: [] }]} />);
    expect(empty.container).toBeEmptyDOMElement();
  });
});
