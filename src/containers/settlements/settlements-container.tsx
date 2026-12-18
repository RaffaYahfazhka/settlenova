import { getSettlementSnapshot } from '@/server/settlements/queries';
import { ReconciliationTerminal } from '@/containers/dashboard/reconciliation-terminal';
export async function SettlementsContainer(){const s=await getSettlementSnapshot();return <ReconciliationTerminal initialCases={s.cases} initialAudit={s.audit} summary={s.summary}/>;}
