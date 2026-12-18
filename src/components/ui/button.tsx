import { cn } from '@/lib/utils';
import type { ButtonHTMLAttributes } from 'react';
export function Button({className,...props}:ButtonHTMLAttributes<HTMLButtonElement>){return <button className={cn('min-h-11 rounded-full px-4 py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4621A] disabled:opacity-50',className)} {...props}/>;}
