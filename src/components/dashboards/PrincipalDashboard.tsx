import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import { MobileTabs } from '../common/MobileTabs';
import { ChartCard } from '../common/ChartCard';
import { DashboardHero } from '../common/DashboardHero';
import {
  Users,
  Award,
  CalendarCheck,
  CreditCard,
  Briefcase,
  AlertTriangle,
  TrendingUp,
  FileCheck,
  ArrowRight,
  Megaphone,
  BarChart2,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const CLASS_PERFORMANCE = [
  { grade: 'Class 6', avg: 89.2, attendance: 96.1 },
  { grade: 'Class 7', avg: 87.5, attendance: 95.8 },
  { grade: 'Class 8', avg: 84.1, attendance: 94.2 },
  { grade: 'Class 9', avg: 82.0, attendance: 93.9 },
  { grade: 'Class 10', avg: 88.6, attendance: 95.5 },
  { grade: 'Class 11', avg: 85.3, attendance: 92.8 },
  { grade: 'Class 12', avg: 89.9, attendance: 94.6 },
];

export const PrincipalDashboard: React.FC = () => {
  const { setActiveView, addToast } = useAuth();
  const [mobileTab, setMobileTab] = useState<'overview' | 'benchmarks' | 'actions'>('overview');

  return (
    <div className="space-y-6">
      {/* Principal Dashboard Hero */}
      <DashboardHero
        illustrationType="principal"
        badgeText="Institutional Office"
        title="Campus Leadership Overview"
        subtitle="Academic health, organizational performance, and compliance metrics across all grades."
        quickStats={[
          { label: 'Campus Attendance', value: '95.4%' },
          { label: 'Academic Index', value: '86.8% GPA' },
          { label: 'Accreditation', value: 'A++ (98.4/100)' },
        ]}
        actionButton={{
          label: 'Review Pending Approvals (5)',
          icon: FileCheck,
          onClick: () => setActiveView('admissions'),
        }}
      />

      {/* MOBILE FIRST QUICK ACTIONS */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Sign Approvals"
          subtitle="5 transfers pending"
          icon={FileCheck}
          badge="Urgent"
          color="amber"
          onClick={() => setActiveView('admissions')}
        />
        <QuickAction
          title="School Notice"
          subtitle="Broadcast circular"
          icon={Megaphone}
          color="purple"
          onClick={() => setActiveView('communication')}
        />
        <QuickAction
          title="Daily Roll Call"
          subtitle="Campus at 95.4%"
          icon={CalendarCheck}
          color="emerald"
          onClick={() => setActiveView('attendance')}
        />
        <QuickAction
          title="Executive Reports"
          subtitle="Audit & analytics"
          icon={BarChart2}
          color="blue"
          onClick={() => setActiveView('reports')}
        />
      </div>

      {/* MOBILE TABS */}
      <div className="sm:hidden">
        <MobileTabs
          activeTab={mobileTab}
          onChange={(tab) => setMobileTab(tab as any)}
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'benchmarks', label: 'Academic Matrix' },
            { id: 'actions', label: 'Action Desk', badge: '5' },
          ]}
        />
      </div>

      {/* KPI Cards */}
      <div className={`${mobileTab === 'overview' ? 'block' : 'hidden sm:block'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Student Enrollment"
            value="710"
            category="students"
            subtitle="98.6% campus capacity"
            trend={{ value: '+4.8% YoY', isPositive: true }}
            icon={Users}
            progress={98.6}
            onClick={() => setActiveView('students')}
          />
          <StatCard
            title="Campus Attendance"
            value="95.4%"
            category="attendance"
            subtitle="Daily average across K-12"
            trend={{ value: 'Target >95%', isPositive: true }}
            icon={CalendarCheck}
            progress={95.4}
            onClick={() => setActiveView('attendance')}
          />
          <StatCard
            title="Institutional GPA"
            value="86.8%"
            category="exams"
            subtitle="Term 1 benchmark exams"
            trend={{ value: '+2.1% vs last term', isPositive: true }}
            icon={Award}
            progress={86.8}
            onClick={() => setActiveView('exams')}
          />
          <StatCard
            title="Faculty Presence"
            value="46 / 48"
            category="neutral"
            subtitle="2 on approved duty leave"
            trend={{ value: 'All classes covered', isPositive: true }}
            icon={Briefcase}
            progress={95.8}
          />
        </div>
      </div>

      {/* Academic Benchmarks & Class Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className={`lg:col-span-2 ${mobileTab === 'benchmarks' ? 'block' : 'hidden sm:block'}`}>
          <ChartCard
            title="Grade-wise Academic & Attendance Matrix"
            subtitle="Correlation between attendance and test results"
            actionLabel="Detailed Analytics"
            onActionClick={() => setActiveView('reports')}
          >
            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={CLASS_PERFORMANCE} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="grade" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[70, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderRadius: '12px',
                      border: 'none',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="avg" name="Academic Average %" fill="#2563eb" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="attendance" name="Attendance Rate %" fill="#10b981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Executive Alerts & Approvals */}
        <div className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between ${mobileTab === 'actions' ? 'block' : 'hidden sm:flex'}`}>
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Executive Action Desk</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                5 Pending
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Items requiring principal signature or verification
            </p>

            <div className="space-y-3 text-xs">
              <div className="p-3.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900">
                <p className="font-bold text-amber-900 dark:text-amber-200">
                  Grade 11 Admission Verification (5)
                </p>
                <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                  Awaiting principal endorsement on transfer certificates
                </p>
                <button
                  onClick={() => setActiveView('admissions')}
                  className="mt-2.5 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Review Dossiers</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
                <p className="font-bold text-slate-900 dark:text-white">
                  State Board Inspection Readiness
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  State Education Board audit scheduled for next month
                </p>
                <button
                  onClick={() => setActiveView('reports')}
                  className="mt-2.5 px-3 py-1.5 rounded-lg text-xs font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900 inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Compliance Checklist</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 flex items-center justify-between">
            <span>Accreditation Status:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">A++ (98.4/100)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
