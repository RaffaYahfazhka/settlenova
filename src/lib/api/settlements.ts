import { initialCases, initialAudit, summary } from '@/features/reconciliation/data';
export async function getSimulationSnapshot(){return {cases:initialCases,audit:initialAudit,summary,backend:'simulation' as const};}
