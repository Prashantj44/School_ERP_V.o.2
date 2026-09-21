import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import { ChartCard } from '../common/ChartCard';
import { MobileTabs } from '../common/MobileTabs';
import { MobileDataCard } from '../common/MobileDataCard';
import { ActivityFeed } from '../common/ActivityFeed';
import { DashboardHero } from '../common/DashboardHero';
import {
  Users,
  GraduationCap,
  Briefcase,
  CalendarCheck,
  CreditCard,
  AlertCircle,
  FileCheck2,
  PlusCircle,
  Clock,
  FileText,
  Megaphone,
  BarChart2,
  ArrowUpRight,
  TrendingUp,
  Bus,
  CheckCircle2,
  ShieldCheck,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const ENROLLMENT_TREND = [
  { year: '2021', students: 540 },
  { year: '2022', students: 595 },
  { year: '2023', students: 640 },
  { year: '2024', students: 680 },
  { year: '2025', students: 710 },
];

const ATTENDANCE_WEEK = [
  { day: 'Mon', rate: 95.8 },
  { day: 'Tue', rate: 96.2 },
  { day: 'Wed', rate: 94.5 },
  { day: 'Thu', rate: 95.9 },
  { day: 'Fri', rate: 94.6 },
];

const RECENT_ACTIVITIES = [
  {
    id: 'act-1',
    user: 'Robert Vance',
    role: 'Principal',
    action: 'published mid-term examination timetable',
    target: 'Grade 10 & 12',
    timestamp: '15 mins ago',
  },
  {
    id: 'act-2',
    user: 'Deepa Krishnan',
    role: 'Teacher',
    action: 'submitted daily roll call',
    target: 'Class 10-A (32/34 Present)',
    timestamp: '35 mins ago',
  },
  {
    id: 'act-3',
    user: 'Stripe Gateway',
    role: 'Finance Bot',
    action: 'reconciled online payment #TXN-9842',
    target: '$1,250.00',
    timestamp: '1 hour ago',
  },
  {
    id: 'act-4',
    user: 'Michael Davis',
    role: 'Driver',
    action: 'completed morning pick-up route',
    target: 'Bus Route 4',
    timestamp: '2 hours ago',
  },
];

export const AdminDashboard: React.FC = () => {
  const { setActiveView, currentUser, addToast, campus } = useAuth();
  const [mobileTab, setMobileTab] = useState<'overview' | 'analytics' | 'approvals'>('overview');

  return (
    <div className="space-y-6">
      {/* Modern Education Hero Banner */}
      <DashboardHero
        illustrationType="campus"
        badgeText="Institutional Executive"
        quickStats={[
          { label: 'Active Students', value: '710' },
          { label: 'Today Attendance', value: '94.6%' },
          { label: 'System Health', value: '100% Operational' },
        ]}
        actionButton={{
          label: 'Enroll New Student',
          icon: PlusCircle,
          onClick: () => setActiveView('students'),
        }}
      />

      {/* Desktop Quick Actions Row */}
      <div className="hidden sm:flex flex-wrap items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1 pr-2">
          Actions:
        </span>
        <button
          onClick={() => setActiveView('students')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>Add Student</span>
        </button>
        <button
          onClick={() => setActiveView('attendance')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
        >
          <CalendarCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Mark Attendance</span>
        </button>
        <button
          onClick={() => setActiveView('communication')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
        >
          <Megaphone className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
          <span>Create Notice</span>
        </button>
        <button
          onClick={() => setActiveView('fees')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
        >
          <CreditCard className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          <span>Collect Fee</span>
        </button>
      </div>

      {/* MOBILE FIRST QUICK ACTIONS (< sm screens) */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Mark Roll Call"
          subtitle="Daily classroom attendance"
          icon={CalendarCheck}
          badge="Live"
          color="emerald"
          onClick={() => setActiveView('attendance')}
        />
        <QuickAction
          title="Enroll Student"
          subtitle="Registration pipeline"
          icon={PlusCircle}
          color="blue"
          onClick={() => setActiveView('students')}
        />
        <QuickAction
          title="Receive Fee"
          subtitle="Record cash or online"
          icon={CreditCard}
          color="amber"
          onClick={() => setActiveView('fees')}
        />
        <QuickAction
          title="Post Notice"
          subtitle="SMS & app circular"
          icon={Megaphone}
          color="purple"
          onClick={() => setActiveView('communication')}
        />
      </div>

      {/* MOBILE TABS */}
      <div className="sm:hidden">
        <MobileTabs
          activeTab={mobileTab}
          onChange={(tab) => setMobileTab(tab as any)}
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'analytics', label: 'Analytics' },
            { id: 'approvals', label: 'Tasks (3)', badge: '3' },
          ]}
        />
      </div>

      {/* TAB 1: OVERVIEW */}
      <div className={`space-y-6 ${mobileTab === 'overview' ? 'block' : 'hidden sm:block'}`}>
        {/* KPI Stat Cards Grid with distinct Educational Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Students"
            value="710"
            category="students"
            subtitle="Active enrollment 2025-26"
            trend={{ value: '+4.8%', isPositive: true }}
            icon={Users}
            progress={94}
            onClick={() => setActiveView('students')}
          />
          <StatCard
            title="Faculty & Teachers"
            value="48"
            category="neutral"
            subtitle="100% faculty staffed"
            icon={GraduationCap}
            progress={100}
            onClick={() => setActiveView('students')}
          />
          <StatCard
            title="Attendance Today"
            value="94.6%"
            category="attendance"
            subtitle="672 of 710 present"
            trend={{ value: '+0.8% vs yesterday', isPositive: true }}
            icon={CalendarCheck}
            progress={94.6}
            onClick={() => setActiveView('attendance')}
          />
          <StatCard
            title="Fee Realization"
            value="$3.28M"
            category="finance"
            subtitle="88.4% of annual target"
            trend={{ value: 'On track', isPositive: true }}
            icon={CreditCard}
            progress={88.4}
            onClick={() => setActiveView('fees')}
          />
          <StatCard
            title="Outstanding Fees"
            value="$685K"
            category="alerts"
            subtitle="38 overdue accounts"
            trend={{ value: 'Action required', isPositive: false }}
            icon={AlertCircle}
            progress={22}
            onClick={() => setActiveView('fees')}
          />
          <StatCard
            title="Pending Approvals"
            value="7"
            category="exams"
            subtitle="Admissions & duty leave"
            badge="Urgent"
            icon={FileCheck2}
            onClick={() => setActiveView('admissions')}
          />
          <StatCard
            title="Transport Fleet"
            value="92.5%"
            category="fleet"
            subtitle="4 core bus routes active"
            trend={{ value: 'GPS Live', isPositive: true }}
            icon={Bus}
            progress={92.5}
            onClick={() => setActiveView('transport')}
          />
          <StatCard
            title="Operational Staff"
            value="26"
            category="neutral"
            subtitle="Logistics & security"
            icon={Briefcase}
            progress={100}
          />
        </div>
      </div>

      {/* TAB 2: ANALYTICS */}
      <div className={`space-y-6 ${mobileTab === 'analytics' ? 'block' : 'hidden sm:block'}`}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Chart 1: Enrollment Trend */}
          <ChartCard
            title="Student Enrollment Trend"
            subtitle="5-Year Institutional Expansion"
            className="lg:col-span-2"
          >
            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={ENROLLMENT_TREND}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="enrollmentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="year" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[500, 750]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none',
                      boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="students"
                    stroke="#2563eb"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#enrollmentGrad)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Chart 2: Attendance by Weekday */}
          <ChartCard
            title="Attendance Reliability"
            subtitle="Current Academic Week Average"
          >
            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={ATTENDANCE_WEEK}
                  margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} domain={[90, 100]} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderRadius: '12px',
                      color: '#fff',
                      border: 'none',
                    }}
                  />
                  <Bar dataKey="rate" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* TAB 3 / BOTTOM SECTION: RECENT ACTIVITIES & APPROVALS */}
      <div className={`grid grid-cols-1 lg:grid-cols-3 gap-6 ${mobileTab === 'approvals' ? 'block' : 'hidden sm:grid'}`}>
        <div className="lg:col-span-2">
          <ActivityFeed
            title="Institutional Audit Log & Live Feed"
            activities={RECENT_ACTIVITIES}
            onViewAll={() => setActiveView('audit_logs')}
          />
        </div>

        {/* Quick Pending Approvals Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Executive Approvals</span>
              </h3>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                3 Pending
              </span>
            </div>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800/60">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Grade 11 STEM Lab Requisition
                  </span>
                  <span className="text-[10px] text-slate-400">Today</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Requested by Dr. S. Rao • $1,420
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800/60">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Staff Leave: 3 Days Maternity
                  </span>
                  <span className="text-[10px] text-slate-400">Yesterday</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Applicant: Sarah Jenkins (Art Dept)
                </p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-800/60">
                <div className="flex justify-between items-start">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Annual Sports Equipment Procurement
                  </span>
                  <span className="text-[10px] text-slate-400">2 days ago</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Applicant: Coach David Miller • $850
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveView('audit_logs')}
            className="w-full mt-4 min-h-[42px] py-2.5 px-4 text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60 active:scale-[0.99] rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>Review All Pending Approvals & Tasks</span>
          </button>
        </div>
      </div>
    </div>
  );
};
