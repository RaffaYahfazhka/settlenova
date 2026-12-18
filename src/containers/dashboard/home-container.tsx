import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/config/site';
import { Card } from '@/components/ui/card';
import { StatusBadge } from '@/components/ui/badge';
import { ArrowIcon, CheckIcon, DocIcon, LayersIcon, SearchIcon, ShieldIcon } from '@/components/icons';
import { initialCases, summary } from '@/features/reconciliation/data';
import { age, idr } from '@/lib/format';

const features = [
  { icon: CheckIcon, title: 'Instant Proof Matching', text: 'Automatically cross-checks incoming bank receipts and payment proofs against on-chain Stellar transactions to flag discrepancies early.' },
  { icon: LayersIcon, title: 'Always-On Reconciliation', text: 'Continuously monitors fiat on/off-ramp flows and ledger balances, keeping your books aligned without endless spreadsheet checks.' },
  { icon: ShieldIcon, title: 'Built for Anchor Workflows', text: 'Designed specifically for Stellar anchor operations, giving ops teams clear alerts, audit trails, and faster issue resolution.' },
];
const flow = ['Bukti QRIS, bank, atau e-wallet masuk', 'Agent membaca nominal, waktu, metode, referensi', 'Cocokkan ke SEP-24 dan data on-chain', 'Cocok selesai otomatis, ragu masuk antrean manusia', 'Audit trail tercatat untuk setiap keputusan'];
const weeks = [
  ['Minggu 1', 'Alur QRIS ke SEP-24 testnet, data simulasi, aturan keputusan, repo open source.'],
  ['Minggu 2', 'Pembaca bukti, mesin pencocokan, confidence, laporan akurasi dan salah cocok.'],
  ['Minggu 3', 'Dashboard rekonsiliasi, antrean pengecualian, audit trail, laporan rekonsiliasi.'],
  ['Minggu 4', 'Uji pengguna, review keamanan dan privasi, demo testnet, dokumentasi, laporan publik.'],
];

const matched = initialCases.filter((c) => c.status === 'matched');
const exceptions = initialCases.filter((c) => c.status === 'review' || c.status === 'problem').sort((a, b) => b.ageMin - a.ageMin);
const kpis = [
  { label: 'Transaksi cocok', value: summary.matchedTx.toLocaleString('id-ID'), note: `dari ${summary.totalTx.toLocaleString('id-ID')} transaksi contoh` },
  { label: 'Perlu review', value: String(initialCases.filter((c) => c.status === 'review').length), note: 'kasus contoh menunggu manusia' },
  { label: 'Bermasalah', value: String(initialCases.filter((c) => c.status === 'problem').length), note: 'bukti dobel dan kurang bayar' },
  { label: 'Close readiness', value: '93,2%', note: 'belum tutup buku, pengecualian terbuka' },
];

