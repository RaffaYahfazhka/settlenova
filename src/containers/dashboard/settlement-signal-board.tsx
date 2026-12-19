'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play, Plus, Radio, Search } from 'lucide-react';
import { ease, meshes, theme } from '@/config/theme';
import { useI18n } from '@/context/i18n-context';
import { DotNumber } from '@/components/signal/dot-number';
import { SignalCard } from '@/components/signal/signal-card';
import { CardHead, RangeBar, RoundIcon, StatusPill } from '@/components/signal/primitives';
import { StatusBadge } from '@/components/ui/badge';
import { age, idr } from '@/lib/format';
import type { SettlementCase } from '@/types/settlement';

const CURVES = [
  {
    d: 'M18 166C72 83 133 82 190 134C238 178 266 182 302 136C339 89 379 55 426 68C469 80 488 103 501 107',
    o: 0.86,
    w: 1.6,
  },
  {
    d: 'M18 166C71 102 121 96 163 140C205 184 237 184 270 145C303 104 338 70 380 83C424 98 455 119 501 107',
    o: 0.62,
    w: 1.5,
  },
  {
    d: 'M18 166C66 118 109 111 145 148C180 184 214 181 245 152C277 119 306 89 346 94C389 99 430 129 501 107',
    o: 0.44,
    w: 1.4,
  },
];

const LATENCY_CURVES = [
  {
    d: 'M40 136.2C65 92.8 112 64.9 171 61.2C227 57.4 273 74.8 292 101.5C304 118.2 298 134.3 263 139.9',
    o: 0.88,
    w: 1.7,
  },
  {
    d: 'M40 136.2C75 69.8 152 41.9 244 45C334 48.1 397 81 405 115.1C409 129.4 400 137.4 378 141.1',
    o: 0.6,
    w: 1.5,
  },
  {
    d: 'M40 136.2C92 48.1 206 26.4 332 37.6C441 47.5 511 83.5 516 118.2C518 130.6 509 139.3 490 143',
    o: 0.4,
    w: 1.4,
  },
];

const ORBITS = [
  { rx: 157, ry: 42, rot: -25, o: 0.66 },
  { rx: 138, ry: 60, rot: -17, o: 0.5 },
  { rx: 116, ry: 77, rot: -7, o: 0.38 },
  { rx: 94, ry: 92, rot: 8, o: 0.28 },
  { rx: 72, ry: 104, rot: 22, o: 0.2 },
];

const WEEK_MIX = [
  { day: 'Sen', qris: 112, bank: 64, ewallet: 42 },
  { day: 'Sel', qris: 98, bank: 72, ewallet: 36 },
  { day: 'Rab', qris: 134, bank: 58, ewallet: 48 },
  { day: 'Kam', qris: 118, bank: 80, ewallet: 40 },
  { day: 'Jum', qris: 146, bank: 76, ewallet: 54 },
  { day: 'Sab', qris: 88, bank: 44, ewallet: 38 },
  { day: 'Min', qris: 94, bank: 52, ewallet: 44 },
];
const MAX_DAY = Math.max(...WEEK_MIX.map((d) => d.qris + d.bank + d.ewallet));

const VIEWS = [
  { id: 'overview', label: 'Overview' },
  { id: 'proofs', label: 'Proof & delta' },
  { id: 'ops', label: 'Ops & scope' },
] as const;

type ViewId = (typeof VIEWS)[number]['id'];

