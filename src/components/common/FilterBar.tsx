import React, { useState } from 'react';
import { Filter, X, RotateCcw } from 'lucide-react';
import { BottomSheet } from './BottomSheet';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  id: string;
  label: string;
  options: FilterOption[];
  selectedValue: string;
  onChange: (value: string) => void;
}

interface FilterBarProps {
  filters: FilterConfig[];
  onReset?: () => void;
  className?: string;
}

export const FilterBar: React.FC<FilterBarProps> = ({ filters, onReset, className = '' }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const activeCount = filters.filter((f) => f.selectedValue && f.selectedValue !== 'all').length;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Desktop Inline Filters */}
      <div className="hidden md:flex items-center gap-2 flex-wrap">
        {filters.map((filter) => (
          <div key={filter.id} className="flex items-center gap-1.5 text-xs">
            <label className="font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              {filter.label}:
            </label>
            <select
              value={filter.selectedValue}
              onChange={(e) => filter.onChange(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-200 focus:ring-1 focus:ring-blue-500 focus:outline-hidden cursor-pointer"
            >
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}

        {activeCount > 0 && onReset && (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg font-medium transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Mobile / Tablet Filter Button */}
      <div className="md:hidden">
        <button
          onClick={() => setMobileDrawerOpen(true)}
          className={`min-h-[44px] px-3.5 py-2 inline-flex items-center gap-2 text-xs font-bold rounded-lg border transition-colors ${
            activeCount > 0
              ? 'bg-blue-50 dark:bg-blue-950/50 border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
          }`}
        >
          <Filter className="w-4 h-4" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
              {activeCount}
            </span>
          )}
        </button>

        {/* Mobile Filter Bottom Sheet */}
        <BottomSheet
          isOpen={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          title="Filter Records"
          subtitle={`${activeCount} active filter${activeCount === 1 ? '' : 's'}`}
          footer={
            <div className="flex items-center gap-3">
              {onReset && (
                <button
                  onClick={() => {
                    onReset();
                    setMobileDrawerOpen(false);
                  }}
                  className="w-1/2 min-h-[44px] py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 active:bg-slate-100 dark:active:bg-slate-800"
                >
                  Reset All
                </button>
              )}
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-blue-600 active:bg-blue-700 text-white text-xs font-bold shadow-xs"
              >
                Apply Filters
              </button>
            </div>
          }
        >
          <div className="space-y-4">
            {filters.map((filter) => (
              <div key={filter.id} className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  {filter.label}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {filter.options.map((opt) => {
                    const isSelected = filter.selectedValue === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => filter.onChange(opt.value)}
                        className={`min-h-[44px] px-3 py-2 text-xs font-medium rounded-xl border text-left truncate transition-colors ${
                          isSelected
                            ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-2xs'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </BottomSheet>
      </div>
    </div>
  );
};
