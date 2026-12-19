import { statusMeta } from '@/config/status';
import type { SettlementStatus } from '@/types/settlement';

export function StatusBadge({ status }: { status: SettlementStatus }) {
  const m = statusMeta[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-sans text-[12px] font-medium ${m.className}`}
    >
      <span
        aria-hidden
        className="block h-[6px] w-[6px] rounded-full"
        style={{ background: m.dot }}
      />
      {m.label}
    </span>
  );
}
