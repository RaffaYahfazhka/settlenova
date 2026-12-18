import { DashboardContainer } from '@/containers/dashboard/dashboard-container';
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <DashboardContainer initialQuery={q ?? ''} />;
}
