import type { Metadata } from 'next';
import { display, sans, serif, mono } from '@/config/fonts';
import { site } from '@/config/site';
import { Topbar } from '@/components/layout/topbar';
import { Footer } from '@/components/layout/footer';
import { I18nProvider } from '@/context/i18n-context';
import './globals.css';

export const metadata: Metadata = {
  title: 'Settlenova — Autonomous settlement ops for Stellar anchors',
  description: site.description,
  icons: { icon: '/settlenova-icon.svg' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      className={`${display.variable} ${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-canvas text-ink font-sans antialiased">
        <I18nProvider>
          <Topbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </I18nProvider>
      </body>
    </html>
  );
}
