'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Brief' },
  { href: '/watchlist', label: 'Watchlist' },
];

export function SiteNav() {
  const pathname = usePathname();
  return (
    <header className="site-header">
      <p className="site-name">Mini Morning Brief</p>
      <nav aria-label="Main">
        {LINKS.map(({ href, label }) => (
          <Link key={href} href={href} aria-current={pathname === href ? 'page' : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
