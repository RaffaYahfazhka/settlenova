import type { SettlementStatus } from '@/types/settlement';
import { theme } from '@/config/theme';

export const statusMeta: Record<
  SettlementStatus,
  { label: string; dot: string; className: string }
> = {
  matched: {
    label: 'Cocok',
    dot: theme.acid,
    className: 'bg-[#eef4d4] text-[#283308] border-[#d6e49c]',
  },
  review: {
    label: 'Perlu review',
    dot: theme.amber,
    className: 'bg-[#f7ece0] text-[#5e3811] border-[#ebd2b7]',
  },
  problem: {
    label: 'Bermasalah',
    dot: theme.problem,
    className: 'bg-[#f9e5e6] text-[#6d1f23] border-[#ecc2c4]',
  },
  approved: {
    label: 'Disetujui manusia',
    dot: theme.matched,
    className: 'bg-[#e3f3eb] text-[#124d31] border-[#bce0ce]',
  },
  rejected: {
    label: 'Ditolak',
    dot: theme.problem,
    className: 'bg-[#f5d8da] text-[#611a1e] border-[#e6b3b6]',
  },
  proof_requested: {
    label: 'Minta bukti ulang',
    dot: theme.warn,
    className: 'bg-[#f8eadc] text-[#633610] border-[#e9c8a8]',
  },
};
