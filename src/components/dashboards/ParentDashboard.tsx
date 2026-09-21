import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import { MobileTabs } from '../common/MobileTabs';
import { DashboardHero } from '../common/DashboardHero';
import {
  Users,
  CalendarCheck,
  CreditCard,
  Award,
  Bus,
  FileSpreadsheet,
  MessageSquare,
  PhoneCall,
  CheckCircle2,
  Clock,
  Send,
  Navigation,
} from 'lucide-react';

interface ChildProfile {
  id: string;
  name: string;
  class: string;
  rollNo: string;
  attendance: string;
  feesDue: number;
  busRoute: string;
  teacher: string;
  gpa: string;
  avatar: string;
}

const CHILDREN: ChildProfile[] = [
  {
    id: 'STD-001',
    name: 'Rahul Sharma',
    class: 'Class 10-A',
    rollNo: '24',
    attendance: '96.2%',
    feesDue: 0,
    busRoute: 'Route 4 (Indiranagar Line) - Bus KA-01-EA-9021',
    teacher: 'Dr. Meera Iyer (Mathematics)',
    gpa: '92.4%',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
  },
  {
    id: 'STD-002',
    name: 'Priya Sharma',
    class: 'Class 7-B',
    rollNo: '14',
    attendance: '98.0%',
    feesDue: 12500,
    busRoute: 'Route 4 (Indiranagar Line) - Bus KA-01-EA-9021',
    teacher: 'Mr. Arvind Gupta (Science)',
    gpa: '95.1%',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
  },
];

