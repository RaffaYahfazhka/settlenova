import { initialCases, summary } from '@/features/reconciliation/data';
import { SettlementSignalBoard } from '@/containers/dashboard/settlement-signal-board';

export function HomeContainer() {
  return <SettlementSignalBoard cases={initialCases} summary={summary} />;
}
