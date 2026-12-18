import { Card } from '@/components/ui/card';
export function KpiCard({label,value,note}:{label:string;value:string;note:string}){return <Card><p className='text-xs font-bold uppercase tracking-wide text-[#2A1A0E]/60'>{label}</p><p className='mt-2 font-mono text-2xl font-bold tabular-nums text-[#2A1A0E]'>{value}</p><p className='mt-1 text-sm text-[#2A1A0E]/70'>{note}</p></Card>;}
