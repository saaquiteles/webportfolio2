import { NavLink } from './NavLink';

const NAV_LINKS = [
  { href: '/', label: 'Home', tilt: '-rotate-2' },
  { href: '/about/', label: 'About', tilt: 'rotate-1', handsOffToPage: true },
  { href: '/contact/', label: 'Contact', tilt: '-rotate-1' },
];

export function SiteHeader() {
  return (
    <header>
      <nav aria-label="Main" className="mx-auto max-w-page px-4 pt-6 pb-2 sm:px-10">
        <ul className="flex items-center justify-center gap-4 sm:gap-8">
          {NAV_LINKS.map(({ href, label, tilt, handsOffToPage }) => (
            <li key={href}>
              <NavLink href={href} tilt={tilt} handsOffToPage={handsOffToPage}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
