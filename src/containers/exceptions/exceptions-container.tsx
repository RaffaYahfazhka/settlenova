import { getSettlementSnapshot } from '@/server/settlements/queries';
import { ReconciliationTerminal } from '@/containers/dashboard/reconciliation-terminal';
export async function ExceptionsContainer(){const s=await getSettlementSnapshot();return <ReconciliationTerminal initialCases={s.cases.filter(c=>c.status==='review'||c.status==='problem')} initialAudit={s.audit} summary={s.summary}/>;}
