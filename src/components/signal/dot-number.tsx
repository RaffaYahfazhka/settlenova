'use client';

import { motion } from 'framer-motion';
import { ease, theme } from '@/config/theme';

// A 5 x 7 grid per character. A "1" is a lit dot.
const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '10000', '11110', '00001', '00001', '11110'],
  '6': ['01110', '10000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00001', '01110'],
  '+': ['00000', '00100', '00100', '11111', '00100', '00100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  '.': ['00', '00', '00', '00', '00', '00', '01'],
  ',': ['00', '00', '00', '00', '00', '01', '10'],
  '%': ['11001', '11010', '00010', '00100', '01000', '01011', '10011'],
  ':': ['00', '01', '00', '00', '00', '01', '00'],
};

export type DotSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const DOT: Record<DotSize, { d: number; gap: number; space: number }> = {
  xs: { d: 3.2, gap: 1.4, space: 5 },
  sm: { d: 4, gap: 1.8, space: 6 },
  md: { d: 5.5, gap: 2.2, space: 8 },
  lg: { d: 7, gap: 2.8, space: 10 },
  xl: { d: 9, gap: 3.4, space: 12 },
};

/** A number rendered as an animated 5x7 dot matrix. Every lit dot illuminates sequentially. */
export function DotNumber({
  value,
  size = 'md',
  color = theme.ink,
  shown = true,
  reduce = false,
  delay = 0,
}: {
  value: string;
  size?: DotSize;
  color?: string;
  shown?: boolean;
  reduce?: boolean;
  delay?: number;
}) {
  const { d, gap, space } = DOT[size];
  let lit = 0;

  return (
    <span
      className="inline-flex items-end"
      style={{ gap: space }}
      role="img"
      aria-label={value}
    >
      {[...value].map((ch, gi) => {
        const rows = GLYPHS[ch];
        if (!rows) return null;
        const cols = rows[0].length;
        return (
          <span
            key={gi}
            aria-hidden
            className="grid"
            style={{
              gridTemplateColumns: `repeat(${cols}, ${d}px)`,
              gridTemplateRows: `repeat(7, ${d}px)`,
              gap,
            }}
          >
            {rows.flatMap((row, ri) =>
              [...row].map((cell, ci) => {
                if (cell !== '1') {
                  return <span key={`${ri}-${ci}`} style={{ width: d, height: d }} />;
                }
                const step = lit++;
                return (
                  <motion.span
                    key={`${ri}-${ci}`}
                    className="rounded-full"
                    style={{ width: d, height: d, background: color }}
                    initial={reduce ? false : { opacity: 0, scale: 0.2 }}
                    animate={shown ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.2 }}
                    transition={{
                      duration: 0.3,
                      ease,
                      delay: reduce ? 0 : delay + step * 0.008,
                    }}
                  />
                );
              }),
            )}
          </span>
        );
      })}
    </span>
  );
}
