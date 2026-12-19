'use client';

import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Clock, RefreshCw, Search, ShieldCheck, X } from 'lucide-react';
import { meshes, theme } from '@/config/theme';
import { useI18n } from '@/context/i18n-context';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { KpiCard } from '@/components/common/kpi-card';
import { DotNumber } from '@/components/signal/dot-number';
import { SignalCard } from '@/components/signal/signal-card';
import { CardHead, RangeBar, StatusPill } from '@/components/signal/primitives';
import { age, idr } from '@/lib/format';
import { makeAudit } from '@/features/audit-trail/audit';
import type { AuditEntry, SettlementCase, SettlementStatus } from '@/types/settlement';

type Filter = 'all' | 'matched' | 'review' | 'problem';
const filters: Array<{ id: Filter; label: string }> = [
  { id: 'all', label: 'Semua' },
  { id: 'matched', label: 'Otomatis cocok' },
  { id: 'review', label: 'Perlu review' },
  { id: 'problem', label: 'Bermasalah' },
];

export function ReconciliationTerminal({
  initialCases,
  initialAudit,
  summary,
  initialQuery = '',
}: {
  initialCases: SettlementCase[];
  initialAudit: AuditEntry[];
  summary: { proofIn: number; matched: number; totalTx: number; matchedTx: number };
  initialQuery?: string;
}) {
  const reduce = useReducedMotion() ?? false;
  const { t } = useI18n();
  const [cases, setCases] = useState(initialCases);
  const [audit, setAudit] = useState(initialAudit);
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState(initialCases[0]?.id ?? 'TXN-2842');
  const [announce, setAnnounce] = useState('');

  const open = cases.filter((c) => ['review', 'problem'].includes(c.status));
  const delta =
    summary.proofIn -
    summary.matched -
    cases
      .filter((c) => c.status === 'approved')
      .reduce((s, c) => s + Math.abs(c.expectedIdr - c.amountIdr) + 999000, 0);
  const valueAtRisk = open.reduce((s, c) => s + c.expectedIdr, 0);
  const closeReadiness = Math.min(
    99.9,
    (summary.matchedTx / summary.totalTx) * 100 +
      cases.filter((c) => c.status === 'approved').length * 0.1,
  );
  const aging = [
    open.filter((c) => c.ageMin < 60).length,
    open.filter((c) => c.ageMin >= 60 && c.ageMin <= 240).length,
    open.filter((c) => c.ageMin > 240).length,
  ];

  const visible = useMemo(
    () =>
      cases
        .filter(
          (c) =>
            filter === 'all' ||
            c.status === filter ||
            (filter === 'matched' && c.status === 'approved'),
        )
        .filter((c) =>
          `${c.id} ${c.method} ${c.proofRef} ${c.reason}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort((a, b) => b.ageMin - a.ageMin),
    [cases, filter, query],
  );

  const selected = cases.find((c) => c.id === selectedId) ?? visible[0] ?? cases[0];
  const decided = selected
    ? ['approved', 'rejected', 'proof_requested', 'matched'].includes(selected.status)
    : true;

  function decide(status: SettlementStatus, label: string) {
    if (!selected) return;
    setCases((prev) =>
      prev.map((c) =>
        c.id === selected.id
          ? { ...c, status, owner: 'Operator manusia', nextAction: label }
          : c,
      ),
    );
    const text = `${selected.id} ${label.toLowerCase()} oleh operator manusia`;
    setAudit((prev) => [makeAudit(selected.id, text), ...prev]);
    setAnnounce(text);
  }

  return (
    <section
      aria-labelledby="terminal-title"
      className="w-full py-10 md:py-14"
      style={{ background: theme.canvas, color: theme.ink }}
    >
      <div className="mx-auto max-w-[1360px] px-6">
        {/* Header */}
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <span
                className="block h-[7px] w-[7px] rounded-full"
                style={{ background: theme.acid }}
              />
              <p
                className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: theme.muted }}
              >
                {t.terminal.kicker}
              </p>
            </div>
            <h1
              id="terminal-title"
              className="mt-3 font-display text-[34px] font-medium leading-[0.98] tracking-[-0.04em] sm:text-[42px]"
            >
              {t.terminal.title}
            </h1>
            <p className="mt-3 font-sans text-[14px] leading-[1.6]" style={{ color: theme.soft }}>
              {t.terminal.subtitle}
            </p>
          </div>

          <div
            className="inline-flex items-center gap-3 rounded-[20px] px-5 py-3"
            style={{ background: theme.cell }}
          >
            <span className="font-sans text-[12.5px]" style={{ color: theme.muted }}>
              {t.terminal.openCases}
            </span>
            <DotNumber
              value={String(open.length).padStart(2, '0')}
              size="sm"
              reduce={reduce}
            />
          </div>
        </div>

        {/* Filter bar + Search */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
          <div
            className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-[14px] p-1"
            style={{ background: theme.card }}
            role="group"
            aria-label="Filter status"
          >
            {filters.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  aria-pressed={active}
                  className="relative shrink-0 cursor-pointer rounded-[10px] px-4 py-2 font-sans text-[13px] font-medium transition-colors active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-ink"
                  style={{
                    color: active ? '#fff' : theme.soft,
                  }}
                >
                  {active && (
                    <motion.span
                      layoutId="terminal-filter-pill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 rounded-[10px]"
                      style={{ background: theme.ink }}
                    />
                  )}
                  <span className="relative z-10">{f.label}</span>
                </button>
              );
            })}
          </div>

          <label
            className="flex w-full max-w-md items-center gap-2 rounded-[14px] px-3.5 py-1.5 sm:w-auto sm:min-w-[320px]"
            style={{ background: theme.card }}
          >
            <Search size={15} strokeWidth={1.6} style={{ color: theme.muted }} />
            <span className="sr-only">Cari transaksi</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.terminal.searchPlaceholder}
              className="min-h-9 w-full min-w-0 bg-transparent font-sans text-[13px] text-ink outline-none placeholder:text-muted"
            />
          </label>
        </div>

        {/* 4-column Signal KPI Strip */}
        <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div
            className="flex flex-col justify-between gap-5 rounded-[24px] p-5 md:rounded-[29px]"
            style={{ background: theme.cell }}
          >
            <dt
              className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: theme.muted }}
            >
              Bukti masuk
            </dt>
            <div>
              <dd className="font-display text-[22px] font-medium tracking-[-0.03em] tabular-nums">
                {idr(summary.proofIn)}
              </dd>
              <dd className="mt-1 font-sans text-[12.5px]" style={{ color: theme.soft }}>
                {summary.totalTx.toLocaleString('id-ID')} transaksi simulasi
              </dd>
            </div>
          </div>

          <SignalCard
            background={meshes.clay}
            grain
            dark
            reduce={reduce}
            className="!rounded-[24px] !p-5 md:!rounded-[29px]"
          >
            <dt
              className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: 'rgba(255,255,255,0.72)' }}
            >
              Delta selisih
            </dt>
            <div className="mt-5">
              <dd className="font-display text-[22px] font-medium tracking-[-0.03em] tabular-nums text-white">
                {idr(Math.max(delta, 0))}
              </dd>
              <dd
                className="mt-1 font-sans text-[12.5px]"
                style={{ color: 'rgba(255,255,255,0.78)' }}
              >
                {open.length} kasus terbuka di antrean
              </dd>
            </div>
          </SignalCard>

          <div
            className="flex flex-col justify-between gap-5 rounded-[24px] p-5 md:rounded-[29px]"
            style={{ background: theme.cell }}
          >
            <dt
              className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
              style={{ color: theme.muted }}
            >
              SEP-24 / on-chain cocok
            </dt>
            <div>
              <dd className="font-display text-[22px] font-medium tracking-[-0.03em] tabular-nums">
                {idr(summary.matched)}
              </dd>
              <dd className="mt-1 font-sans text-[12.5px]" style={{ color: theme.soft }}>
                {summary.matchedTx.toLocaleString('id-ID')} transaksi cocok
              </dd>
            </div>
          </div>

          <SignalCard
            background={meshes.cool}
            grain
            dark
            reduce={reduce}
            className="!rounded-[24px] !p-5 md:!rounded-[29px]"
          >
            <div className="flex items-center justify-between gap-2">
              <dt
                className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
                style={{ color: 'rgba(255,255,255,0.72)' }}
              >
                Close readiness
              </dt>
              <span
                className="block h-[7px] w-[7px] rounded-full"
                style={{ background: theme.acid }}
              />
            </div>
            <div className="mt-4">
              <div className="flex items-end gap-2">
                <DotNumber
                  value={closeReadiness.toFixed(1)}
                  size="sm"
                  color="#fff"
                  reduce={reduce}
                />
                <span className="font-sans text-[13px]" style={{ color: 'rgba(255,255,255,0.8)' }}>
                  %
                </span>
              </div>
              <div
                className="mt-3 h-[6px] overflow-hidden rounded-full"
                style={{ background: 'rgba(255,255,255,0.22)' }}
                role="progressbar"
                aria-valuenow={Math.round(closeReadiness)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Close readiness"
              >
                <div
                  className="h-full rounded-full"
                  style={{ width: `${closeReadiness}%`, background: theme.acid }}
                />
              </div>
            </div>
          </SignalCard>
        </dl>

        {/* Secondary Aging + Value at Risk row */}
        <div className="mt-3.5 grid items-stretch gap-3.5 sm:grid-cols-2">
          <KpiCard
            label="Aging exceptions"
            value={`${aging[0]} / ${aging[1]} / ${aging[2]}`}
            note="<1 jam / 1–4 jam / >4 jam menunggu keputusan manusia"
            dotColor={theme.amber}
          />
          <KpiCard
            label="Value at risk"
            value={idr(valueAtRisk)}
            note="Nilai kasus review dan bermasalah di antrean contoh. Belum tutup buku selama pengecualian kritis terbuka."
            dotColor={theme.problem}
          />
        </div>

        {/* Main Workspace: Work Queue (5 cols) + Case Detail Inspector (7 cols) */}
        <div className="mt-5 grid items-start gap-4 lg:grid-cols-12">
          <SignalCard
            background={theme.card}
            reduce={reduce}
            className="lg:sticky lg:top-24 lg:col-span-5"
          >
            <div className="flex items-baseline justify-between gap-3">
              <CardHead kicker="Work queue" title="Antrean transaksi" />
              <span
                className="rounded-full px-3 py-1 font-sans text-[12px] font-medium"
                style={{ background: theme.cell, color: theme.soft }}
              >
                {visible.length} kasus
              </span>
            </div>

            <ul className="mt-5 grid gap-2">
              {visible.map((c) => {
                const isSelected = selected?.id === c.id;
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(c.id)}
                      aria-current={isSelected}
                      className="w-full rounded-[22px] p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ink"
                      style={{
                        background: isSelected ? theme.ink : theme.cell,
                        color: isSelected ? '#fff' : theme.ink,
                      }}
                    >
                      <span className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-[13.5px] font-semibold tabular-nums">
                          {c.id}
                        </span>
                        <StatusBadge status={c.status} />
                      </span>
                      <span
                        className="mt-1.5 block font-sans text-[13px]"
                        style={{
                          color: isSelected ? 'rgba(255,255,255,0.82)' : theme.soft,
                        }}
                      >
                        {c.method} · {idr(c.amountIdr)} · menunggu {age(c.ageMin)}
                      </span>
                      <span
                        className="mt-1 block font-sans text-[12px]"
                        style={{
                          color: isSelected ? 'rgba(255,255,255,0.62)' : theme.muted,
                        }}
                      >
                        Delta {idr(Math.abs(c.expectedIdr - c.amountIdr))} · {c.owner}
                      </span>
                    </button>
                  </li>
                );
              })}
              {visible.length === 0 && (
                <li
                  className="rounded-[22px] p-8 text-center font-sans text-[13px]"
                  style={{ background: theme.cell, color: theme.soft }}
                >
                  Tidak ada kasus untuk filter ini. Ubah kata pencarian atau pilih Semua.
                </li>
              )}
            </ul>
          </SignalCard>

          <div className="grid gap-4 lg:col-span-7">
            {selected && (
              <SignalCard background={theme.card} reduce={reduce}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <CardHead
                    kicker={`Case inspector · ${selected.id}`}
                    title="Bukti pembayaran vs SEP-24"
                  />
                  <StatusBadge status={selected.status} />
                </div>

                {/* Comparison cells */}
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div
                    className="rounded-[22px] p-4 md:p-5"
                    style={{ background: theme.cell }}
                  >
                    <h3
                      className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
                      style={{ color: theme.muted }}
                    >
                      Bukti pembayaran
                    </h3>
                    <dl className="mt-3.5 grid gap-2.5 text-[13px]">
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Metode</dt>
                        <dd className="font-medium text-ink">{selected.method}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Nominal</dt>
                        <dd className="font-mono font-semibold tabular-nums text-ink">
                          {idr(selected.amountIdr)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Referensi</dt>
                        <dd className="font-mono font-medium text-ink">{selected.proofRef}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Pengirim (masked)</dt>
                        <dd className="font-medium text-ink">{selected.senderMasked}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Waktu</dt>
                        <dd className="font-medium text-ink">{selected.time}</dd>
                      </div>
                    </dl>
                  </div>

                  <div
                    className="rounded-[22px] p-4 md:p-5"
                    style={{ background: theme.cell }}
                  >
                    <h3
                      className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
                      style={{ color: theme.muted }}
                    >
                      SEP-24 + on-chain
                    </h3>
                    <dl className="mt-3.5 grid gap-2.5 text-[13px]">
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Diharapkan</dt>
                        <dd className="font-mono font-semibold tabular-nums text-ink">
                          {idr(selected.expectedIdr)}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>USDC</dt>
                        <dd className="font-mono font-semibold tabular-nums text-ink">
                          {selected.usdc.toLocaleString('id-ID')}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>SEP-24 ID</dt>
                        <dd className="font-mono font-medium text-ink">{selected.sep24Id}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Tx hash</dt>
                        <dd className="font-mono font-medium text-ink">{selected.txHash}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt style={{ color: theme.muted }}>Menunggu</dt>
                        <dd className="font-medium text-ink">{age(selected.ageMin)}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                {/* Confidence RangeBar */}
                <div
                  className="mt-3.5 rounded-[22px] p-4 md:p-5"
                  style={{ background: theme.cell }}
                >
                  <RangeBar
                    name="Agent confidence score"
                    value={String(selected.confidence)}
                    unit="%"
                    at={selected.confidence / 100}
                    from={0.85}
                    to={1}
                    note={`Delta ${idr(Math.abs(selected.expectedIdr - selected.amountIdr))} · ${selected.reason}`}
                    reduce={reduce}
                  />
                </div>

                {/* Agent Recommendation Dark Card */}
                <div
                  className="mt-3.5 flex items-start gap-3.5 rounded-[22px] p-5 text-white"
                  style={{ background: theme.ink }}
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
                    style={{ background: 'rgba(195,221,31,0.18)', color: theme.acid }}
                  >
                    <ShieldCheck size={18} strokeWidth={1.7} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-display text-[15px] font-medium">
                        Rekomendasi agent · confidence {selected.confidence}%
                      </p>
                      <StatusPill text="Human decides" dot />
                    </div>
                    <p
                      className="mt-1.5 font-sans text-[13px] leading-[1.55]"
                      style={{ color: 'rgba(255,255,255,0.76)' }}
                    >
                      {selected.reason}. Aksi berikutnya: {selected.nextAction}. Keputusan akhir
                      tetap di tangan operator manusia.
                    </p>
                  </div>
                </div>

                {/* Human Decision Controls */}
                <div className="sticky bottom-3 mt-4 grid grid-cols-2 gap-2 rounded-[20px] p-2 sm:grid-cols-3 lg:static lg:p-0">
                  <Button
                    disabled={decided}
                    onClick={() => decide('approved', 'Disetujui manusia')}
                    className="inline-flex min-h-12 items-center justify-center gap-2 text-ink"
                    style={{ background: theme.acid }}
                  >
                    <Check size={15} strokeWidth={2} />
                    Setujui
                  </Button>
                  <Button
                    disabled={decided}
                    onClick={() => decide('rejected', 'Ditolak')}
                    className="inline-flex min-h-12 items-center justify-center gap-2 text-white"
                    style={{ background: theme.ink }}
                  >
                    <X size={15} strokeWidth={2} />
                    Tolak
                  </Button>
                  <Button
                    disabled={decided}
                    onClick={() => decide('proof_requested', 'Minta bukti ulang')}
                    className="col-span-2 inline-flex min-h-12 items-center justify-center gap-2 sm:col-span-1"
                    style={{ background: theme.cell, color: theme.ink, border: `1px solid ${theme.border}` }}
                  >
                    <RefreshCw size={14} strokeWidth={1.8} />
                    Minta bukti ulang
                  </Button>
                </div>
                <p aria-live="polite" className="sr-only">
                  {announce}
                </p>
              </SignalCard>
            )}

            {/* Live Audit Trail Card */}
            <SignalCard background={theme.card} reduce={reduce}>
              <div className="flex items-center justify-between gap-3">
                <CardHead
                  kicker="Immutable log · simulation"
                  title="Audit trail"
                  sub="Setiap keputusan mencatat bukti, delta, confidence, rekomendasi, dan keputusan manusia."
                />
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
                  style={{ background: theme.cell, color: theme.soft }}
                >
                  <Clock size={16} strokeWidth={1.6} />
                </span>
              </div>

              <ul className="mt-5 grid gap-2" aria-live="polite">
                {audit.slice(0, 6).map((a) => (
                  <li
                    key={a.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[18px] px-4 py-3 font-sans text-[13px]"
                    style={{ background: theme.cell }}
                  >
                    <span className="text-ink">{a.text}</span>
                    <span
                      className="font-mono text-[12px] tabular-nums"
                      style={{ color: theme.muted }}
                    >
                      {a.time}
                    </span>
                  </li>
                ))}
              </ul>
            </SignalCard>
          </div>
        </div>
      </div>
    </section>
  );
}
