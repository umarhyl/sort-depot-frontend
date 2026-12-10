import type { ReactNode } from 'react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { Input } from '../ui/FormControls';

interface MasterFilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  searchAriaLabel: string;
  countLabel: string;
  searchClassName?: string;
  children?: ReactNode;
}

export function MasterFilterBar({
  search,
  onSearchChange,
  searchPlaceholder,
  searchAriaLabel,
  countLabel,
  searchClassName = 'w-full sm:max-w-xs',
  children,
}: MasterFilterBarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule bg-inset/50 px-4 py-3 sm:px-5">
      <div className="flex flex-1 flex-wrap items-center gap-2.5">
        <div className={`relative ${searchClassName}`}>
          <MagnifyingGlass
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <Input
            aria-label={searchAriaLabel}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9"
          />
        </div>
        {children}
      </div>
      <span className="whitespace-nowrap font-mono text-xs text-ink-muted tabular-nums-strict">
        {countLabel}
      </span>
    </div>
  );
}
