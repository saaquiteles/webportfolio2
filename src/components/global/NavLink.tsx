'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tape } from '@/components/sections/Tape';

interface NavLinkProps {
  href: string;
  tilt: string;
  handsOffToPage?: boolean;
  children: React.ReactNode;
}

const NOTE_BOX = 'inline-flex min-h-11 items-center border-4 px-4 font-medium';

function withoutTrailingSlash(path: string) {
  return path.length > 1 ? path.replace(/\/$/, '') : path;
}

export function NavLink({ href, tilt, handsOffToPage = false, children }: NavLinkProps) {
  const pathname = usePathname();
  const isCurrent = pathname !== null && withoutTrailingSlash(pathname) === withoutTrailingSlash(href);

  if (isCurrent && handsOffToPage) {
    return (
      <span aria-hidden="true" className={`${NOTE_BOX} border-transparent invisible`}>
        {children}
      </span>
    );
  }

  return (
    <Link
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
      className={`relative ${NOTE_BOX} border-rule bg-surface text-ink no-underline aria-[current=page]:border-ink aria-[current=page]:font-bold ${isCurrent ? '' : tilt}`}
    >
      <Tape widthClass="w-12" />
      {children}
    </Link>
  );
}
