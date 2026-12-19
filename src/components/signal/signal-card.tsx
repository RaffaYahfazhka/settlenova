'use client';

import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ease, GRAIN, theme } from '@/config/theme';

/**
 * Editorial bento card with optional fine grain, layered media/mesh ground,
 * and subtle spring hover/tap micro-interaction.
 */
export function SignalCard({
  background,
  media,
  grain = false,
  dark = false,
  interactive = true,
  className = '',
  delay = 0,
  shown = true,
  reduce = false,
  children,
}: {
  background: string;
  media?: ReactNode;
  grain?: boolean;
  dark?: boolean;
  interactive?: boolean;
  className?: string;
  delay?: number;
  shown?: boolean;
  reduce?: boolean;
  children: ReactNode;
}) {
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 18 }}
      animate={shown ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      whileHover={
        !reduce && interactive
          ? { y: -3, transition: { type: 'spring', stiffness: 420, damping: 28 } }
          : undefined
      }
      transition={{ duration: 0.7, ease, delay: reduce ? 0 : delay }}
      className={`relative isolate overflow-hidden rounded-[30px] p-5 transition-shadow duration-300 hover:shadow-[0_18px_40px_rgba(23,23,21,0.08)] md:rounded-[38px] md:p-6 ${className}`}
      style={{ background, color: dark ? '#fff' : theme.ink }}
    >
      {media}
      {grain && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            backgroundImage: GRAIN,
            backgroundSize: '90px 90px',
            mixBlendMode: 'soft-light',
            opacity: 0.5,
          }}
        />
      )}
      <div className="relative z-[2] flex h-full flex-col">{children}</div>
    </motion.article>
  );
}
