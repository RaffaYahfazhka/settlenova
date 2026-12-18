import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';
export function Card({className,...props}:HTMLAttributes<HTMLDivElement>){return <div className={cn('rounded-3xl border border-[#2A1A0E]/10 bg-white p-5 shadow-[0_10px_30px_rgba(42,26,14,0.06)]',className)} {...props}/>;}
