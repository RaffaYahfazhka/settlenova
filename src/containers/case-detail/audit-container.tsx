import Link from 'next/link';
import { getSettlementSnapshot } from '@/server/settlements/queries';
import { theme, meshes } from '@/config/theme';
import { SignalCard } from '@/components/signal/signal-card';
import { DotNumber } from '@/components/signal/dot-number';
import { CardHead, RoundIcon, StatusPill } from '@/components/signal/primitives';

export async function AuditContainer() {
  const s = await getSettlementSnapshot();

  return (
    <section
      className="w-full py-10 md:py-14"
      style={{ background: theme.canvas, color: theme.ink }}
    >
      <div className="mx-auto max-w-[1360px] px-6">
        <div className="grid gap-4 md:grid-cols-12">
          <SignalCard
            background={meshes.mist}
            grain
            dark
            className="min-h-[220px] md:col-span-8"
          >
            <CardHead
              dark
              kicker="Audit trail · simulation"
              title="Every decision recorded with evidence"
              sub="Setiap entri mencatat bukti yang dibaca, kecocokan SEP-24, selisih nominal, skor confidence, rekomendasi agent, dan keputusan operator manusia."
              right={<StatusPill text="Zero custody" dot />}
            />
            <div className="mt-auto flex items-end gap-3 pt-6">
              <DotNumber value={String(s.audit.length).padStart(2, '0')} size="lg" color="#fff" />
              <span className="pb-1 font-sans text-[14px]" style={{ color: 'rgba(255,255,255,0.78)' }}>
                logged events
              </span>
            </div>
          </SignalCard>

          <SignalCard background={theme.card} className="justify-between md:col-span-4">
            <CardHead
              kicker="Policy"
              title="Data minimization"
              sub="Nama, nomor rekening, dan nomor telepon pada bukti pembayaran selalu dimasking sebelum ditulis ke log audit."
              right={<RoundIcon href="/dashboard" label="Buka dashboard" />}
            />
            <Link
              href="/dashboard"
              className="mt-6 inline-flex w-fit items-center rounded-[10px] px-4 py-2.5 font-sans text-[13px] font-medium text-white"
              style={{ background: theme.ink }}
            >
              Ke terminal rekonsiliasi
            </Link>
          </SignalCard>

          <SignalCard background={theme.card} className="md:col-span-12">
            <CardHead
              kicker="Event stream"
              title="Riwayat keputusan & pencocokan"
            />
            <ul className="mt-5 grid gap-2.5">
              {s.audit.map((a) => (
                <li
                  key={a.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] px-5 py-4"
                  style={{ background: theme.cell }}
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className="rounded-full px-2.5 py-1 font-mono text-[12px] font-medium"
                      style={{ background: theme.pill, color: theme.soft }}
                    >
                      {a.id}
                    </span>
                    <span className="font-mono text-[13px] font-semibold text-ink">
                      {a.caseId}
                    </span>
                    <span className="font-sans text-[13.5px] text-ink">{a.text}</span>
                  </div>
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
    </section>
  );
}