function CaseRows({ cases }: { cases: typeof initialCases }) {
  return (
    <ul className="mt-2 divide-y divide-[#2A1A0E]/10">
      {cases.map((c) => (
        <li key={c.id}>
          <Link href="/dashboard" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 rounded-2xl px-3 py-3 hover:bg-[#FEF3E2] focus-visible:outline-2 focus-visible:outline-[#D4621A]">
            <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-mono text-sm font-bold tabular-nums">{c.id}</span>
              <span className="text-sm text-[#2A1A0E]/70">{c.method}</span>
              <span className="font-mono text-sm font-bold tabular-nums">{idr(c.amountIdr)}</span>
            </span>
            <StatusBadge status={c.status} />
            <span className="col-span-2 truncate text-sm text-[#2A1A0E]/60">{c.reason} · menunggu {age(c.ageMin)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function HomeContainer() {
  return (
    <>
      <section className="bg-[#F7D9A8]">
        <div className="mx-auto grid max-w-7xl items-center gap-6 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:pt-14">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#D4621A]">{site.tagline}</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.05] tracking-tight text-[#2A1A0E] sm:text-5xl">{site.hero}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#2A1A0E]/75">{site.description}</p>
            <form action="/dashboard" className="mt-6 flex max-w-2xl items-center gap-2 rounded-full bg-white p-1.5 shadow-[0_10px_30px_rgba(42,26,14,0.12)]">
              <SearchIcon className="ml-3 h-5 w-5 shrink-0 text-[#D4621A]" />
              <label className="sr-only" htmlFor="landing-search">Cari ID transaksi, metode, atau referensi</label>
              <input id="landing-search" name="q" placeholder="Cari ID transaksi, metode, atau referensi…" className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-[#2A1A0E]/50" />
              <button type="submit" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#D4621A] px-5 py-2.5 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A1A0E]">Cek di dashboard <ArrowIcon className="h-4 w-4" /></button>
            </form>
            <p className="mt-3 text-sm font-bold text-[#2A1A0E]/70">Bayar per transaksi terekonsiliasi, bukan per seat. Data contoh, backend simulation.</p>
          </div>
          <Image src="/settlenova-mark.svg" alt="Settlenova eagle logo" width={420} height={184} priority className="mx-auto hidden h-auto w-full max-w-sm lg:block" />
        </div>
      </section>

      <section aria-label="Ringkasan rekonsiliasi contoh" className="mx-auto max-w-7xl px-4 sm:px-6">
        <dl className="relative z-10 -mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-[#2A1A0E]/10 bg-[#2A1A0E]/10 shadow-[0_16px_40px_rgba(42,26,14,0.12)] lg:grid-cols-4">
          {kpis.map((k) => (
            <div key={k.label} className="bg-white px-5 py-4">
              <dt className="text-xs font-bold uppercase tracking-wide text-[#2A1A0E]/60">{k.label}</dt>
              <dd className="mt-1 font-mono text-2xl font-extrabold tabular-nums">{k.value}</dd>
              <dd className="mt-0.5 text-sm text-[#2A1A0E]/60">{k.note}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mx-auto grid max-w-7xl items-start gap-5 px-4 py-8 sm:px-6 lg:grid-cols-2">
        <Card className="p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-3 px-3">
            <h2 className="text-xl font-extrabold">Settlement terbaru</h2>
            <Link href="/settlements" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#D4621A] focus-visible:outline-2 focus-visible:outline-[#D4621A]">Lihat semua <ArrowIcon className="h-4 w-4" /></Link>
          </div>
          <CaseRows cases={matched} />
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-3 px-3">
            <h2 className="text-xl font-extrabold">Pengecualian aktif</h2>
            <Link href="/exceptions" className="inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#D4621A] focus-visible:outline-2 focus-visible:outline-[#D4621A]">Lihat semua <ArrowIcon className="h-4 w-4" /></Link>
          </div>
          <CaseRows cases={exceptions.slice(0, 4)} />
        </Card>
      </section>

      <section aria-label="Fitur utama" className="mx-auto grid max-w-7xl gap-4 px-4 py-2 sm:px-6 md:grid-cols-3">
        {features.map((f) => (
          <Card key={f.title}>
            <f.icon className="h-7 w-7 text-[#D4621A]" />
            <h2 className="mt-3 text-lg font-extrabold">{f.title}</h2>
            <p className="mt-2 leading-relaxed text-[#2A1A0E]/75">{f.text}</p>
          </Card>
        ))}
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <h2 className="text-3xl font-extrabold">Cara kerja</h2>
        <ol className="mt-5 grid gap-3 md:grid-cols-5">
          {flow.map((step, i) => (
            <li key={step} className="rounded-3xl border border-[#2A1A0E]/10 bg-white p-4">
              <span className="font-mono text-sm font-bold text-[#D4621A]">0{i + 1}</span>
              <p className="mt-2 font-bold leading-snug">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-7xl gap-4 px-4 pb-8 sm:px-6 lg:grid-cols-2">
        <Card>
          <h2 className="text-2xl font-extrabold">Celah ekosistem</h2>
          <p className="mt-3 leading-relaxed text-[#2A1A0E]/75">KailoPay, lolipay, dan AnchorCCTP membangun rel on-ramp dan off-ramp Rupiah ke Stellar. NaraLabs adalah infrastruktur pendukung untuk indexing dan decoding event Soroban plus webhook. Settlenova mengerjakan rekonsiliasi dan pengecualiannya: nominal beda, bukti buram atau dobel, transaksi nyangkut, dan laporan harian.</p>
          <p className="mt-3 text-sm font-bold text-[#D4621A]">Tanpa klaim pertama atau satu-satunya.</p>
        </Card>
        <Card>
          <h2 className="flex items-center gap-2 text-2xl font-extrabold"><DocIcon className="h-6 w-6 text-[#D4621A]" />Scope 1, 30 hari, $5.000</h2>
          <ul className="mt-4 grid gap-3">
            {weeks.map(([w, t]) => <li key={w} className="rounded-2xl bg-[#FEF3E2] p-3 text-sm"><strong>{w}.</strong> {t}</li>)}
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-[#2A1A0E]/75">Budget: kompensasi dua developer $4.000, biaya develop $1.000 termasuk AI tooling $200. Scope 2 mainnet terbatas plus laporan publik. Scope 3 skala plus audit readiness dan independent security review.</p>
        </Card>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl bg-[#2A1A0E] p-6 text-[#FEF3E2] sm:p-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-extrabold">Lihat dashboard rekonsiliasinya</h2>
            <p className="mt-2 max-w-xl leading-relaxed text-[#FEF3E2]/80">Summary delta, work queue, detail kasus, keputusan manusia, dan audit trail ada di halaman dashboard terpisah. Data contoh, backend simulation.</p>
          </div>
          <Link href="/dashboard" className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-[#D4621A] px-5 py-3 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F4AE52]">Buka dashboard <ArrowIcon className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
