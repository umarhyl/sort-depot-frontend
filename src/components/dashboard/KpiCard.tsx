import type { ReactNode } from 'react';
import { SkeletonBlock } from '../ui/StateBlocks';

export type KpiTone = 'emerald' | 'teal' | 'sky' | 'amber';

interface KpiCardProps {
  label: string;
  value: string;
  subtitle?: string;
  icon: ReactNode;
  tone?: KpiTone;
  badge?: ReactNode;
}

const iconToneClasses: Record<KpiTone, string> = {
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
  teal: 'bg-teal-50 text-teal-700 border-teal-200/70',
  sky: 'bg-sky-50 text-sky-700 border-sky-200/70',
  amber: 'bg-amber-50 text-amber-700 border-amber-200/70',
};

export function KpiCard({
  label,
  value,
  subtitle,
  icon,
  tone = 'emerald',
  badge,
}: KpiCardProps) {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-500">{label}</span>
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${iconToneClasses[tone]}`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="font-display text-2xl font-bold tracking-tight text-slate-900 tabular-nums-strict">
          {value}
        </p>
        {badge}
      </div>

      {subtitle && <p className="mt-1.5 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}

export function KpiCardSkeleton() {
  return (
    <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <SkeletonBlock className="h-3.5 w-24" />
        <SkeletonBlock className="h-9 w-9 rounded-lg" />
      </div>
      <SkeletonBlock className="mt-4 h-7 w-32" />
      <SkeletonBlock className="mt-2.5 h-3 w-40" />
    </div>
  );
}
