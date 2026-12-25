import type { Metadata } from 'next';
import { Anek_Latin } from 'next/font/google';
import type { ReactNode } from 'react';
import { SiteNav } from '@/components/site-nav';
import './globals.css';

// latin-ext contains the ₹ sign.
const anek = Anek_Latin({ subsets: ['latin', 'latin-ext'], axes: ['wdth'] });

export const metadata: Metadata = {
  title: 'Mini Morning Brief',
  description: 'What changed in the stocks you follow, before the market opens.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={anek.className}>
      <body>
        <SiteNav />
        <main>{children}</main>
        <footer>Facts from end-of-day prices of fictional stocks. Not investment advice.</footer>
      </body>
    </html>
  );
}
