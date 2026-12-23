import { AttentionLevel } from '../types/sies';

interface LevelIndicatorProps {
  level: AttentionLevel;
  showSuffix?: boolean;
}

const STYLES: Record<
  AttentionLevel,
  { wrapper: string; marker: string; label: string }
> = {
  High: {
    wrapper: 'text-red-700 bg-red-50 border-red-200/80',
    marker: 'bg-red-600',
    label: 'High',
  },
  Moderate: {
    wrapper: 'text-amber-800 bg-amber-50 border-amber-200/80',
    marker: 'bg-amber-600',
    label: 'Moderate',
  },
  Low: {
    wrapper: 'text-emerald-800 bg-emerald-50 border-emerald-200/80',
    marker: 'bg-emerald-600',
    label: 'Low',
  },
};

export function LevelIndicator({ level, showSuffix = false }: LevelIndicatorProps) {
  const s = STYLES[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded border whitespace-nowrap shrink-0 ${s.wrapper}`}
    >
      <span className={`w-1.5 h-1.5 rounded-[1px] shrink-0 ${s.marker}`} aria-hidden="true" />
      <span>{showSuffix ? `${s.label} attention` : s.label}</span>
    </span>
  );
}
