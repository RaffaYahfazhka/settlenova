'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { site } from '@/config/site';
import { theme } from '@/config/theme';
import { useI18n } from '@/context/i18n-context';

export function Topbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();

  const navItems = [
    { href: '/dashboard', label: t.nav.dashboard },
    { href: '/settlements', label: t.nav.settlements },
    { href: '/exceptions', label: t.nav.exceptions },
    { href: '/audit', label: t.nav.audit },
  ];

  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: 'rgba(236, 238, 234, 0.88)',
        borderColor: 'rgba(23, 23, 21, 0.08)',
      }}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-6 py-3.5">
        <Link
          href="/"
          className="flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <Image
            src="/settlenova-mark.svg"
            alt="Settlenova logo"
            width={72}
            height={32}
            priority
            className="h-8 w-auto"
          />
          <span className="leading-tight">
            <span className="block font-display text-[15px] font-semibold tracking-[-0.02em] text-ink">
              {site.name}
            </span>
            <span
              className="block font-sans text-[11px] font-medium"
              style={{ color: theme.muted }}
            >
              {t.brandSub}
            </span>
          </span>
        </Link>

        <nav
          aria-label="Utama"
          className="hidden items-center gap-1 rounded-[14px] p-1 md:flex"
          style={{ background: theme.card }}
        >
          {navItems.map((n) => {
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className="relative cursor-pointer rounded-[10px] px-4 py-1.5 font-sans text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ink"
                style={{
                  color: active ? '#fff' : theme.soft,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="topbar-active-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                    className="absolute inset-0 rounded-[10px]"
                    style={{ background: theme.ink }}
                  />
                )}
                <span className="relative z-10">{n.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-0.5 rounded-[12px] p-0.5"
            style={{ background: theme.card }}
            role="group"
            aria-label="Bahasa"
          >
            {(['id', 'en'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLocale(lang)}
                className="cursor-pointer rounded-[9px] px-2.5 py-1 font-sans text-[11.5px] font-semibold uppercase transition-colors"
                style={{
                  background: locale === lang ? theme.ink : 'transparent',
                  color: locale === lang ? '#fff' : theme.soft,
                }}
              >
                {lang}
              </button>
            ))}
          </div>

          <span
            className="hidden items-center gap-2 rounded-full px-3.5 py-1.5 font-sans text-[12px] font-medium sm:inline-flex"
            style={{ background: theme.card, color: theme.soft }}
          >
            <span
              aria-hidden
              className="block h-[7px] w-[7px] rounded-full"
              style={{ background: theme.acid }}
            />
            {t.simBadge}
          </span>
        </div>
      </div>

      <nav
        aria-label="Mobile"
        className="flex gap-1.5 overflow-x-auto px-6 pb-3 md:hidden"
      >
        {navItems.map((n) => {
          const active = pathname === n.href;
          return (
            <Link
              key={n.href}
              href={n.href}
              className="min-h-10 shrink-0 rounded-[10px] px-3.5 py-2 font-sans text-[13px] font-medium transition-colors"
              style={{
                background: active ? theme.ink : theme.card,
                color: active ? '#fff' : theme.soft,
              }}
            >
              {n.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
