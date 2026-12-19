'use client';

import Image from 'next/image';
import { site } from '@/config/site';
import { theme } from '@/config/theme';
import { useI18n } from '@/context/i18n-context';

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-auto px-6 pb-8 pt-4">
      <div
        className="mx-auto flex max-w-[1360px] flex-col gap-5 rounded-[30px] p-6 sm:flex-row sm:items-center sm:justify-between md:rounded-[38px] md:px-8 md:py-7"
        style={{ background: theme.ink, color: '#fff' }}
      >
        <div className="flex items-center gap-3">
          <Image
            src="/settlenova-icon.svg"
            alt="Settlenova icon"
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-[11px]"
          />
          <div>
            <p className="font-display text-[15px] font-semibold tracking-[-0.02em]">
              {site.name}
            </p>
            <p
              className="font-sans text-[12.5px]"
              style={{ color: 'rgba(255,255,255,0.68)' }}
            >
              {t.footer.tagline}
            </p>
          </div>
        </div>
        <p
          className="max-w-xl font-sans text-[12.5px] leading-[1.55]"
          style={{ color: 'rgba(255,255,255,0.66)' }}
        >
          {t.footer.disclaimer}
        </p>
      </div>
    </footer>
  );
}
