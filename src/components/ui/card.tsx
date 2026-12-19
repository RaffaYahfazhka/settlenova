import { cn } from '@/lib/utils';
import type { HTMLAttributes } from 'react';

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-[30px] bg-card p-5 text-ink md:rounded-[38px] md:p-6',
        className,
      )}
      {...props}
    />
  );
}
