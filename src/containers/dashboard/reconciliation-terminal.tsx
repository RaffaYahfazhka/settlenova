'use client';

import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/ui/badge';
import { KpiCard } from '@/components/common/kpi-card';
import { AlertIcon, CheckIcon, ClockIcon, SearchIcon, ShieldIcon } from '@/components/icons';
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

export function ReconciliationTerminal({ initialCases, initialAudit, summary, initialQuery = '' }: {
  initialCases: SettlementCase[];
  initialAudit: AuditEntry[];
  summary: { proofIn: number; matched: number; totalTx: number; matchedTx: number };
  initialQuery?: string;
}) {
  const [cases, setCases] = useState(initialCases);
  const [audit, setAudit] = useState(initialAudit);
  const [query, setQuery] = useState(initialQuery);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState('TXN-2842');
  const [announce, setAnnounce] = useState('');

  const open = cases.filter((c) => ['review', 'problem'].includes(c.status));
  const delta = summary.proofIn - summary.matched - cases.filter((c) => c.status === 'approved').reduce((s, c) => s + Math.abs(c.expectedIdr - c.amountIdr) + 999000, 0);
  const valueAtRisk = open.reduce((s, c) => s + c.expectedIdr, 0);
  const closeReadiness = Math.min(99.9, (summary.matchedTx / summary.totalTx) * 100 + cases.filter((c) => c.status === 'approved').length * 0.1);
  const aging = [open.filter((c) => c.ageMin < 60).length, open.filter((c) => c.ageMin >= 60 && c.ageMin <= 240).length, open.filter((c) => c.ageMin > 240).length];

  const visible = useMemo(() => cases
    .filter((c) => filter === 'all' || c.status === filter || (filter === 'matched' && c.status === 'approved'))
    .filter((c) => `${c.id} ${c.method} ${c.proofRef} ${c.reason}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.ageMin - a.ageMin), [cases, filter, query]);

  const selected = cases.find((c) => c.id === selectedId) ?? visible[0] ?? cases[0];
  const decided = ['approved', 'rejected', 'proof_requested', 'matched'].includes(selected.status);

  function decide(status: SettlementStatus, label: string) {
    setCases((prev) => prev.map((c) => c.id === selected.id ? { ...c, status, owner: 'Operator manusia', nextAction: label } : c));
    const text = `${selected.id} ${label.toLowerCase()} oleh operator manusia`;
    setAudit((prev) => [makeAudit(selected.id, text), ...prev]);
    setAnnounce(text);
  }

  return (
    <section aria-labelledby="terminal-title" className="pb-12">
      <div className="bg-[#F7D9A8]">
        <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#D4621A]">Dashboard rekonsiliasi · data simulasi</p>
              <h1 id="terminal-title" className="mt-2 text-3xl font-extrabold leading-tight text-[#2A1A0E] sm:text-4xl">Settlement yang perlu diputuskan</h1>
              <p className="mt-2 leading-relaxed text-[#2A1A0E]/70">Agent memberi rekomendasi, manusia memutuskan pengecualian. Backend: simulation.</p>
            </div>
            <span className="inline-flex min-h-11 items-center rounded-full bg-white px-4 py-2 text-sm font-bold text-[#D4621A]">{open.length} kasus terbuka</span>
          </div>
          <label className="mt-6 flex max-w-3xl items-center gap-2 rounded-full bg-white p-1.5 shadow-[0_10px_30px_rgba(42,26,14,0.12)]">
            <SearchIcon className="ml-3 h-5 w-5 shrink-0 text-[#D4621A]" />
            <span className="sr-only">Cari transaksi</span>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Cari ID transaksi, metode, referensi…" className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[#2A1A0E]/50" />
          </label>
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filter status">
            {filters.map((f) => (
              <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id} className={`min-h-11 rounded-full px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-[#D4621A] ${filter === f.id ? 'bg-[#2A1A0E] text-[#FEF3E2]' : 'bg-white text-[#2A1A0E]'}`}>{f.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6">
      <dl className="relative z-10 -mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-[#2A1A0E]/10 bg-[#2A1A0E]/10 shadow-[0_16px_40px_rgba(42,26,14,0.12)] lg:grid-cols-4">
        <div className="bg-white px-4 py-4 sm:px-5"><dt className="text-xs font-bold uppercase tracking-wide text-[#2A1A0E]/60">Bukti pembayaran masuk</dt><dd className="mt-1 font-mono text-base font-extrabold tabular-nums min-[420px]:text-xl sm:text-2xl">{idr(summary.proofIn)}</dd><dd className="text-sm text-[#2A1A0E]/60">{summary.totalTx.toLocaleString('id-ID')} transaksi</dd></div>
        <div className="bg-[#FEF3E2] px-4 py-4 sm:px-5"><dt className="text-xs font-bold uppercase tracking-wide text-[#D4621A]">Delta selisih</dt><dd className="mt-1 font-mono text-xl font-extrabold tabular-nums text-[#D4621A] sm:text-2xl">{idr(Math.max(delta, 0))}</dd><dd className="text-sm text-[#2A1A0E]/70">{open.length} kasus terbuka di antrean contoh</dd></div>
        <div className="bg-white px-4 py-4 sm:px-5"><dt className="text-xs font-bold uppercase tracking-wide text-[#2A1A0E]/60">SEP-24 / on-chain cocok</dt><dd className="mt-1 font-mono text-base font-extrabold tabular-nums min-[420px]:text-xl sm:text-2xl">{idr(summary.matched)}</dd><dd className="text-sm text-[#2A1A0E]/60">{summary.matchedTx.toLocaleString('id-ID')} transaksi cocok</dd></div>
        <div className="bg-white px-4 py-4 sm:px-5"><dt className="text-xs font-bold uppercase tracking-wide text-[#2A1A0E]/60">Close readiness</dt><dd className="mt-1 font-mono text-base font-extrabold tabular-nums min-[420px]:text-xl sm:text-2xl">{closeReadiness.toFixed(1).replace('.', ',')}%</dd><div className="mt-2 h-2 overflow-hidden rounded-full bg-[#FEF3E2]" role="progressbar" aria-valuenow={Math.round(closeReadiness)} aria-valuemin={0} aria-valuemax={100} aria-label="Close readiness"><div className="h-full rounded-full bg-[#D4621A]" style={{ width: `${closeReadiness}%` }} /></div></div>
      </dl>

      <div className="mt-4 grid items-stretch gap-4 sm:grid-cols-2">
        <KpiCard label="Aging exceptions" value={`${aging[0]} / ${aging[1]} / ${aging[2]}`} note="<1 jam / 1–4 jam / >4 jam menunggu" />
        <KpiCard label="Value at risk" value={idr(valueAtRisk)} note="Nilai kasus review dan bermasalah di antrean contoh. Belum tutup buku selama pengecualian kritis terbuka." />
      </div>

      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Card className="p-4 sm:p-5 lg:sticky lg:top-32">
          <div className="flex items-baseline justify-between gap-3"><h2 className="text-lg font-extrabold">Work queue</h2><span className="text-sm font-bold text-[#2A1A0E]/60">{visible.length} kasus</span></div>
          <ul className="mt-4 divide-y divide-[#2A1A0E]/10">
            {visible.map((c) => (
              <li key={c.id}>
                <button onClick={() => setSelectedId(c.id)} aria-current={selected.id === c.id} className={`w-full rounded-2xl px-3 py-3.5 text-left focus-visible:outline-2 focus-visible:outline-[#D4621A] ${selected.id === c.id ? 'bg-[#FEF3E2]' : 'hover:bg-[#FEF3E2]/60'}`}>
                  <span className="flex flex-wrap items-center justify-between gap-2"><span className="font-mono font-bold tabular-nums">{c.id}</span><StatusBadge status={c.status} /></span>
                  <span className="mt-1 block text-sm text-[#2A1A0E]/75">{c.method} · {idr(c.amountIdr)} · menunggu {age(c.ageMin)}</span>
                  <span className="mt-1 block text-sm text-[#2A1A0E]/60">Delta {idr(Math.abs(c.expectedIdr - c.amountIdr))} · {c.owner} · {c.nextAction}</span>
                </button>
              </li>
            ))}
            {visible.length === 0 && <li className="py-8 text-center text-sm text-[#2A1A0E]/70">Tidak ada kasus untuk filter ini. Ubah kata pencarian atau pilih Semua.</li>}
          </ul>
        </Card>

        <div className="grid gap-5">
          <Card className="p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="font-mono text-sm font-bold text-[#D4621A]">{selected.id}</p><h3 className="text-xl font-extrabold">Detail kasus</h3></div>
              <StatusBadge status={selected.status} />
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-[#FEF3E2] p-4">
                <h4 className="font-extrabold">Bukti pembayaran</h4>
                <dl className="mt-3 grid gap-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Metode</dt><dd className="font-bold">{selected.method}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Nominal</dt><dd className="font-mono font-bold tabular-nums">{idr(selected.amountIdr)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Referensi</dt><dd className="font-mono font-bold">{selected.proofRef}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Pengirim</dt><dd className="font-bold">{selected.senderMasked}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Waktu</dt><dd className="font-bold">{selected.time}</dd></div>
                </dl>
              </div>
              <div className="rounded-2xl bg-[#FEF3E2] p-4">
                <h4 className="font-extrabold">SEP-24 + on-chain</h4>
                <dl className="mt-3 grid gap-2 text-sm">
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Diharapkan</dt><dd className="font-mono font-bold tabular-nums">{idr(selected.expectedIdr)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">USDC</dt><dd className="font-mono font-bold tabular-nums">{selected.usdc.toLocaleString('id-ID')}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">SEP-24</dt><dd className="font-mono font-bold">{selected.sep24Id}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Tx hash</dt><dd className="font-mono font-bold">{selected.txHash}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-[#2A1A0E]/60">Menunggu</dt><dd className="font-bold">{age(selected.ageMin)}</dd></div>
                </dl>
              </div>
            </div>
            <p className="mt-3 rounded-2xl border border-[#F4AE52] bg-[#FEF3E2] px-4 py-3 text-sm font-bold">Delta {idr(Math.abs(selected.expectedIdr - selected.amountIdr))} · {selected.reason}</p>
            <div className="mt-4 flex gap-3 rounded-2xl bg-[#2A1A0E] p-4 text-[#FEF3E2]">
              <ShieldIcon className="mt-0.5 h-6 w-6 shrink-0 text-[#F4AE52]" />
              <div>
                <p className="font-extrabold">Rekomendasi agent · confidence <span className="font-mono tabular-nums">{selected.confidence}%</span></p>
                <p className="mt-1 text-sm text-[#FEF3E2]/85">{selected.reason}. Aksi berikutnya: {selected.nextAction}. Keputusan akhir tetap manusia.</p>
              </div>
            </div>
            <div className="sticky bottom-3 mt-5 grid grid-cols-2 gap-2 rounded-3xl bg-white/95 p-2 shadow-lg ring-1 ring-[#2A1A0E]/10 sm:grid-cols-3 lg:static lg:shadow-none">
              <Button disabled={decided} onClick={() => decide('approved', 'Disetujui manusia')} className="min-h-12 bg-[#1E8E5A] px-3 text-white"><span className="inline-flex items-center gap-2"><CheckIcon className="h-4 w-4" />Setujui</span></Button>
              <Button disabled={decided} onClick={() => decide('rejected', 'Ditolak')} className="min-h-12 bg-[#E5484D] px-3 text-white">Tolak</Button>
              <Button disabled={decided} onClick={() => decide('proof_requested', 'Minta bukti ulang')} className="col-span-2 min-h-12 bg-[#F4AE52] px-3 text-[#2A1A0E] sm:col-span-1">Minta bukti ulang</Button>
            </div>
            <p aria-live="polite" className="sr-only">{announce}</p>
          </Card>

        </div>
      </div>
      <Card className="mt-5 p-4 sm:p-6">
            <h3 className="flex items-center gap-2 text-lg font-extrabold"><ClockIcon className="h-5 w-5 text-[#D4621A]" />Audit trail</h3>
            <ul className="mt-3 grid gap-2" aria-live="polite">
              {audit.slice(0, 6).map((a) => (
                <li key={a.id} className="flex flex-wrap justify-between gap-2 rounded-2xl bg-[#FEF3E2] px-4 py-3 text-sm">
                  <span>{a.text}</span><span className="font-mono text-xs tabular-nums text-[#2A1A0E]/60">{a.time}</span>
                </li>
              ))}
            </ul>
            <p className="mt-3 flex items-center gap-2 text-sm text-[#2A1A0E]/70"><AlertIcon className="h-4 w-4 text-[#D4621A]" />Setiap keputusan mencatat bukti, delta, confidence, rekomendasi, dan keputusan manusia.</p>
          </Card>
      </div>
    </section>
  );
}
