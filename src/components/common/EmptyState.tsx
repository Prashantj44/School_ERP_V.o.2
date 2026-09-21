import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon, FolderSearch, AlertTriangle, RefreshCw, Plus } from 'lucide-react';
import { EducationalIllustration, IllustrationType } from './EducationalIllustration';

export const EmptyState: React.FC<{
  icon?: LucideIcon;
  illustrationType?: IllustrationType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}> = ({
  icon: Icon,
  illustrationType,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center shadow-xs ${className}`}
    >
      {illustrationType ? (
        <div className="mb-5 flex items-center justify-center">
          <EducationalIllustration type={illustrationType} size="md" />
        </div>
      ) : Icon ? (
        <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5 border border-blue-100 dark:border-blue-900/50">
          <Icon className="w-7 h-7" />
        </div>
      ) : (
        <div className="mb-5 flex items-center justify-center">
          <EducationalIllustration type="empty-assignments" size="md" />
        </div>
      )}

      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5 tracking-tight">
        {title}
      </h3>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mb-6 leading-relaxed">
        {description}
      </p>

      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-xl shadow-xs transition-all active:scale-98 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{actionLabel}</span>
        </button>
      )}
    </motion.div>
  );
};

export const LoadingSkeleton: React.FC<{
  type?: 'table' | 'cards' | 'profile' | 'chart';
}> = ({ type = 'cards' }) => {
  if (type === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-32 bg-slate-200/70 dark:bg-slate-800/60 rounded-2xl border border-slate-200/50 dark:border-slate-800/50"
          />
        ))}
      </div>
    );
  }

  if (type === 'table') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 animate-pulse space-y-4 shadow-xs">
        <div className="h-9 bg-slate-200/70 dark:bg-slate-800 rounded-xl w-1/4" />
        <div className="space-y-2.5 pt-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-12 bg-slate-100 dark:bg-slate-800/40 rounded-xl"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-72 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6 flex flex-col justify-end animate-pulse shadow-xs">
      <div className="h-6 bg-slate-200/70 dark:bg-slate-800 rounded-lg w-1/3 mb-6" />
      <div className="h-44 bg-slate-100 dark:bg-slate-800/50 rounded-xl" />
    </div>
  );
};

export const ErrorState: React.FC<{
  title?: string;
  message?: string;
  onRetry?: () => void;
}> = ({
  title = 'Service Connection Paused',
  message = 'An unexpected error occurred while communicating with the central ERP service.',
  onRetry,
}) => {
  return (
    <div className="bg-rose-50/70 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 text-center flex flex-col items-center">
      <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400 flex items-center justify-center mb-3">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h4 className="text-sm sm:text-base font-bold text-rose-900 dark:text-rose-200 mb-1">
        {title}
      </h4>
      <p className="text-xs sm:text-sm text-rose-700 dark:text-rose-400 max-w-md mb-4 leading-relaxed">
        {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-800 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors shadow-2xs cursor-pointer active:scale-98"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Operation</span>
        </button>
      )}
    </div>
  );
};
