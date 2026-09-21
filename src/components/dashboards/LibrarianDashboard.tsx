import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import {
  Library,
  BookOpen,
  AlertTriangle,
  Clock,
  PlusCircle,
  CheckCircle2,
  Search,
  ScanBarcode,
  RotateCcw,
  Send,
} from 'lucide-react';

export const LibrarianDashboard: React.FC = () => {
  const { setActiveView, addToast } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Library Catalog & Circulation Desk
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Resource circulation, overdue recovery, and book catalog inventory.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView('library')}
            className="min-h-[42px] sm:min-h-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Circulate / Issue Book</span>
          </button>
        </div>
      </div>

      {/* MOBILE QUICK ACTIONS */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Scan & Issue"
          subtitle="ISBN / Barcode reader"
          icon={ScanBarcode}
          color="blue"
          onClick={() => {
            setActiveView('library');
            addToast('Barcode Scanner', 'Ready to scan student badge & book barcode.', 'info');
          }}
        />
        <QuickAction
          title="Return Check-in"
          subtitle="Process drop-box"
          icon={RotateCcw}
          color="emerald"
          onClick={() => setActiveView('library')}
        />
        <QuickAction
          title="Search Catalog"
          subtitle="14,280 titles"
          icon={Search}
          color="purple"
          onClick={() => setActiveView('library')}
        />
        <QuickAction
          title="Overdue Notices"
          subtitle="18 overdue loans"
          icon={Send}
          badge="18 Overdue"
          color="amber"
          onClick={() => {
            addToast('Overdue Alerts', 'Sent automated return reminders to 18 borrowers.', 'info');
          }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <StatCard
          title="Total Catalog Titles"
          value="14,280"
          subtitle="9,400 physical copies"
          icon={Library}
        />
        <StatCard
          title="Currently Borrowed"
          value="482 Books"
          subtitle="Issued across K-12"
          trend={{ value: 'In circulation', isPositive: true }}
          icon={BookOpen}
        />
        <StatCard
          title="Overdue Returns"
          value="18 Books"
          subtitle="Notifications sent"
          trend={{ value: '3 fines due', isPositive: false }}
          icon={AlertTriangle}
        />
        <StatCard
          title="Active Reservations"
          value="34 Holds"
          subtitle="Queue for reference texts"
          icon={Clock}
        />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Recent Circulation Transactions
          </h3>
          <button
            onClick={() => setActiveView('library')}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            Manage Catalog
          </button>
        </div>

        <div className="space-y-2.5 text-xs">
          {[
            { book: 'Concepts of Physics (Vol 1)', student: 'Rahul Sharma (10-A)', date: 'Due Sep 28', status: 'Issued' },
            { book: 'To Kill a Mockingbird', student: 'Aarav Patel (9-B)', date: 'Returned Today', status: 'Returned' },
            { book: 'Organic Chemistry Reactions', student: 'Priya Sharma (12-S)', date: 'Overdue by 2 days', status: 'Overdue' },
          ].map((item, idx) => (
            <div
              key={idx}
              className="p-3 sm:p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/30"
            >
              <div className="min-w-0">
                <p className="font-bold text-slate-900 dark:text-white truncate">{item.book}</p>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] truncate">{item.student} • {item.date}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                  item.status === 'Overdue'
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    : item.status === 'Returned'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300'
                }`}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
