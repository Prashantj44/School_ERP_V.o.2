import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import {
  CalendarCheck,
  CheckSquare,
  FileText,
  Clock,
  Briefcase,
  Megaphone,
  PlusCircle,
  Package,
  CheckCircle2,
} from 'lucide-react';

export const StaffDashboard: React.FC = () => {
  const { currentUser, setActiveView, addToast } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Staff Portal: {currentUser.name}
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Attendance logging, assigned service tickets, leaves, and institutional notices.
          </p>
        </div>

        <button
          onClick={() => {
            addToast('Punched In', 'Biometric timestamp recorded at 08:24 AM.', 'success');
          }}
          className="min-h-[42px] sm:min-h-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 rounded-xl shadow-xs transition-colors"
        >
          <Clock className="w-4 h-4" />
          <span>Biometric Clock-In</span>
        </button>
      </div>

      {/* MOBILE QUICK ACTIONS */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Clock In / Out"
          subtitle="Record timestamp"
          icon={Clock}
          color="emerald"
          onClick={() => {
            addToast('Biometric Stamp', 'Punch registered: 08:24 AM.', 'success');
          }}
        />
        <QuickAction
          title="Log Work Ticket"
          subtitle="Campus repair"
          icon={PlusCircle}
          color="blue"
          onClick={() => {
            addToast('New Ticket', 'Opening facility work order request form...', 'info');
          }}
        />
        <QuickAction
          title="Inventory Stock"
          subtitle="Check Bay skus"
          icon={Package}
          color="purple"
          onClick={() => setActiveView('inventory')}
        />
        <QuickAction
          title="Apply Leave"
          subtitle="14 PTO days"
          icon={Briefcase}
          color="amber"
          onClick={() => {
            addToast('Leave Request', 'Staff PTO portal ready.', 'info');
          }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <StatCard
          title="Monthly Attendance"
          value="100%"
          subtitle="22 / 22 work days clocked"
          trend={{ value: 'Perfect record', isPositive: true }}
          icon={CalendarCheck}
        />
        <StatCard
          title="Assigned Tasks"
          value="4 Open"
          subtitle="Campus maintenance & supplies"
          badge="In Progress"
          icon={CheckSquare}
        />
        <StatCard
          title="Leave Balance"
          value="14 Days"
          subtitle="Annual PTO remaining"
          icon={Briefcase}
        />
        <StatCard
          title="Inventory Items"
          value="128 Skus"
          subtitle="Stocked in Science Bay"
          icon={FileText}
          onClick={() => setActiveView('inventory')}
        />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          Today's Operational Task Checklist
        </h3>
        <div className="space-y-2.5 text-xs">
          {[
            { task: 'Replenish Grade 10 Science Lab reagents (Hydrochloric Acid)', status: 'Pending', priority: 'High' },
            { task: 'Inspect Bus 4 rear emergency door sensor', status: 'Completed', priority: 'Urgent' },
            { task: 'Distribute Term 2 answer booklets to Examination Wing', status: 'Pending', priority: 'Medium' },
          ].map((t, idx) => (
            <div
              key={idx}
              className="p-3 sm:p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/30"
            >
              <label className="flex items-center gap-3 cursor-pointer min-h-[36px] flex-1">
                <input
                  type="checkbox"
                  defaultChecked={t.status === 'Completed'}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer shrink-0"
                  onChange={() => addToast('Task Status', `Updated: ${t.task}`, 'info')}
                />
                <span className={`font-semibold text-xs sm:text-sm ${t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900 dark:text-white'}`}>
                  {t.task}
                </span>
              </label>
              <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${t.priority === 'Urgent' ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}>
                {t.priority}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
