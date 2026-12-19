'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { ease, theme } from '@/config/theme';

export function CardHead({
  kicker,
  title,
  sub,
  right,
  dark = false,
}: {
  kicker: string;
  title: string;
  sub?: string;
  right?: ReactNode;
  dark?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <div
          className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: dark ? 'rgba(255,255,255,.68)' : theme.muted }}
        >
          {kicker}
        </div>
        <div className="mt-1.5 font-display text-[19px] font-semibold tracking-[-0.02em]">
          {title}
        </div>
        {sub && (
          <p
            className="mt-2 max-w-[36ch] font-sans text-[13px] leading-[1.5]"
            style={{ color: dark ? 'rgba(255,255,255,.74)' : theme.soft }}
          >
            {sub}
          </p>
        )}
      </div>
      {right}
    </div>
  );
}

export function RoundIcon({
  dark = false,
  href,
  label,
}: {
  dark?: boolean;
  href?: string;
  label?: string;
}) {
  const inner = (
    <span
      aria-hidden={!href}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors"
      style={{
        background: dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.72)',
      }}
    >
      <ArrowUpRight size={16} strokeWidth={1.5} color={dark ? '#fff' : theme.soft} />
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        aria-label={label ?? 'Buka detail'}
        className="shrink-0 rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
      >
        {inner}
      </Link>
    );
  }
  return inner;
}

export function StatusPill({
  text,
  dot = false,
  dotColor = theme.acid,
}: {
  text: string;
  dot?: boolean;
  dotColor?: string;
}) {
  return (
    <span
      className="inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 font-sans text-[12px] font-medium"
      style={{ background: 'rgba(255,255,255,0.34)', color: '#fff' }}
    >
      {dot && (
        <span
          className="block h-[7px] w-[7px] rounded-full"
          style={{ background: dotColor }}
        />
      )}
      {text}
    </span>
  );
}

/**
 * A single reading plotted on its expected tolerance band.
 * Bright lime bar = normal/target band, dot = actual measured reading.
 */
export function RangeBar({
  name,
  value,
  unit,
  at,
  from,
  to,
  note,
  shown = true,
  reduce = false,
  delay = 0,
}: {
  name: string;
  value: string;
  unit: string;
  at: number;
  from: number;
  to: number;
  note: string;
  shown?: boolean;
  reduce?: boolean;
  delay?: number;
}) {
  const inside = at >= from && at <= to;
  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-sans text-[13.5px] font-medium text-ink">{name}</span>
        <span className="font-sans text-[13px]" style={{ color: theme.soft }}>
          <span className="font-display text-[16px] font-medium tracking-[-0.02em] text-ink">
            {value}
          </span>{' '}
          {unit}
        </span>
      </div>

      <div
        className="relative h-[8px] w-full rounded-full"
        style={{ background: theme.track }}
      >
        <span
          aria-hidden
          className="absolute inset-y-0 rounded-full"
          style={{
            left: `${from * 100}%`,
            width: `${(to - from) * 100}%`,
            background: inside ? 'rgba(195,221,31,.55)' : 'rgba(195,221,31,.3)',
          }}
        />
        <motion.span
          aria-hidden
          className="absolute top-1/2 block h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${at * 100}%`,
            background: inside ? theme.ink : theme.warn,
            border: `2px solid ${theme.cell}`,
          }}
          initial={reduce ? false : { scale: 0 }}
          animate={{ scale: shown ? 1 : 0 }}
          transition={{ duration: 0.5, ease, delay: reduce ? 0 : delay }}
        />
      </div>

      <span className="font-sans text-[12px]" style={{ color: theme.muted }}>
        {note}
      </span>
    </div>
  );
}
