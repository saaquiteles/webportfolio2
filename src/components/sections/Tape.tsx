interface TapeProps {
  widthClass?: string;
}

export function Tape({ widthClass = 'w-24' }: TapeProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -top-3 left-1/2 h-6 ${widthClass} -translate-x-1/2 -rotate-2 bg-blueprint/30`}
    />
  );
}
