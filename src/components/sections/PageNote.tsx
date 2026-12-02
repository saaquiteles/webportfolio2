import { Tape } from './Tape';

interface PageNoteProps {
  children: React.ReactNode;
  className?: string;
}

export function PageNote({ children, className = '' }: PageNoteProps) {
  return (
    <div
      data-page-note="true"
      className={`relative w-fit max-w-full -rotate-2 border-4 border-ink bg-surface px-6 py-3 ${className}`}
    >
      <Tape widthClass="w-16" />
      <h1 className="m-0 text-3xl md:text-4xl">{children}</h1>
    </div>
  );
}