export function SettlementSignalBoard({
  cases,
  summary,
}: {
  cases: SettlementCase[];
  summary: { proofIn: number; matched: number; totalTx: number; matchedTx: number };
}) {
  const router = useRouter();
  const { t } = useI18n();
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLDivElement>(null);
  const shown = useInView(ref, { once: true, margin: '-10% 0px' });
  const [view, setView] = useState<ViewId>('overview');
  const [search, setSearch] = useState('');
  const [pulseActive, setPulseActive] = useState(true);

  const tabLabels: Record<ViewId, string> = {
    overview: t.board.tabs.overview,
    proofs: t.board.tabs.proofs,
    ops: t.board.tabs.ops,
  };

  const reviewCount = cases.filter((c) => c.status === 'review').length;
  const problemCount = cases.filter((c) => c.status === 'problem').length;
  const closeReadiness = ((summary.matchedTx / summary.totalTx) * 100).toFixed(1);
  const deltaIdr = Math.max(summary.proofIn - summary.matched, 0);
  const deltaPct = ((deltaIdr / summary.proofIn) * 100).toFixed(2);
  const matchedCases = cases.filter((c) => c.status === 'matched');
  const exceptionCases = cases
    .filter((c) => c.status === 'review' || c.status === 'problem')
    .sort((a, b) => b.ageMin - a.ageMin);

  const summaryCells = [
    {
      label: t.board.summary.matched.label,
      value: String(summary.matchedTx),
      note: t.board.summary.matched.note.replace('{total}', String(summary.totalTx)),
      state: theme.acid,
    },
    {
      label: t.board.summary.review.label,
      value: String(reviewCount).padStart(2, '0'),
      note: t.board.summary.review.note,
      state: theme.amber,
    },
    {
      label: t.board.summary.problem.label,
      value: String(problemCount).padStart(2, '0'),
      note: t.board.summary.problem.note,
      state: theme.problem,
    },
    {
      label: t.board.summary.readiness.label,
      value: closeReadiness,
      note: t.board.summary.readiness.note,
      state: theme.steady,
    },
  ];

  const draw = (delay: number) =>
    reduce
      ? { initial: false as const, animate: { pathLength: 1 } }
      : {
          initial: { pathLength: 0 },
          animate: shown ? { pathLength: 1 } : { pathLength: 0 },
          transition: { duration: 1.4, ease, delay },
        };

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = search.trim();
    router.push(q ? `/dashboard?q=${encodeURIComponent(q)}` : '/dashboard');
  }

  return (
    <section
      className="w-full min-w-0 pb-14"
      style={{ background: theme.canvas, color: theme.ink }}
    >
      {/* Centered Editorial Hero Banner (Existing Palette + Mesh + Grain) */}
      <div className="relative isolate overflow-hidden px-6 pt-14 pb-16 sm:pt-20 sm:pb-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 opacity-35"
          style={{ background: meshes.sand }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40"
          style={{
            background: `linear-gradient(to bottom, transparent, ${theme.canvas})`,
          }}
        />

        <div className="mx-auto max-w-4xl text-center">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease }}
            className="mb-6 inline-flex items-center gap-2.5 rounded-full px-2.5 py-1.5"
            style={{
              background: theme.card,
              border: `1px solid ${theme.border}`,
            }}
          >
            <span
              className="inline-flex items-center rounded-full px-2.5 py-0.5 font-sans text-[12px] font-semibold"
              style={{ background: theme.ink, color: '#fff' }}
            >
              {t.board.hero.badgeLabel}
            </span>
            <span className="pr-1.5 font-sans text-[13px] font-medium" style={{ color: theme.soft }}>
              {t.board.hero.badgeText}
            </span>
          </motion.div>

          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease, delay: 0.06 }}
            className="font-serif text-[46px] font-normal leading-[1.03] tracking-[-0.03em] text-ink sm:text-[64px] md:text-[76px]"
          >
            {t.board.hero.titleLine1}
            <br />
            <span className="italic">{t.board.hero.titleLine2}</span>
          </motion.h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease, delay: 0.12 }}
            className="mx-auto mt-6 max-w-2xl font-sans text-[15px] leading-[1.65] sm:text-[17px]"
            style={{ color: theme.soft }}
          >
            {t.board.hero.subtitle}
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease, delay: 0.18 }}
            className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4"
          >
            <Link
              href="/dashboard"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3 font-sans text-[13.5px] font-medium text-white transition-all duration-150 active:scale-[0.97]"
              style={{ background: theme.ink }}
            >
              {t.board.hero.primaryCta}
              <ArrowRight size={15} strokeWidth={1.8} />
            </Link>
            <Link
              href="/exceptions"
              className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 font-sans text-[13.5px] font-medium transition-colors active:scale-[0.97]"
              style={{
                background: theme.card,
                color: theme.ink,
                border: `1px solid ${theme.border}`,
              }}
            >
              {t.board.hero.secondaryCta}
              <Play size={13} strokeWidth={2} />
            </Link>
          </motion.div>

          {/* Ecosystem / Prior-Art Strip */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease, delay: 0.24 }}
            className="mx-auto mt-14 max-w-4xl"
          >
            <p className="font-sans text-[12.5px]" style={{ color: theme.muted }}>
              {t.board.hero.partnersTitle}
            </p>
            <div className="mt-5 grid grid-cols-2 items-center justify-items-center gap-4 sm:grid-cols-3 md:grid-cols-5">
              {['KailoPay', 'lolipay', 'AnchorCCTP', 'NaraLabs', 'Stellar SEP-24'].map((rail) => (
                <span
                  key={rail}
                  className="font-display text-[15px] font-semibold tracking-[-0.02em] opacity-75 transition-opacity hover:opacity-100"
                  style={{ color: theme.ink }}
                >
                  {rail}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div ref={ref} className="mx-auto w-full max-w-[1360px] px-6 pt-4">
        {/* Board Head */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.7, ease }}
          className="flex flex-wrap items-center justify-between gap-6"
        >
          <div className="flex items-center gap-2.5">
            <span className="font-sans text-[13px] font-semibold">
              {t.board.kicker}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/dashboard"
              aria-label="Buka dashboard rekonsiliasi"
              title="Buka dashboard rekonsiliasi"
              className="grid h-11 w-11 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ink"
              style={{ background: theme.card, color: theme.soft }}
            >
              <Plus size={17} strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              aria-label="Toggle live simulation indicator"
              aria-pressed={pulseActive}
              onClick={() => setPulseActive((v) => !v)}
              title={pulseActive ? 'Simulation pulse active' : 'Simulation pulse paused'}
              className="grid h-11 w-11 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-ink"
              style={{
                background: pulseActive ? theme.ink : theme.card,
                color: pulseActive ? theme.acid : theme.soft,
              }}
            >
              <Radio size={17} strokeWidth={1.5} />
            </button>
          </div>
        </motion.div>

        {/* Segmented view switcher + inline quick search */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          transition={{ duration: 0.6, ease, delay: reduce ? 0 : 0.1 }}
          className="mt-7 flex flex-wrap items-center justify-between gap-3"
        >
          <div
            className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-[14px] p-1"
            style={{ background: theme.card }}
            role="tablist"
            aria-label="Tampilan Settlenova"
          >
            {VIEWS.map((v) => {
              const active = v.id === view;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onKeyDown={(e) => {
                    const i = VIEWS.indexOf(v);
                    const next =
                      e.key === 'ArrowRight'
                        ? (i + 1) % VIEWS.length
                        : e.key === 'ArrowLeft'
                          ? (i - 1 + VIEWS.length) % VIEWS.length
                          : e.key === 'Home'
                            ? 0
                            : e.key === 'End'
                              ? VIEWS.length - 1
                              : -1;
                    if (next < 0) return;
                    e.preventDefault();
                    setView(VIEWS[next].id);
                    (e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus();
                  }}
                  onClick={() => setView(v.id)}
                  className="relative shrink-0 cursor-pointer rounded-[10px] px-4 py-2 font-sans text-[13px] font-medium transition-colors active:scale-[0.97]"
                  style={{
                    color: active ? '#fff' : theme.soft,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="board-view-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-[10px]"
                      style={{ background: theme.ink }}
                    />
                  )}
                  <span className="relative z-10">{tabLabels[v.id]}</span>
                </button>
              );
            })}
          </div>

          <form
            onSubmit={handleSearch}
            className="flex w-full max-w-md items-center gap-2 rounded-[14px] p-1 sm:w-auto sm:min-w-[320px]"
            style={{ background: theme.card }}
          >
            <Search size={15} strokeWidth={1.6} className="ml-3 shrink-0" style={{ color: theme.muted }} />
            <label htmlFor="signal-search" className="sr-only">
              Cari ID transaksi, metode, atau referensi
            </label>
            <input
              id="signal-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.board.searchPlaceholder}
              className="min-h-9 w-full min-w-0 bg-transparent font-sans text-[13px] text-ink outline-none placeholder:text-muted"
            />
            <button
              type="submit"
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[10px] px-3.5 py-2 font-sans text-[12.5px] font-medium text-white transition-colors active:scale-[0.97]"
              style={{ background: theme.ink }}
            >
              {t.board.searchBtn}
              <ArrowUpRight size={14} strokeWidth={1.7} />
            </button>
          </form>
        </motion.div>

        {/* Active View Surface */}
        <div key={view} className="mt-4 grid gap-3.5 md:grid-cols-12">
          {view === 'overview' && (
            <>
              {/* Strip: Anchor identity on the left, four dot-matrix KPI totals on the right. */}
              <SignalCard
                background={theme.canvas}
                delay={0.06}
                shown={shown}
                reduce={reduce}
                className="md:col-span-12 !p-0"
              >
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                  <div
                    className="flex flex-col justify-between gap-6 rounded-[24px] p-4 md:rounded-[29px]"
                    style={{ background: theme.cell }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-sans text-[12px]" style={{ color: theme.muted }}>
                          {t.board.corridor}
                        </div>
                        <div className="mt-1 font-display text-[24px] font-medium tracking-[-0.04em]">
                          IDR ↔ USDC
                        </div>
                      </div>
                      <RoundIcon href="/dashboard" label="Buka dashboard" />
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {['SEP-24', 'QRIS + Bank', 'simulation'].map((p) => (
                        <span
                          key={p}
                          className="rounded-full px-2.5 py-1.5 font-sans text-[12px]"
                          style={{ background: theme.pill, color: theme.soft }}
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  {summaryCells.map((s, i) => (
                    <motion.div
                      key={s.label}
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                      transition={{ duration: 0.6, ease, delay: reduce ? 0 : 0.16 + i * 0.06 }}
                      className="flex flex-col justify-between gap-6 rounded-[24px] p-4 md:rounded-[29px]"
                      style={{ background: theme.cell }}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-sans text-[12.5px]" style={{ color: theme.muted }}>
                          {s.label}
                        </span>
                        <span
                          aria-hidden
                          className="block h-[7px] w-[7px] rounded-full"
                          style={{ background: s.state }}
                        />
                      </div>
                      <div className="flex items-end justify-between gap-3">
                        <DotNumber
                          value={s.value}
                          size="sm"
                          shown={shown}
                          reduce={reduce}
                          delay={0.28 + i * 0.05}
                        />
                        <span className="font-sans text-[12px]" style={{ color: theme.muted }}>
                          {s.note}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </SignalCard>

              {/* Card 1: Close readiness & match ratio with 22-tick scale */}
              <SignalCard
                background={meshes.cool}
                grain
                dark
                delay={0.12}
                shown={shown}
                reduce={reduce}
                className="min-h-[270px] md:col-span-6 lg:col-span-5"
              >
                <CardHead
                  dark
                  kicker={t.board.cards.readiness.kicker}
                  title={t.board.cards.readiness.title}
                  sub={t.board.cards.readiness.sub}
                  right={<StatusPill text={t.board.cards.readiness.pill} />}
                />

                <div className="mt-5 flex items-end gap-3">
                  <DotNumber
                    value={closeReadiness}
                    size="xl"
                    color="#fff"
                    shown={shown}
                    reduce={reduce}
                    delay={0.38}
                  />
                  <span
                    className="pb-1.5 font-sans text-[15px]"
                    style={{ color: 'rgba(255,255,255,.76)' }}
                  >
                    %
                  </span>
                </div>
                <p
                  className="mt-2.5 font-sans text-[13px]"
                  style={{ color: 'rgba(255,255,255,.78)' }}
                >
                  {t.board.cards.readiness.deltaLine
                    .replace('{delta}', idr(deltaIdr))
                    .replace('{pct}', deltaPct)
                    .replace('{open}', String(reviewCount + problemCount))}
                </p>

                {/* 22-tick scale ruler: bright tick marks current readiness */}
                <div className="relative mt-auto h-[74px]">
                  <motion.span
                    aria-hidden
                    className="absolute inset-x-0 bottom-7 h-px origin-left"
                    style={{ background: 'rgba(255,255,255,.24)' }}
                    initial={reduce ? false : { scaleX: 0 }}
                    animate={{ scaleX: shown ? 1 : 0 }}
                    transition={{ duration: 1, ease, delay: reduce ? 0 : 0.4 }}
                  />
                  <div className="absolute inset-x-0 bottom-[27px] grid grid-cols-[repeat(22,1fr)]">
                    {Array.from({ length: 22 }, (_, i) => (
                      <motion.i
                        key={i}
                        aria-hidden
                        className="block w-px origin-bottom justify-self-center"
                        style={{
                          height: i === 19 ? 30 : i % 4 === 3 ? 15 : 9,
                          background: i === 19 ? '#fff' : 'rgba(255,255,255,.36)',
                        }}
                        initial={reduce ? false : { scaleY: 0 }}
                        animate={{ scaleY: shown ? 1 : 0 }}
                        transition={{ duration: 0.4, ease, delay: reduce ? 0 : 0.45 + i * 0.02 }}
                      />
                    ))}
                  </div>
                  <div
                    className="absolute inset-x-0 bottom-0 flex justify-between font-sans text-[12px]"
                    style={{ color: 'rgba(255,255,255,.66)' }}
                  >
                    <span>{t.board.cards.readiness.scaleLeft}</span>
                    <span>{t.board.cards.readiness.scaleMid}</span>
                    <span>{t.board.cards.readiness.scaleRight}</span>
                  </div>
                </div>
              </SignalCard>

              {/* Card 2: Proof confidence waveform */}
              <SignalCard
                background={meshes.sand}
                grain
                dark
                delay={0.18}
                shown={shown}
                reduce={reduce}
                className="min-h-[270px] md:col-span-6 lg:col-span-4"
              >
                <CardHead
                  dark
                  kicker={t.board.cards.confidence.kicker}
                  title={t.board.cards.confidence.title}
                  sub={t.board.cards.confidence.sub}
                  right={<RoundIcon dark href="/exceptions" label={t.nav.exceptions} />}
                />

                <div className="mt-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
                  <div className="flex items-end gap-3">
                    <DotNumber
                      value="96"
                      size="lg"
                      color="#fff"
                      shown={shown}
                      reduce={reduce}
                      delay={0.44}
                    />
                    <span
                      className="pb-1 font-sans text-[15px]"
                      style={{ color: 'rgba(255,255,255,.76)' }}
                    >
                      %
                    </span>
                  </div>
                  <span className="pb-1 font-display text-[22px] font-normal tracking-[-0.02em]">
                    {t.board.cards.confidence.verdict}
                  </span>
                </div>

                <div className="relative mt-auto h-[104px]">
                  <svg viewBox="0 0 520 200" className="h-full w-full" fill="none" aria-hidden>
                    {CURVES.map((c, i) => (
                      <motion.path
                        key={i}
                        d={c.d}
                        stroke={`rgba(255,255,255,${c.o})`}
                        strokeWidth={c.w}
                        strokeLinecap="round"
                        {...draw(0.5 + i * 0.12)}
                      />
                    ))}
                    <line x1="18" y1="166" x2="501" y2="107" stroke="rgba(255,255,255,.18)" />
                    <motion.circle
                      cx="501"
                      cy="107"
                      r="7"
                      fill={theme.acid}
                      initial={reduce ? false : { scale: 0 }}
                      animate={{ scale: shown ? 1 : 0 }}
                      transition={{ duration: 0.5, ease, delay: reduce ? 0 : 1.15 }}
                      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    />
                  </svg>
                  <span
                    className="absolute bottom-0 left-0 font-sans text-[12px]"
                    style={{ color: 'rgba(255,255,255,.72)' }}
                  >
                    {t.board.cards.confidence.footer}
                  </span>
                </div>
              </SignalCard>

              {/* Column 3: Two stacked narrow tiles */}
              <div className="grid gap-3.5 md:col-span-12 md:grid-cols-2 lg:col-span-3 lg:grid-cols-1">
                <SignalCard
                  background={theme.card}
                  delay={0.24}
                  shown={shown}
                  reduce={reduce}
                  className="min-h-[126px] !p-5 md:!p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-display text-[17px] font-medium leading-[1.2]">
                      {t.board.cards.queue.titleLine1}
                      <br />
                      {t.board.cards.queue.titleLine2}
                    </div>
                    <Link
                      href="/exceptions"
                      aria-label="Buka antrean pengecualian"
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white transition-colors"
                      style={{ color: theme.soft }}
                    >
                      <Plus size={16} strokeWidth={1.5} />
                    </Link>
                  </div>

                  {/* Three offset receipt sheets */}
                  <div className="relative mx-auto my-3 h-[42px] w-[76px]" aria-hidden>
                    {[
                      { y: -8, r: -3 },
                      { y: -2, r: 2 },
                      { y: 5, r: 0 },
                    ].map((s, i) => (
                      <span
                        key={i}
                        className="absolute left-3 block h-[46px] w-[72px] rounded-[8px] bg-white"
                        style={{
                          border: `1px solid ${theme.border}`,
                          transform: `translateY(${s.y}px) rotate(${s.r}deg)`,
                        }}
                      />
                    ))}
                  </div>

                  <div
                    className="font-sans text-[12px] leading-[1.4]"
                    style={{ color: theme.muted }}
                  >
                    {t.board.cards.queue.count.replace('{count}', String(cases.length))}
                  </div>
                </SignalCard>

                <SignalCard
                  background={meshes.rose}
                  grain
                  dark
                  delay={0.3}
                  shown={shown}
                  reduce={reduce}
                  className="min-h-[126px] !p-5 md:!p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="font-display text-[17px] font-medium leading-[1.2]">
                      {t.board.cards.sync.titleLine1}
                      <br />
                      {t.board.cards.sync.titleLine2}
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 font-sans text-[11.5px]"
                      style={{
                        background: 'rgba(255,255,255,0.18)',
                        color: 'rgba(255,255,255,.92)',
                      }}
                    >
                      <motion.span
                        aria-hidden
                        className="block h-[6px] w-[6px] rounded-full"
                        style={{ background: theme.acid }}
                        animate={
                          reduce || !pulseActive ? undefined : { opacity: [0.55, 1, 0.55] }
                        }
                        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      {t.board.cards.sync.pill}
                    </span>
                  </div>

                  {/* Concentric radar pulse */}
                  <div className="relative mx-auto my-auto h-[72px] w-[72px]" aria-hidden>
                    {!reduce &&
                      pulseActive &&
                      [0, 1.8, 3.6].map((d) => (
                        <motion.span
                          key={d}
                          className="absolute left-1/2 top-1/2 block h-[46px] w-[46px] -translate-x-1/2 -translate-y-1/2 rounded-full"
                          style={{ border: '1px solid rgba(255,255,255,.45)' }}
                          animate={{ scale: [0.72, 2.8], opacity: [0.42, 0] }}
                          transition={{
                            duration: 5.4,
                            repeat: Infinity,
                            ease: 'easeOut',
                            delay: d,
                          }}
                        />
                      ))}
                    {[62, 96].map((s, i) => (
                      <span
                        key={s}
                        className="absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full"
                        style={{
                          width: s,
                          height: s,
                          border: `1px solid rgba(255,255,255,${i === 0 ? 0.18 : 0.1})`,
                        }}
                      />
                    ))}
                    <motion.span
                      className="absolute left-1/2 top-1/2 grid h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                      style={{
                        background:
                          'radial-gradient(circle at 35% 28%, #eaff86 0%, #c3dd1f 55%, #a8c112 100%)',
                      }}
                      animate={reduce || !pulseActive ? undefined : { scale: [1, 1.06, 1] }}
                      transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <span
                        className="block h-[10px] w-[10px] rounded-full"
                        style={{ background: '#d2758c' }}
                      />
                    </motion.span>
                  </div>

                  <div
                    className="flex items-end justify-between gap-3 font-sans text-[12px]"
                    style={{ color: 'rgba(255,255,255,.8)' }}
                  >
                    <span>{t.board.cards.sync.txToday}</span>
                    <DotNumber
                      value={String(summary.totalTx)}
                      size="sm"
                      color="#fff"
                      shown={shown}
                      reduce={reduce}
                      delay={0.56}
                    />
                  </div>
                </SignalCard>
              </div>

              {/* Card 4: Median settlement latency */}
              <SignalCard
                background={meshes.clay}
                grain
                dark
                delay={0.34}
                shown={shown}
                reduce={reduce}
                className="min-h-[260px] md:col-span-5"
              >
                <CardHead
                  dark
                  kicker="Response"
                  title="Median match latency"
                  sub="Dari bukti QRIS masuk hingga cocok dengan transaksi SEP-24."
                  right={<StatusPill text="Fast" dot />}
                />

                <div className="mt-5 flex items-end gap-3">
                  <DotNumber
                    value="40"
                    size="lg"
                    color="#fff"
                    shown={shown}
                    reduce={reduce}
                    delay={0.5}
                  />
                  <span
                    className="pb-1 font-sans text-[15px]"
                    style={{ color: 'rgba(255,255,255,.76)' }}
                  >
                    seconds
                  </span>
                </div>

                <div className="mt-auto">
                  <svg viewBox="0 0 560 120" className="h-auto w-full" fill="none" aria-hidden>
                    <g transform="scale(1, 0.8)">
                      {LATENCY_CURVES.map((c, i) => (
                        <motion.path
                          key={i}
                          d={c.d}
                          stroke={`rgba(255,255,255,${c.o})`}
                          strokeWidth={c.w}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          {...draw(0.56 + i * 0.12)}
                        />
                      ))}
                    </g>
                    {[
                      { cx: 40, cy: 109, r: 7, f: theme.acid, d: 1.25 },
                      { cx: 263, cy: 112, r: 5, f: '#fff', d: 1.33 },
                      { cx: 378, cy: 113, r: 6, f: '#fff', d: 1.41 },
                      { cx: 490, cy: 114.4, r: 6, f: '#fff', d: 1.49 },
                    ].map((p, i) => (
                      <motion.circle
                        key={i}
                        cx={p.cx}
                        cy={p.cy}
                        r={p.r}
                        fill={p.f}
                        initial={reduce ? false : { scale: 0 }}
                        animate={{ scale: shown ? 1 : 0 }}
                        transition={{ duration: 0.5, ease, delay: reduce ? 0 : p.d }}
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                      />
                    ))}
                  </svg>
                  <div
                    className="mt-1 grid grid-cols-4 font-sans text-[12px]"
                    style={{ color: 'rgba(255,255,255,.68)' }}
                  >
                    <span>Fast</span>
                    <span className="text-center">Normal</span>
                    <span className="text-center">Slow</span>
                    <span className="text-right">Stuck</span>
                  </div>
                </div>
              </SignalCard>

              {/* Card 5: Reconciled volume & audit tracks */}
              <SignalCard
                background={meshes.gold}
                grain
                dark
                delay={0.4}
                shown={shown}
                reduce={reduce}
                className="min-h-[260px] md:col-span-7"
              >
                <CardHead
                  dark
                  kicker="Audit & Ledger"
                  title="Verified proof events"
                  right={<RoundIcon dark href="/audit" label="Buka audit trail" />}
                />

                <div className="mt-5 flex flex-1 flex-col items-start gap-6 lg:flex-row lg:items-center">
                  <div className="lg:w-[46%]">
                    <DotNumber
                      value={`+${summary.totalTx}`}
                      size="lg"
                      color="#fff"
                      shown={shown}
                      reduce={reduce}
                      delay={0.56}
                    />
                    <p
                      className="mt-4 max-w-[38ch] font-sans text-[13px] leading-[1.55]"
                      style={{ color: 'rgba(255,255,255,.78)' }}
                    >
                      {idr(summary.matched)} cocok dengan SEP-24. Bayar per transaksi
                      terekonsiliasi, bukan per seat. Agent tidak pernah memegang dana user.
                    </p>
                  </div>

                  <div className="relative h-[150px] w-full lg:flex-1">
                    <svg
                      viewBox="0 0 760 230"
                      preserveAspectRatio="xMidYMid meet"
                      className="h-full w-full"
                      fill="none"
                      aria-hidden
                    >
                      {ORBITS.map((o, i) => (
                        <motion.ellipse
                          key={i}
                          cx="302"
                          cy="125"
                          rx={o.rx}
                          ry={o.ry}
                          transform={`rotate(${o.rot} 302 125)`}
                          stroke={`rgba(255,255,255,${o.o})`}
                          strokeWidth={1.2}
                          {...draw(0.58 + i * 0.08)}
                        />
                      ))}
                      <line x1="145" y1="156" x2="625" y2="88" stroke="rgba(255,255,255,.15)" />
                      <motion.circle
                        cx="213"
                        cy="150"
                        r="8"
                        fill={theme.acid}
                        initial={reduce ? false : { scale: 0 }}
                        animate={{ scale: shown ? 1 : 0 }}
                        transition={{ duration: 0.5, ease, delay: reduce ? 0 : 1.35 }}
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                      />
                      <circle cx="213" cy="150" r="15" fill="none" stroke="rgba(195,221,31,.28)" />
                      <circle cx="467" cy="99" r="4" fill="rgba(255,255,255,.7)" />
                      <circle cx="550" cy="86" r="3" fill="rgba(255,255,255,.42)" />
                    </svg>
                  </div>
                </div>
              </SignalCard>
            </>
          )}

          {view === 'proofs' && (
            <>
              {/* Batch summary card */}
              <SignalCard
                background={meshes.mist}
                grain
                dark
                delay={0.06}
                shown={shown}
                reduce={reduce}
                className="min-h-[300px] md:col-span-7"
              >
                <CardHead
                  dark
                  kicker="Daily batch"
                  title="Proofs matched against SEP-24"
                  sub="Bukti transfer bank, QRIS, dan e-wallet dicocokkan dengan nominal, referensi, dan waktu."
                  right={<StatusPill text="Simulation" dot />}
                />

                <div className="mt-auto flex flex-wrap items-end justify-between gap-6 pt-8">
                  <div className="flex items-end gap-3">
                    <DotNumber
                      value={String(summary.matchedTx)}
                      size="xl"
                      color="#fff"
                      shown={shown}
                      reduce={reduce}
                      delay={0.3}
                    />
                    <span
                      className="pb-1.5 font-sans text-[15px]"
                      style={{ color: 'rgba(255,255,255,.78)' }}
                    >
                      matched tx
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {['QRIS', 'Transfer bank', 'E-wallet', 'SEP-24'].map((p) => (
                      <span
                        key={p}
                        className="rounded-full px-2.5 py-1.5 font-sans text-[12px]"
                        style={{ background: 'rgba(255,255,255,0.2)', color: '#fff' }}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              </SignalCard>

              {/* Delta variance sparkline */}
              <SignalCard
                background={meshes.cool}
                grain
                dark
                delay={0.12}
                shown={shown}
                reduce={reduce}
                className="min-h-[300px] md:col-span-5"
              >
                <CardHead
                  dark
                  kicker="Variance"
                  title="Delta selisih terbuka"
                  sub={`Total ${idr(deltaIdr)} dari ${idr(summary.proofIn)} bukti masuk.`}
                  right={<RoundIcon dark href="/dashboard" label="Buka terminal rekonsiliasi" />}
                />

                <div className="mt-auto">
                  <div className="flex items-end gap-3">
                    <DotNumber
                      value={deltaPct}
                      size="lg"
                      color="#fff"
                      shown={shown}
                      reduce={reduce}
                      delay={0.38}
                    />
                    <span
                      className="pb-1 font-sans text-[15px]"
                      style={{ color: 'rgba(255,255,255,.78)' }}
                    >
                      % delta
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 520 90"
                    className="mt-4 h-[70px] w-full"
                    fill="none"
                    aria-hidden
                  >
                    <motion.path
                      d="M10 68C60 66 96 63 140 64C186 65 214 22 246 26C280 30 300 66 344 68C392 70 452 62 510 60"
                      stroke="rgba(255,255,255,.9)"
                      strokeWidth={1.8}
                      strokeLinecap="round"
                      {...draw(0.45)}
                    />
                    <motion.circle
                      cx="510"
                      cy="60"
                      r="6"
                      fill={theme.acid}
                      initial={reduce ? false : { scale: 0 }}
                      animate={{ scale: shown ? 1 : 0 }}
                      transition={{ duration: 0.5, ease, delay: reduce ? 0 : 1.05 }}
                      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                    />
                  </svg>
                  <div
                    className="flex justify-between font-sans text-[12px]"
                    style={{ color: 'rgba(255,255,255,.68)' }}
                  >
                    <span>09:00</span>
                    <span>12:00</span>
                    <span>15:00</span>
                    <span>sekarang</span>
                  </div>
                </div>
              </SignalCard>

              {/* Confidence & tolerance band per case */}
              <SignalCard
                background={theme.card}
                delay={0.18}
                shown={shown}
                reduce={reduce}
                className="md:col-span-12"
              >
                <CardHead
                  kicker="Confidence range"
                  title="Where each proof sits in the threshold"
                  sub="Band hijau adalah rentang auto-match (85%–100%). Di bawah itu atau ada anomaly masuk antrean manusia."
                  right={<RoundIcon href="/dashboard" label="Buka semua kasus" />}
                />

                <div className="mt-7 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
                  {cases.slice(0, 6).map((c, i) => (
                    <RangeBar
                      key={c.id}
                      name={`${c.id} · ${c.method}`}
                      value={String(c.confidence)}
                      unit="%"
                      at={c.confidence / 100}
                      from={0.85}
                      to={1}
                      note={`${idr(c.amountIdr)} · ${c.reason}`}
                      shown={shown}
                      reduce={reduce}
                      delay={0.28 + i * 0.06}
                    />
                  ))}
                </div>
              </SignalCard>

              {/* Live settlements & exceptions split */}
              <SignalCard
                background={theme.card}
                delay={0.24}
                shown={shown}
                reduce={reduce}
                className="md:col-span-6"
              >
                <CardHead
                  kicker="Auto-matched"
                  title="Settlement terbaru"
                  right={<RoundIcon href="/settlements" label="Lihat semua settlement" />}
                />
                <ul className="mt-5 grid gap-2">
                  {matchedCases.map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/dashboard?q=${c.id}`}
                        className="flex flex-col gap-1.5 rounded-[20px] p-4 transition-colors hover:bg-white"
                        style={{ background: theme.cell }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2.5">
                            <span className="font-mono text-[13px] font-semibold tabular-nums">
                              {c.id}
                            </span>
                            <span className="font-sans text-[13px]" style={{ color: theme.soft }}>
                              {c.method}
                            </span>
                            <span className="font-mono text-[13px] font-semibold tabular-nums">
                              {idr(c.amountIdr)}
                            </span>
                          </span>
                          <StatusBadge status={c.status} />
                        </div>
                        <span className="font-sans text-[12.5px]" style={{ color: theme.muted }}>
                          {c.reason} · {age(c.ageMin)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SignalCard>

              <SignalCard
                background={theme.card}
                delay={0.28}
                shown={shown}
                reduce={reduce}
                className="md:col-span-6"
              >
                <CardHead
                  kicker="Human queue"
                  title="Pengecualian aktif"
                  right={<RoundIcon href="/exceptions" label="Lihat semua pengecualian" />}
                />
                <ul className="mt-5 grid gap-2">
                  {exceptionCases.slice(0, 4).map((c) => (
                    <li key={c.id}>
                      <Link
                        href={`/dashboard?q=${c.id}`}
                        className="flex flex-col gap-1.5 rounded-[20px] p-4 transition-colors hover:bg-white"
                        style={{ background: theme.cell }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2.5">
                            <span className="font-mono text-[13px] font-semibold tabular-nums">
                              {c.id}
                            </span>
                            <span className="font-sans text-[13px]" style={{ color: theme.soft }}>
                              {c.method}
                            </span>
                            <span className="font-mono text-[13px] font-semibold tabular-nums">
                              {idr(c.amountIdr)}
                            </span>
                          </span>
                          <StatusBadge status={c.status} />
                        </div>
                        <span className="font-sans text-[12.5px]" style={{ color: theme.muted }}>
                          {c.reason} · menunggu {age(c.ageMin)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </SignalCard>
            </>
          )}

          {view === 'ops' && (
            <>
              {/* 5-step autonomous workflow */}
              <SignalCard
                background={meshes.mist}
                grain
                dark
                delay={0.06}
                shown={shown}
                reduce={reduce}
                className="min-h-[320px] md:col-span-7"
              >
                <CardHead
                  dark
                  kicker={t.board.cards.flow.kicker}
                  title={t.board.cards.flow.title}
                  sub={t.board.cards.flow.sub}
                  right={<StatusPill text={t.board.cards.flow.pill} dot />}
                />

                <ol className="mt-6 grid gap-2.5">
                  {t.board.cards.flow.steps.map((step, i) => (
                    <li
                      key={step}
                      className="flex items-baseline gap-3.5 rounded-[18px] px-4 py-3 font-sans text-[13px] leading-[1.45]"
                      style={{ background: 'rgba(255,255,255,0.14)' }}
                    >
                      <span
                        className="font-mono text-[12px] font-semibold"
                        style={{ color: theme.acid }}
                      >
                        0{i + 1}
                      </span>
                      <span style={{ color: 'rgba(255,255,255,.92)' }}>{step}</span>
                    </li>
                  ))}
                </ol>
              </SignalCard>

              {/* Ecosystem context & prior art */}
              <SignalCard
                background={meshes.sand}
                grain
                dark
                delay={0.12}
                shown={shown}
                reduce={reduce}
                className="min-h-[320px] md:col-span-5"
              >
                <CardHead
                  dark
                  kicker={t.board.cards.ecosystem.kicker}
                  title={t.board.cards.ecosystem.title}
                  sub={t.board.cards.ecosystem.sub}
                  right={<RoundIcon dark href="/dashboard" label={t.nav.dashboard} />}
                />

                <div className="mt-auto flex items-end justify-between gap-6 pt-6">
                  <div>
                    <DotNumber
                      value="93"
                      size="lg"
                      color="#fff"
                      shown={shown}
                      reduce={reduce}
                      delay={0.38}
                    />
                    <p
                      className="mt-3 max-w-[26ch] font-sans text-[13px] leading-[1.5]"
                      style={{ color: 'rgba(255,255,255,.82)' }}
                    >
                      {t.board.cards.ecosystem.desc}
                    </p>
                  </div>

                  <motion.span
                    aria-hidden
                    className="grid h-[92px] w-[92px] shrink-0 place-items-center rounded-full"
                    style={{
                      background:
                        'conic-gradient(#fff 0turn 0.93turn, rgba(255,255,255,0.22) 0.93turn 1turn)',
                    }}
                    initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                    animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.7, ease, delay: reduce ? 0 : 0.45 }}
                  >
                    <span
                      className="grid h-[70px] w-[70px] place-items-center rounded-full font-display text-[15px] font-medium"
                      style={{ background: 'rgba(30,34,40,0.62)', color: '#fff' }}
                    >
                      93 %
                    </span>
                  </motion.span>
                </div>
              </SignalCard>

              {/* 7-day stacked payment method mix */}
              <SignalCard
                background={theme.card}
                delay={0.18}
                shown={shown}
                reduce={reduce}
                className="min-h-[300px] md:col-span-7"
              >
                <CardHead
                  kicker={t.board.cards.mix.kicker}
                  title={t.board.cards.mix.title}
                  sub={t.board.cards.mix.sub}
                  right={<RoundIcon href="/settlements" label={t.nav.settlements} />}
                />

                <div className="mt-7 flex flex-1 items-end gap-3">
                  {WEEK_MIX.map((d, i) => {
                    const total = d.qris + d.bank + d.ewallet;
                    const tall = (total / MAX_DAY) * 168;
                    const parts = [
                      { key: 'ewallet', v: d.ewallet, c: theme.acid },
                      { key: 'bank', v: d.bank, c: theme.sage },
                      { key: 'qris', v: d.qris, c: theme.ink },
                    ];
                    return (
                      <div key={d.day} className="flex flex-1 flex-col items-center gap-2.5">
                        <div
                          className="flex w-full flex-col justify-end overflow-hidden rounded-[10px]"
                          style={{ height: tall }}
                        >
                          {parts.map((p, pi) => (
                            <motion.span
                              key={p.key}
                              aria-hidden
                              className="block w-full origin-bottom"
                              style={{ height: (p.v / total) * tall, background: p.c }}
                              initial={reduce ? false : { scaleY: 0 }}
                              animate={{ scaleY: shown ? 1 : 0 }}
                              transition={{
                                duration: 0.6,
                                ease,
                                delay: reduce ? 0 : 0.28 + i * 0.05 + pi * 0.04,
                              }}
                            />
                          ))}
                        </div>
                        <span className="font-sans text-[12px]" style={{ color: theme.muted }}>
                          {d.day}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5 flex flex-wrap gap-4">
                  {[
                    { label: 'QRIS', c: theme.ink },
                    { label: 'Transfer bank', c: theme.sage },
                    { label: 'E-wallet', c: theme.acid },
                  ].map((l) => (
                    <span
                      key={l.label}
                      className="flex items-center gap-2 font-sans text-[12px]"
                      style={{ color: theme.soft }}
                    >
                      <span
                        aria-hidden
                        className="block h-[9px] w-[9px] rounded-full"
                        style={{ background: l.c }}
                      />
                      {l.label}
                    </span>
                  ))}
                </div>
              </SignalCard>

              {/* Scope 1 Roadmap */}
              <SignalCard
                background={meshes.clay}
                grain
                dark
                delay={0.24}
                shown={shown}
                reduce={reduce}
                className="min-h-[300px] md:col-span-5"
              >
                <CardHead
                  dark
                  kicker={t.board.cards.scope.kicker}
                  title={t.board.cards.scope.title}
                  sub={t.board.cards.scope.sub}
                  right={<StatusPill text={t.board.cards.scope.pill} />}
                />

                <ul className="mt-5 grid gap-2">
                  {t.board.cards.scope.weeks.map(([w, text]) => (
                    <li
                      key={w}
                      className="rounded-[16px] px-3.5 py-2.5 font-sans text-[12.5px] leading-[1.45]"
                      style={{ background: 'rgba(255,255,255,0.14)', color: 'rgba(255,255,255,.9)' }}
                    >
                      <strong className="font-semibold text-white">{w}.</strong> {text}
                    </li>
                  ))}
                </ul>
              </SignalCard>

              {/* Bottom CTA strip */}
              <SignalCard
                background={meshes.gold}
                grain
                dark
                delay={0.3}
                shown={shown}
                reduce={reduce}
                className="md:col-span-12"
              >
                <div className="flex flex-wrap items-end justify-between gap-6">
                  <CardHead
                    dark
                    kicker={t.board.cards.cta.kicker}
                    title={t.board.cards.cta.title}
                    sub={t.board.cards.cta.sub}
                  />
                  <Link
                    href="/dashboard"
                    className="group inline-flex cursor-pointer items-center gap-2 rounded-[10px] px-5 py-3 font-sans text-[13.5px] font-medium transition-colors active:scale-[0.97]"
                    style={{ background: '#fff', color: theme.ink }}
                  >
                    {t.board.cards.cta.btn}
                    <ArrowUpRight
                      size={16}
                      strokeWidth={1.7}
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                    />
                  </Link>
                </div>
              </SignalCard>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
