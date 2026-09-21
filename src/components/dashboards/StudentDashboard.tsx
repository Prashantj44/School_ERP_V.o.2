import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import { MobileTabs } from '../common/MobileTabs';
import { DashboardHero } from '../common/DashboardHero';
import {
  CalendarCheck,
  CalendarDays,
  FileSpreadsheet,
  Award,
  CreditCard,
  BookOpen,
  Clock,
  CheckCircle2,
  AlertCircle,
  Megaphone,
  UploadCloud,
  Bus,
} from 'lucide-react';

export const StudentDashboard: React.FC = () => {
  const { currentUser, setActiveView } = useAuth();
  const [mobileTab, setMobileTab] = useState<'schedule' | 'homework' | 'stats'>('schedule');

  return (
    <div className="space-y-6">
      {/* Student Dashboard Hero */}
      <DashboardHero
        illustrationType="student"
        badgeText="Student Portal"
        subtitle="Enrolled in Class 10-A • Student ID: STD-2025-0101"
        quickStats={[
          { label: 'Attendance', value: '96.2% (Eligible)' },
          { label: 'Rank', value: '#3 in Class 10-A' },
          { label: 'Term Fees', value: 'Fully Paid' },
        ]}
        actionButton={{
          label: 'Submit Pending Homework',
          icon: UploadCloud,
          onClick: () => setActiveView('assignments'),
        }}
      />

      {/* MOBILE FIRST QUICK ACTIONS */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="My Timetable"
          subtitle="View 4 classes today"
          icon={Clock}
          color="blue"
          onClick={() => setActiveView('timetable')}
        />
        <QuickAction
          title="Submit Homework"
          subtitle="2 assignments pending"
          icon={UploadCloud}
          badge="Due"
          color="amber"
          onClick={() => setActiveView('assignments')}
        />
        <QuickAction
          title="Report Card"
          subtitle="Term 1 grades & GPA"
          icon={Award}
          color="purple"
          onClick={() => setActiveView('exams')}
        />
        <QuickAction
          title="School Bus"
          subtitle="Track route ETA"
          icon={Bus}
          color="emerald"
          onClick={() => setActiveView('transport')}
        />
      </div>

      {/* MOBILE TABS */}
      <div className="sm:hidden">
        <MobileTabs
          activeTab={mobileTab}
          onChange={(tab) => setMobileTab(tab as any)}
          tabs={[
            { id: 'schedule', label: 'Schedule (4)' },
            { id: 'homework', label: 'Assignments', badge: '2' },
            { id: 'stats', label: 'Overview' },
          ]}
        />
      </div>

      {/* KPI Cards Grid with Educational Categories */}
      <div className={`${mobileTab === 'stats' ? 'block' : 'hidden sm:block'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Overall Attendance"
            value="96.2%"
            category="attendance"
            subtitle="112 of 116 sessions attended"
            trend={{ value: 'Eligible for finals', isPositive: true }}
            icon={CalendarCheck}
            progress={96.2}
            onClick={() => setActiveView('attendance')}
          />
          <StatCard
            title="GPA / Academic Average"
            value="92.4%"
            category="exams"
            subtitle="Rank 3 in Class 10-A"
            trend={{ value: 'Distinction', isPositive: true }}
            icon={Award}
            progress={92.4}
            onClick={() => setActiveView('exams')}
          />
          <StatCard
            title="Assignments Due"
            value="2 Pending"
            category="alerts"
            subtitle="Physics Lab & Math Problems"
            badge="Due soon"
            icon={FileSpreadsheet}
            onClick={() => setActiveView('assignments')}
          />
          <StatCard
            title="Term Fee Status"
            value="Cleared"
            category="finance"
            subtitle="No outstanding balance"
            trend={{ value: 'Paid in full', isPositive: true }}
            icon={CreditCard}
            progress={100}
            onClick={() => setActiveView('fees')}
          />
        </div>
      </div>

      {/* Schedule & Due Assignments Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule */}
        <div className={`lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs ${mobileTab === 'schedule' ? 'block' : 'hidden sm:block'}`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Today's Class Schedule
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Class 10-A • Room 302
              </p>
            </div>
            <button
              onClick={() => setActiveView('timetable')}
              className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline"
            >
              Weekly Schedule →
            </button>
          </div>

          <div className="space-y-3">
            {[
              { time: '08:30 - 09:15 AM', subject: 'English Literature', teacher: 'Ms. Sunita Roy', room: 'Room 302' },
              { time: '09:15 - 10:00 AM', subject: 'Mathematics (Algebra)', teacher: 'Dr. Meera Iyer', room: 'Room 302' },
              { time: '10:15 - 11:00 AM', subject: 'Physics (Optics Lab)', teacher: 'Prof. Rajesh Nair', room: 'Science Lab 2' },
              { time: '11:45 - 12:30 PM', subject: 'Computer Science', teacher: 'Mr. Arvind Gupta', room: 'Computer Lab A' },
            ].map((slot, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
                    {slot.time}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {slot.subject}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {slot.teacher} • {slot.room}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Assignments & Books */}
        <div className={`space-y-6 ${mobileTab === 'homework' ? 'block' : 'hidden sm:block'}`}>
          {/* Active Homework */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Pending Homework
              </h4>
              <button
                onClick={() => setActiveView('assignments')}
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold"
              >
                View all
              </button>
            </div>
            <div className="space-y-3">
              <div
                onClick={() => setActiveView('assignments')}
                className="p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-blue-300 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white mb-1">
                  <span>Quadratic Formula Worksheet</span>
                  <span className="text-[10px] text-rose-600 dark:text-rose-400 font-bold px-2 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40">Tomorrow</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Mathematics • Exercises 4.1 to 4.4
                </p>
              </div>

              <div
                onClick={() => setActiveView('assignments')}
                className="p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800 hover:border-blue-300 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white mb-1">
                  <span>Ray Optics Lab Journal</span>
                  <span className="text-[10px] text-amber-600 dark:text-amber-400 font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40">In 3 days</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Physics • Refraction index measurement write-up
                </p>
              </div>
            </div>
          </div>

          {/* Library Books Issued */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Borrowed Library Books</span>
              </h4>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                  Concepts of Physics (Vol 1)
                </span>
                <span className="text-[11px] font-mono text-slate-400">Due Sep 28</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="font-bold text-slate-800 dark:text-slate-200 truncate">
                  To Kill a Mockingbird
                </span>
                <span className="text-[11px] font-mono text-slate-400">Due Oct 02</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
