import React from 'react';
import { LucideIcon } from 'lucide-react';

export interface QuickActionProps {
  label?: string;
  title?: string;
  description?: string;
  subtitle?: string;
  icon: LucideIcon;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'accent' | 'outline';
  badge?: string | number;
  color?: string;
  className?: string;
}

export const QuickAction: React.FC<QuickActionProps> = ({
  label,
  title,
  description,
  subtitle,
  icon: Icon,
  onClick,
  variant = 'secondary',
  badge,
  color,
  className = '',
}) => {
  const displayTitle = label || title || '';
  const displaySubtitle = description || subtitle || '';

  const getColorClasses = () => {
    if (color === 'blue') return 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400';
    if (color === 'emerald') return 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400';
    if (color === 'purple') return 'bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400';
    if (color === 'amber') return 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400';
    if (color === 'rose') return 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400';
    if (color === 'cyan') return 'bg-cyan-50 dark:bg-cyan-950/50 text-cyan-600 dark:text-cyan-400';
    if (color === 'indigo') return 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400';
    return variant === 'primary' ? 'bg-blue-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';
  };

  const variantStyles = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600 shadow-xs',
    secondary: 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200/80 dark:border-slate-800 shadow-2xs',
    accent: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 hover:bg-indigo-100/50',
    outline: 'bg-transparent border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
  }[variant];

  return (
    <button
      onClick={onClick}
      className={`min-h-[44px] sm:min-h-[50px] p-3 rounded-xl border flex items-center gap-3 text-left transition-all active:scale-[0.98] ${variantStyles} ${className}`}
    >
      <div className={`p-2 rounded-lg shrink-0 ${getColorClasses()}`}>
        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-xs sm:text-sm font-bold truncate">{displayTitle}</span>
          {badge !== undefined && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              {badge}
            </span>
          )}
        </div>
        {displaySubtitle && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
            {displaySubtitle}
          </p>
        )}
      </div>
    </button>
  );
};
