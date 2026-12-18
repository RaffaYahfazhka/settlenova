import type { Metadata } from 'next';
import { sans, mono } from '@/config/fonts';
import { site } from '@/config/site';
import { Topbar } from '@/components/layout/topbar';
import { Footer } from '@/components/layout/footer';
import './globals.css';

export const metadata: Metadata = {
  title: 'Settlenova — Autonomous settlement ops for Stellar anchors',
  description: site.description,
  icons: { icon: '/settlenova-icon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <Topbar />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
