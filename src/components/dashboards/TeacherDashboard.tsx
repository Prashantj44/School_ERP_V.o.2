import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import { MobileTabs } from '../common/MobileTabs';
import { DashboardHero } from '../common/DashboardHero';
import {
  CalendarCheck,
  FileCheck,
  Clock,
  Award,
  BookOpen,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  MessageSquare,
  Users,
} from 'lucide-react';

export const TeacherDashboard: React.FC = () => {
  const { currentUser, setActiveView, addToast } = useAuth();
  const [mobileTab, setMobileTab] = useState<'schedule' | 'tasks' | 'stats'>('schedule');

  return (
    <div className="space-y-6">
      {/* Modern Teacher Dashboard Hero */}
      <DashboardHero
        illustrationType="teacher"
        badgeText="Faculty Classroom Portal"
        subtitle="You have 4 lecture periods and 2 assignments awaiting grading today."
        quickStats={[
          { label: 'Periods Today', value: '4 Classes' },
          { label: 'Next Lecture', value: '09:00 AM (Class 10-A)' },
          { label: 'Pending Grading', value: '24 Papers' },
        ]}
        actionButton={{
          label: 'Mark Class 10-A Roll Call',
          icon: CalendarCheck,
          onClick: () => setActiveView('attendance'),
        }}
      />

      {/* Quick Teacher Actions (Desktop) */}
      <div className="hidden sm:flex flex-wrap items-center gap-2.5 p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider pl-1 pr-2">
          Classroom Actions:
        </span>
        <button
          onClick={() => setActiveView('attendance')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          <span>Mark Attendance</span>
        </button>
        <button
          onClick={() => setActiveView('assignments')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>Create Assignment</span>
        </button>
        <button
          onClick={() => setActiveView('exams')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
        >
          <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
          <span>Enter Marks</span>
        </button>
      </div>

      {/* MOBILE FIRST QUICK ACTIONS (< sm screens) */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Take Roll Call"
          subtitle="Class 10-A Pending"
          icon={CalendarCheck}
          badge="Urgent"
          color="emerald"
          onClick={() => setActiveView('attendance')}
        />
        <QuickAction
          title="New Assignment"
          subtitle="Create homework"
          icon={PlusCircle}
          color="blue"
          onClick={() => setActiveView('assignments')}
        />
        <QuickAction
          title="Grade Papers"
          subtitle="24 submissions"
          icon={FileCheck}
          color="amber"
          onClick={() => setActiveView('assignments')}
        />
        <QuickAction
          title="Enter Marks"
          subtitle="Unit Test 2"
          icon={Award}
          color="purple"
          onClick={() => setActiveView('exams')}
        />
      </div>

      {/* MOBILE TABS */}
      <div className="sm:hidden">
        <MobileTabs
          activeTab={mobileTab}
          onChange={(tab) => setMobileTab(tab as any)}
          tabs={[
            { id: 'schedule', label: 'Classes (4)' },
            { id: 'tasks', label: 'Tasks & Pending', badge: '2' },
            { id: 'stats', label: 'Performance' },
          ]}
        />
      </div>

      {/* STAT CARDS */}
      <div className={`${mobileTab === 'stats' ? 'block' : 'hidden sm:block'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Today's Classes"
            value="4 Periods"
            category="students"
            subtitle="Next: Class 10-A Math (09:00 AM)"
            icon={Clock}
            onClick={() => setActiveView('timetable')}
          />
          <StatCard
            title="Attendance Status"
            value="1 Pending"
            category="alerts"
            subtitle="Class 10-A morning roll call"
            badge="Urgent"
            icon={CalendarCheck}
            onClick={() => setActiveView('attendance')}
          />
          <StatCard
            title="Pending Submissions"
            value="24"
            category="exams"
            subtitle="Quadratic Equations Homework"
            trend={{ value: 'Due tomorrow', isPositive: false }}
            icon={FileCheck}
            onClick={() => setActiveView('assignments')}
          />
          <StatCard
            title="Class Average"
            value="87.4%"
            category="attendance"
            subtitle="Unit Test 1 performance"
            trend={{ value: '+3.2%', isPositive: true }}
            icon={Award}
            progress={87.4}
            onClick={() => setActiveView('exams')}
          />
        </div>
      </div>

      {/* SCHEDULE & WORK CONTENT */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Classes Timetable (Desktop or Mobile 'schedule' tab) */}
        <div className={`lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xs ${mobileTab === 'schedule' ? 'block' : 'hidden sm:block'}`}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Today's Lecture Schedule
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Friday, Academic Term 1
              </p>
            </div>
            <button
              onClick={() => setActiveView('timetable')}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-bold"
            >
              Full Timetable →
            </button>
          </div>

          <div className="space-y-3">
            {[
              { time: '09:00 - 09:45 AM', subject: 'Mathematics (Algebra)', class: 'Class 10-A', room: 'Room 302', status: 'In Progress' },
              { time: '10:00 - 10:45 AM', subject: 'Mathematics (Geometry)', class: 'Class 9-B', room: 'Room 204', status: 'Upcoming' },
              { time: '11:15 - 12:00 PM', subject: 'Doubt Clearing & Lab', class: 'Class 10-A', room: 'Math Lab B', status: 'Upcoming' },
              { time: '01:30 - 02:15 PM', subject: 'Advanced Calculus', class: 'Class 12-S', room: 'Lecture Hall 1', status: 'Upcoming' },
            ].map((lec, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 gap-3"
              >
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-slate-700 dark:text-slate-300 shrink-0">
                    {lec.time}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                      {lec.subject}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {lec.class} • {lec.room}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200/60 dark:border-slate-700/60">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                      lec.status === 'In Progress'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800'
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                    }`}
                  >
                    {lec.status}
                  </span>
                  <button
                    onClick={() => setActiveView('attendance')}
                    className="px-3 py-1.5 rounded-xl text-xs text-blue-600 dark:text-blue-400 font-bold border border-blue-200 dark:border-blue-900 hover:bg-blue-50 dark:hover:bg-blue-950 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    Take Roll Call
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actionable Tasks & Attendance Alert */}
        <div className={`space-y-6 ${mobileTab === 'tasks' ? 'block' : 'hidden sm:block'}`}>
          {/* Urgent Roll Call Card */}
          <div className="bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 rounded-2xl p-5 shadow-xs">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300 shrink-0">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                  Morning Roll Call Pending
                </h4>
                <p className="text-xs text-amber-800/80 dark:text-amber-300/80 mt-1 leading-relaxed">
                  Class 10-A has not submitted today's roster. Academic office closes verification at 10:00 AM.
                </p>
                <button
                  onClick={() => setActiveView('attendance')}
                  className="mt-3.5 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 active:bg-amber-800 rounded-xl transition-all shadow-xs cursor-pointer"
                >
                  <CalendarCheck className="w-4 h-4" />
                  <span>Launch 10-A Roll Call</span>
                </button>
              </div>
            </div>
          </div>

          {/* Pending Evaluations */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs">
            <div className="flex items-center justify-between mb-4 pb-2.5 border-b border-slate-100 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Pending Evaluations
              </h4>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                2 Batches
              </span>
            </div>
            <div className="space-y-3">
              <div
                onClick={() => setActiveView('assignments')}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 hover:border-blue-300 cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-start">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Math HW: Quadratic Equations
                  </p>
                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    18/34 Graded
                  </span>
                </div>
                <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-amber-500 h-1.5 rounded-full" style={{ width: '53%' }} />
                </div>
              </div>

              <div
                onClick={() => setActiveView('assignments')}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-700/60 hover:border-blue-300 cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-start">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Class 9-B Geometry Term Quiz
                  </p>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    30/32 Graded
                  </span>
                </div>
                <div className="mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '93%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
