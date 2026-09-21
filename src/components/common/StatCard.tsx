import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

export type StatCategory = 'students' | 'attendance' | 'exams' | 'finance' | 'alerts' | 'fleet' | 'neutral';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  category?: StatCategory;
  trend?: {
    value: string | number;
    isPositive?: boolean;
    label?: string;
  };
  icon?: LucideIcon;
  badge?: string;
  progress?: number; // 0-100 percentage
  onClick?: () => void;
  className?: string;
}

const CATEGORY_STYLES: Record<
  StatCategory,
  {
    iconBg: string;
    iconColor: string;
    accentBorder: string;
    glowBg: string;
    progressBar: string;
  }
> = {
  students: {
    iconBg: 'bg-blue-100/90 dark:bg-blue-950/80',
    iconColor: 'text-blue-600 dark:text-blue-400',
    accentBorder: 'hover:border-blue-300 dark:hover:border-blue-700',
    glowBg: 'from-blue-500/5',
    progressBar: 'bg-blue-600 dark:bg-blue-400',
  },
  attendance: {
    iconBg: 'bg-emerald-100/90 dark:bg-emerald-950/80',
    iconColor: 'text-emerald-600 dark:text-emerald-400',
    accentBorder: 'hover:border-emerald-300 dark:hover:border-emerald-700',
    glowBg: 'from-emerald-500/5',
    progressBar: 'bg-emerald-600 dark:bg-emerald-400',
  },
  exams: {
    iconBg: 'bg-violet-100/90 dark:bg-violet-950/80',
    iconColor: 'text-violet-600 dark:text-violet-400',
    accentBorder: 'hover:border-violet-300 dark:hover:border-violet-700',
    glowBg: 'from-violet-500/5',
    progressBar: 'bg-violet-600 dark:bg-violet-400',
  },
  finance: {
    iconBg: 'bg-cyan-100/90 dark:bg-cyan-950/80',
    iconColor: 'text-cyan-600 dark:text-cyan-400',
    accentBorder: 'hover:border-cyan-300 dark:hover:border-cyan-700',
    glowBg: 'from-cyan-500/5',
    progressBar: 'bg-cyan-600 dark:bg-cyan-400',
  },
  alerts: {
    iconBg: 'bg-amber-100/90 dark:bg-amber-950/80',
    iconColor: 'text-amber-600 dark:text-amber-400',
    accentBorder: 'hover:border-amber-300 dark:hover:border-amber-700',
    glowBg: 'from-amber-500/5',
    progressBar: 'bg-amber-500 dark:bg-amber-400',
  },
  fleet: {
    iconBg: 'bg-indigo-100/90 dark:bg-indigo-950/80',
    iconColor: 'text-indigo-600 dark:text-indigo-400',
    accentBorder: 'hover:border-indigo-300 dark:hover:border-indigo-700',
    glowBg: 'from-indigo-500/5',
    progressBar: 'bg-indigo-600 dark:bg-indigo-400',
  },
  neutral: {
    iconBg: 'bg-slate-100 dark:bg-slate-800',
    iconColor: 'text-slate-600 dark:text-slate-300',
    accentBorder: 'hover:border-slate-300 dark:hover:border-slate-700',
    glowBg: 'from-slate-500/5',
    progressBar: 'bg-slate-600 dark:bg-slate-400',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  category = 'neutral',
  trend,
  icon: Icon,
  badge,
  progress,
  onClick,
  className = '',
}) => {
  const styles = CATEGORY_STYLES[category] || CATEGORY_STYLES.neutral;

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.15, ease: 'easeOut' }}
      onClick={onClick}
      className={`group relative overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-200 ${
        styles.accentBorder
      } ${onClick ? 'cursor-pointer active:scale-[0.99]' : ''} ${className}`}
    >
      {/* Subtle hover gradient wash */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${styles.glowBg} to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          {title}
        </span>
        <div className="flex items-center gap-1.5">
          {badge && (
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700">
              {badge}
            </span>
          )}
          {Icon && (
            <div
              className={`p-2 rounded-xl ${styles.iconBg} ${styles.iconColor} transition-transform duration-200 group-hover:scale-105`}
            >
              <Icon className="w-4 h-4" />
            </div>
          )}
        </div>
      </div>

      <div className="relative z-10 mt-3 flex items-baseline justify-between gap-2">
        <span className="text-2xl lg:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          <AnimatedCounter value={value} />
        </span>
      </div>

      {progress !== undefined && (
        <div className="relative z-10 mt-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className={`h-full rounded-full ${styles.progressBar}`}
          />
        </div>
      )}

      {(subtitle || trend) && (
        <div className="relative z-10 mt-2.5 flex items-center justify-between gap-2 text-xs">
          {trend ? (
            <span
              className={`inline-flex items-center gap-1 font-semibold px-1.5 py-0.5 rounded-md ${
                trend.isPositive !== false
                  ? 'text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400'
                  : 'text-rose-700 bg-rose-50 dark:bg-rose-950/60 dark:text-rose-400'
              }`}
            >
              {trend.isPositive !== false ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
              {trend.value}
            </span>
          ) : (
            <span />
          )}
          {subtitle && (
            <span className="text-slate-500 dark:text-slate-400 truncate text-[11px]">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
};
