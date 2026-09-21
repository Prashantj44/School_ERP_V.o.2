import React from 'react';
import { Clock, ShieldCheck, User, ArrowRight } from 'lucide-react';

export interface ActivityItem {
  id: string;
  user: string;
  userAvatar?: string;
  role?: string;
  action: string;
  target?: string;
  timestamp: string;
  category?: 'academic' | 'finance' | 'system' | 'security';
}

interface ActivityFeedProps {
  activities: ActivityItem[];
  title?: string;
  onViewAll?: () => void;
  className?: string;
}

export const ActivityFeed: React.FC<ActivityFeedProps> = ({
  activities,
  title = 'Recent Activities',
  onViewAll,
  className = '',
}) => {
  return (
    <div
      className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs ${className}`}
    >
      <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Clock className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>{title}</span>
        </h3>
        {onViewAll && (
          <button
            onClick={onViewAll}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline min-h-[44px] flex items-center"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </button>
        )}
      </div>

      <div className="space-y-3.5">
        {activities.map((act) => (
          <div key={act.id} className="flex items-start gap-3 text-xs">
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
              {act.userAvatar ? (
                <img src={act.userAvatar} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              ) : (
                <User className="w-4 h-4 text-slate-500" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-slate-800 dark:text-slate-200">
                <span className="font-bold text-slate-900 dark:text-white">{act.user}</span>{' '}
                <span className="text-slate-600 dark:text-slate-400">{act.action}</span>{' '}
                {act.target && (
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{act.target}</span>
                )}
              </p>
              <div className="flex items-center gap-2 mt-0.5 text-[11px] text-slate-400">
                <span>{act.timestamp}</span>
                {act.role && <span>• {act.role}</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
