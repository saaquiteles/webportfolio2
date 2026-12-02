'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Tape } from '@/components/sections/Tape';

interface NavLinkProps {
  href: string;
  tilt: string;
  children: React.ReactNode;
}

function withoutTrailingSlash(path: string) {
  return path.length > 1 ? path.replace(/\/$/, '') : path;
}

export function NavLink({ href, tilt, children }: NavLinkProps) {
  const pathname = usePathname();
  const isCurrent = pathname !== null && withoutTrailingSlash(pathname) === withoutTrailingSlash(href);

  return (
    <Link
      href={href}
      aria-current={isCurrent ? 'page' : undefined}
      className={`relative inline-flex min-h-11 items-center border-4 border-rule bg-surface px-4 font-medium text-ink no-underline aria-[current=page]:border-ink aria-[current=page]:font-bold ${isCurrent ? '' : tilt}`}
    >
      <Tape widthClass="w-12" />
      {children}
    </Link>
  );
}
