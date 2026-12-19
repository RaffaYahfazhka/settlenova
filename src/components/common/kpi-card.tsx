import { theme } from '@/config/theme';

export function KpiCard({
  label,
  value,
  note,
  dotColor = theme.acid,
}: {
  label: string;
  value: string;
  note: string;
  dotColor?: string;
}) {
  return (
    <div
      className="flex h-full flex-col justify-between gap-4 rounded-[24px] p-5 md:rounded-[29px]"
      style={{ background: theme.cell }}
    >
      <div className="flex items-center justify-between gap-3">
        <p
          className="font-sans text-[12px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: theme.muted }}
        >
          {label}
        </p>
        <span
          aria-hidden
          className="block h-[7px] w-[7px] rounded-full"
          style={{ background: dotColor }}
        />
      </div>
      <div>
        <p className="font-display text-[26px] font-medium tracking-[-0.03em] text-ink tabular-nums">
          {value}
        </p>
        <p className="mt-1.5 font-sans text-[12.5px] leading-[1.45]" style={{ color: theme.soft }}>
          {note}
        </p>
      </div>
    </div>
  );
}
