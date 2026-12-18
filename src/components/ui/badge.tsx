import { statusMeta } from '@/config/status';
import type { SettlementStatus } from '@/types/settlement';
export function StatusBadge({status}:{status:SettlementStatus}){const m=statusMeta[status];return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-bold ${m.className}`}>{m.label}</span>;}
