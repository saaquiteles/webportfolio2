import { Tape } from './Tape';

export function AboutEcho() {
  return (
    <div data-echo aria-hidden="true" className="relative w-fit max-w-full -rotate-1 border-2 border-rule bg-surface p-4">
      <Tape />
      <p className="m-0 font-mono text-sm break-words">
        <span className="text-muted">&gt; </span>
        <span className="text-ink">developer</span>
        <span className="text-muted">.</span>
        <span className="text-blueprint">about</span>
        <span className="text-muted">()</span>
      </p>
    </div>
  );
}
