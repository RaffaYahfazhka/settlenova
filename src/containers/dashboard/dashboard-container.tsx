import { ReconciliationTerminal } from './reconciliation-terminal';
import { getSettlementSnapshot } from '@/server/settlements/queries';

export async function DashboardContainer() {
  const snap = await getSettlementSnapshot();
  return <ReconciliationTerminal initialCases={snap.cases} initialAudit={snap.audit} summary={snap.summary} />;
}
