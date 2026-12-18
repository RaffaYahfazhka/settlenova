import Image from 'next/image';
import Link from 'next/link';
import { site } from '@/config/site';
import { Card } from '@/components/ui/card';
import { ArrowIcon, CheckIcon, DocIcon, LayersIcon, ShieldIcon } from '@/components/icons';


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

export function HomeContainer() {
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-4 pb-4 pt-10 sm:px-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pt-16">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#D4621A]">{site.tagline}</p>
          <h1 className="mt-3 text-4xl font-extrabold leading-[1.05] tracking-tight text-[#2A1A0E] sm:text-6xl">{site.hero}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#2A1A0E]/75">{site.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/dashboard" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#D4621A] px-5 py-3 font-bold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2A1A0E]">Buka dashboard rekonsiliasi <ArrowIcon className="h-4 w-4" /></Link>
            <span className="inline-flex min-h-11 items-center rounded-full bg-white px-5 py-3 text-sm font-bold text-[#2A1A0E]">Bayar per transaksi terekonsiliasi, bukan per seat</span>
          </div>
        </div>
        <div className="rounded-3xl border border-[#2A1A0E] bg-[#2A1A0E] p-5 text-[#FEF3E2] shadow-[0_10px_30px_rgba(42,26,14,0.18)]">
          <Image src="/settlenova-mark.svg" alt="Settlenova eagle logo" width={420} height={184} priority className="mx-auto h-auto w-full max-w-sm rounded-2xl bg-[#FEF3E2] p-4" />
          <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div><dt className="text-xs text-[#FEF3E2]/70">Transaksi contoh</dt><dd className="font-mono text-xl font-bold tabular-nums">1.284</dd></div>
            <div><dt className="text-xs text-[#FEF3E2]/70">Otomatis cocok</dt><dd className="font-mono text-xl font-bold tabular-nums">93,2%</dd></div>
            <div><dt className="text-xs text-[#FEF3E2]/70">Dana user</dt><dd className="font-mono text-xl font-bold tabular-nums">Tidak dipegang</dd></div>
          </dl>
          <p className="mt-4 text-sm text-[#FEF3E2]/80">Angka contoh dari data simulasi. Kasus ragu selalu diputuskan manusia.</p>
        </div>
      </section>

      <section aria-label="Fitur utama" className="mx-auto grid max-w-7xl gap-4 px-4 py-6 sm:px-6 md:grid-cols-3">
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

      <section className="mx-auto grid max-w-7xl gap-4 px-4 py-8 sm:px-6 lg:grid-cols-2">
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

      <section className="mx-auto max-w-7xl px-4 pb-12 pt-2 sm:px-6">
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