export const ParentDashboard: React.FC = () => {
  const { setActiveView, addToast } = useAuth();
  const [selectedChildIndex, setSelectedChildIndex] = useState(0);
  const [mobileTab, setMobileTab] = useState<'academics' | 'fees' | 'transport'>('academics');
  const child = CHILDREN[selectedChildIndex];

  return (
    <div className="space-y-6">
      {/* Parent Dashboard Hero */}
      <DashboardHero
        illustrationType="parent"
        badgeText="Parent Portal"
        title={`Ward Progress: ${child.name}`}
        subtitle={`Enrolled in ${child.class} • Class Roll #${child.rollNo} • Mentor: ${child.teacher}`}
        quickStats={[
          { label: 'Attendance', value: child.attendance },
          { label: 'Grade Average', value: child.gpa },
          { label: 'Fee Status', value: child.feesDue === 0 ? 'Fully Paid' : `$${child.feesDue.toLocaleString()} Due` },
        ]}
        actionButton={{
          label: 'Track School Bus Live',
          icon: Navigation,
          onClick: () => setActiveView('transport'),
        }}
      />

      {/* Child Switcher Ribbon */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-3.5">
          <img
            src={child.avatar}
            alt={child.name}
            referrerPolicy="no-referrer"
            className="w-12 h-12 rounded-full object-cover border-2 border-blue-600 shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white truncate">
                {child.name}
              </h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0">
                {child.class}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              Class Teacher: {child.teacher}
            </p>
          </div>
        </div>

        {/* Child Selector Tabs */}
        <div className="flex items-center gap-2 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100 dark:border-slate-800">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider shrink-0">
            Select Child:
          </span>
          <div className="flex items-center rounded-xl border border-slate-200 dark:border-slate-700 p-1 bg-slate-100 dark:bg-slate-800/60 w-full sm:w-auto">
            {CHILDREN.map((c, idx) => (
              <button
                key={c.id}
                onClick={() => setSelectedChildIndex(idx)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                  idx === selectedChildIndex
                    ? 'bg-white dark:bg-slate-900 text-blue-600 dark:text-blue-400 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span>{c.name.split(' ')[0]}</span>
                <span className="text-[10px] opacity-75">({c.class.split(' ')[1]})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* MOBILE QUICK ACTIONS */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Track School Bus"
          subtitle="Route 4 • ETA 12 mins"
          icon={Navigation}
          badge="Live GPS"
          color="emerald"
          onClick={() => setActiveView('transport')}
        />
        <QuickAction
          title={child.feesDue > 0 ? `Pay $${child.feesDue}` : 'Fee Receipts'}
          subtitle={child.feesDue > 0 ? 'Term 2 Tuition Due' : 'All Dues Paid'}
          icon={CreditCard}
          badge={child.feesDue > 0 ? 'Due' : undefined}
          color={child.feesDue > 0 ? 'amber' : 'blue'}
          onClick={() => setActiveView('fees')}
        />
        <QuickAction
          title="Attendance Record"
          subtitle={`${child.attendance} overall`}
          icon={CalendarCheck}
          color="purple"
          onClick={() => setActiveView('attendance')}
        />
        <QuickAction
          title="Message Teacher"
          subtitle={child.teacher.split(' ')[0]}
          icon={MessageSquare}
          color="blue"
          onClick={() => setActiveView('communication')}
        />
      </div>

      {/* MOBILE TABS */}
      <div className="sm:hidden">
        <MobileTabs
          activeTab={mobileTab}
          onChange={(tab) => setMobileTab(tab as any)}
          tabs={[
            { id: 'academics', label: 'Academics & Exams' },
            { id: 'fees', label: 'Fees & Invoices', badge: child.feesDue > 0 ? '1' : undefined },
            { id: 'transport', label: 'Bus & Route' },
          ]}
        />
      </div>

      {/* KPI Cards Grid with Educational Categories */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Attendance Rate"
          value={child.attendance}
          category="attendance"
          subtitle="Meets all academic quotas"
          trend={{ value: 'Eligible', isPositive: true }}
          icon={CalendarCheck}
          progress={96.2}
          onClick={() => setActiveView('attendance')}
        />
        <StatCard
          title="Academic Score"
          value={child.gpa}
          category="exams"
          subtitle="Class ranking: Top 5%"
          trend={{ value: 'Grade A+', isPositive: true }}
          icon={Award}
          progress={92.4}
          onClick={() => setActiveView('exams')}
        />
        <StatCard
          title="Tuition Fees"
          value={child.feesDue === 0 ? 'Cleared' : `$${child.feesDue.toLocaleString()}`}
          category={child.feesDue === 0 ? 'finance' : 'alerts'}
          subtitle={child.feesDue === 0 ? 'No outstanding invoices' : 'Pending Term 2 dues'}
          badge={child.feesDue === 0 ? 'Paid' : 'Due'}
          icon={CreditCard}
          progress={child.feesDue === 0 ? 100 : 40}
          onClick={() => setActiveView('fees')}
        />
        <StatCard
          title="School Transit"
          value="Route 4"
          category="fleet"
          subtitle="Live Indiranagar Line"
          trend={{ value: 'On Time', isPositive: true }}
          icon={Bus}
          progress={100}
          onClick={() => setActiveView('transport')}
        />
      </div>

      {/* Detail Modules Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Academic & Homework Overview */}
        <div className={`lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs ${mobileTab === 'academics' ? 'block' : 'hidden sm:block'}`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Upcoming Exams & Academic Milestones
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Academic progress for {child.name}
              </p>
            </div>
            <button
              onClick={() => setActiveView('assignments')}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              All Assignments →
            </button>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Upcoming Exam
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  Mathematics Mid-Term Assessment
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Oct 14, 2026 • 100 Marks • Chapters 1 to 5
                </p>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 shrink-0">
                In 2 weeks
              </span>
            </div>

            <div className="p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Latest Result Published
                </span>
                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                  Physics Optics Practicals
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Scored 48/50 (96%) • Remarks: Exemplary experiment setup
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                Grade A+
              </span>
            </div>
          </div>
        </div>

        {/* Quick Contact & Pay Actions */}
        <div className={`space-y-6 ${mobileTab === 'fees' || mobileTab === 'transport' ? 'block' : 'hidden sm:block'}`}>
          {/* Fee Payment Box */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              School Fee Portal
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              {child.feesDue === 0
                ? 'All school dues for this academic term are cleared.'
                : `Pending balance of $${child.feesDue.toLocaleString()} for Term 2 tuition & laboratory fees.`}
            </p>
            {child.feesDue > 0 ? (
              <button
                onClick={() => {
                  setActiveView('fees');
                  addToast('Payment Gateway', 'Redirecting to secure ERP payment checkout...', 'info');
                }}
                className="w-full py-2.5 px-3 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Pay School Fees (${child.feesDue.toLocaleString()})</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveView('fees')}
                className="w-full py-2.5 px-3 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Download Invoices & Receipts</span>
              </button>
            )}
          </div>

          {/* Teacher Communication */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
              Class Teacher Connect
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              Direct communication line with {child.teacher}.
            </p>
            <button
              onClick={() => setActiveView('communication')}
              className="w-full py-2.5 px-3 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200 dark:border-blue-900 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-4 h-4" />
              <span>Send Message to Teacher</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
