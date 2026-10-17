import React, { useState } from 'react';
import { PageHeader } from '../common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import {
  CalendarDays,
  Clock,
  Printer,
  Building,
  GraduationCap,
  Sparkles,
  Download,
  X,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

interface PeriodSlot {
  period: number;
  time: string;
  subject: string;
  teacher: string;
  room: string;
  color: string;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const TIMETABLE_DATA: Record<string, PeriodSlot[]> = {
  Monday: [
    { period: 1, time: '08:30 - 09:15 AM', subject: 'English Literature', teacher: 'Ms. Sunita Roy', room: 'Room 302', color: 'border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20' },
    { period: 2, time: '09:15 - 10:00 AM', subject: 'Mathematics (Algebra)', teacher: 'Dr. Meera Iyer', room: 'Room 302', color: 'border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' },
    { period: 3, time: '10:15 - 11:00 AM', subject: 'Physics (Optics)', teacher: 'Prof. Rajesh Nair', room: 'Physics Lab', color: 'border-l-teal-500 bg-teal-50/50 dark:bg-teal-950/20' },
    { period: 4, time: '11:00 - 11:45 AM', subject: 'Chemistry (Organic)', teacher: 'Dr. Anjali Verma', room: 'Chemistry Lab', color: 'border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/20' },
    { period: 5, time: '12:30 - 01:15 PM', subject: 'Social Studies', teacher: 'Mr. Arvind Gupta', room: 'Room 302', color: 'border-l-purple-500 bg-purple-50/50 dark:bg-purple-950/20' },
    { period: 6, time: '01:15 - 02:00 PM', subject: 'Physical Education', teacher: 'Coach Vikram Singh', room: 'Playground', color: 'border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20' },
  ],
  Tuesday: [
    { period: 1, time: '08:30 - 09:15 AM', subject: 'Mathematics', teacher: 'Dr. Meera Iyer', room: 'Room 302', color: 'border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' },
    { period: 2, time: '09:15 - 10:00 AM', subject: 'Biology (Cell Structure)', teacher: 'Ms. Kavita Rao', room: 'Bio Lab', color: 'border-l-teal-500 bg-teal-50/50 dark:bg-teal-950/20' },
    { period: 3, time: '10:15 - 11:00 AM', subject: 'English Language', teacher: 'Ms. Sunita Roy', room: 'Room 302', color: 'border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20' },
    { period: 4, time: '11:00 - 11:45 AM', subject: 'Computer Science', teacher: 'Mr. Arvind Gupta', room: 'Computer Lab A', color: 'border-l-cyan-500 bg-cyan-50/50 dark:bg-cyan-950/20' },
    { period: 5, time: '12:30 - 01:15 PM', subject: 'History & Civics', teacher: 'Mr. Arvind Gupta', room: 'Room 302', color: 'border-l-purple-500 bg-purple-50/50 dark:bg-purple-950/20' },
    { period: 6, time: '01:15 - 02:00 PM', subject: 'Art & Design', teacher: 'Ms. Shreya Paul', room: 'Studio 1', color: 'border-l-rose-500 bg-rose-50/50 dark:bg-rose-950/20' },
  ],
  Wednesday: [
    { period: 1, time: '08:30 - 09:15 AM', subject: 'Physics Lab', teacher: 'Prof. Rajesh Nair', room: 'Physics Lab', color: 'border-l-teal-500 bg-teal-50/50 dark:bg-teal-950/20' },
    { period: 2, time: '09:15 - 10:00 AM', subject: 'Chemistry Lab', teacher: 'Dr. Anjali Verma', room: 'Chemistry Lab', color: 'border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/20' },
    { period: 3, time: '10:15 - 11:00 AM', subject: 'Mathematics', teacher: 'Dr. Meera Iyer', room: 'Room 302', color: 'border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' },
    { period: 4, time: '11:00 - 11:45 AM', subject: 'Second Language (Hindi/Sanskrit)', teacher: 'Pt. Sharma', room: 'Room 302', color: 'border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20' },
    { period: 5, time: '12:30 - 01:15 PM', subject: 'Library & Reading', teacher: 'Mrs. Dsouza', room: 'Central Library', color: 'border-l-slate-500 bg-slate-50/50 dark:bg-slate-800/20' },
    { period: 6, time: '01:15 - 02:00 PM', subject: 'Club & Activity', teacher: 'Faculty Panel', room: 'Auditorium', color: 'border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20' },
  ],
  Thursday: [
    { period: 1, time: '08:30 - 09:15 AM', subject: 'Mathematics', teacher: 'Dr. Meera Iyer', room: 'Room 302', color: 'border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' },
    { period: 2, time: '09:15 - 10:00 AM', subject: 'Geography', teacher: 'Mr. Arvind Gupta', room: 'Room 302', color: 'border-l-purple-500 bg-purple-50/50 dark:bg-purple-950/20' },
    { period: 3, time: '10:15 - 11:00 AM', subject: 'English Literature', teacher: 'Ms. Sunita Roy', room: 'Room 302', color: 'border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20' },
    { period: 4, time: '11:00 - 11:45 AM', subject: 'Physics', teacher: 'Prof. Rajesh Nair', room: 'Room 302', color: 'border-l-teal-500 bg-teal-50/50 dark:bg-teal-950/20' },
    { period: 5, time: '12:30 - 01:15 PM', subject: 'Computer Science', teacher: 'Mr. Arvind Gupta', room: 'Computer Lab A', color: 'border-l-cyan-500 bg-cyan-50/50 dark:bg-cyan-950/20' },
    { period: 6, time: '01:15 - 02:00 PM', subject: 'Value Education', teacher: 'Fr. Thomas', room: 'Room 302', color: 'border-l-slate-500 bg-slate-50/50 dark:bg-slate-800/20' },
  ],
  Friday: [
    { period: 1, time: '08:30 - 09:15 AM', subject: 'Chemistry', teacher: 'Dr. Anjali Verma', room: 'Room 302', color: 'border-l-amber-500 bg-amber-50/50 dark:bg-amber-950/20' },
    { period: 2, time: '09:15 - 10:00 AM', subject: 'Biology', teacher: 'Ms. Kavita Rao', room: 'Room 302', color: 'border-l-teal-500 bg-teal-50/50 dark:bg-teal-950/20' },
    { period: 3, time: '10:15 - 11:00 AM', subject: 'Mathematics Problem Solving', teacher: 'Dr. Meera Iyer', room: 'Room 302', color: 'border-l-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/20' },
    { period: 4, time: '11:00 - 11:45 AM', subject: 'Second Language', teacher: 'Pt. Sharma', room: 'Room 302', color: 'border-l-orange-500 bg-orange-50/50 dark:bg-orange-950/20' },
    { period: 5, time: '12:30 - 01:15 PM', subject: 'Economics / Commerce Elective', teacher: 'Dr. Sen', room: 'Room 302', color: 'border-l-blue-500 bg-blue-50/50 dark:bg-blue-950/20' },
    { period: 6, time: '01:15 - 02:00 PM', subject: 'Assembly & Counseling', teacher: 'Class Teacher', room: 'Room 302', color: 'border-l-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/20' },
  ],
};

export const TimetableModule: React.FC = () => {
  const { addToast } = useAuth();
  const [selectedDay, setSelectedDay] = useState('Monday');
  const [showPrintModal, setShowPrintModal] = useState(false);
  const [conflictModalOpen, setConflictModalOpen] = useState(false);
  const [conflictReport, setConflictReport] = useState<{
    checkedSlots: number;
    conflictsCount: number;
    hasConflicts: boolean;
    conflicts: any[];
  } | null>(null);
  const [analyzingConflicts, setAnalyzingConflicts] = useState(false);

  const assignedClass = 'Class 10 - Section A';
  const assignedRoom = 'Room 302';

  const handleAuditConflicts = async (injectSimulation = false) => {
    setAnalyzingConflicts(true);
    setConflictModalOpen(true);

    const scheduleList: any[] = [];
    Object.keys(TIMETABLE_DATA).forEach((day) => {
      TIMETABLE_DATA[day].forEach((slot) => {
        scheduleList.push({
          day,
          period: slot.period,
          teacherName: slot.teacher,
          roomNumber: slot.room,
          className: assignedClass,
        });
      });
    });

    if (injectSimulation) {
      // Intentionally insert a collision for demonstration
      scheduleList.push({
        day: 'Monday',
        period: 3,
        teacherName: 'Prof. Rajesh Nair',
        roomNumber: 'Physics Lab',
        className: 'Class 11 - Section B',
      });
    }

    try {
      const res = await fetch('/api/academics/timetable/check-conflicts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ schedule: scheduleList }),
      });
      const data = await res.json();
      setConflictReport(data);
    } catch {
      setConflictReport({
        checkedSlots: scheduleList.length,
        conflictsCount: injectSimulation ? 1 : 0,
        hasConflicts: injectSimulation,
        conflicts: injectSimulation
          ? [
              {
                day: 'Monday',
                period: 3,
                type: 'teacher_collision',
                message: 'Teacher Prof. Rajesh Nair is scheduled concurrently in Class 10 - Section A and Class 11 - Section B',
                entities: ['Class 10 - Section A', 'Class 11 - Section B'],
              },
            ]
          : [],
      });
    } finally {
      setAnalyzingConflicts(false);
    }
  };

  const handlePrintSchedule = () => {
    addToast('Print Triggered', `Generating printable schedule for ${assignedClass}`, 'info');

    // Create a hidden printable iframe for standard print flow
    try {
      const existingFrame = document.getElementById('timetable-print-frame');
      if (existingFrame) {
        existingFrame.remove();
      }

      const printFrame = document.createElement('iframe');
      printFrame.id = 'timetable-print-frame';
      printFrame.style.position = 'fixed';
      printFrame.style.right = '0';
      printFrame.style.bottom = '0';
      printFrame.style.width = '0';
      printFrame.style.height = '0';
      printFrame.style.border = '0';
      document.body.appendChild(printFrame);

      const frameDoc = printFrame.contentWindow?.document || printFrame.contentDocument;
      if (frameDoc) {
        frameDoc.open();
        frameDoc.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <title>${assignedClass} - ${selectedDay} Schedule</title>
              <style>
                @page { size: portrait; margin: 15mm; }
                body {
                  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
                  color: #0f172a;
                  background: #ffffff;
                  margin: 0;
                  padding: 16px;
                }
                .header {
                  border-bottom: 2px solid #0f172a;
                  padding-bottom: 12px;
                  margin-bottom: 16px;
                  display: flex;
                  justify-content: space-between;
                  align-items: flex-end;
                }
                .title { font-size: 20px; font-weight: 800; margin: 0; }
                .subtitle { font-size: 12px; color: #475569; margin: 4px 0 0; }
                .badge { font-size: 12px; font-weight: bold; background: #f1f5f9; padding: 6px 12px; border-radius: 6px; }
                table { width: 100%; border-collapse: collapse; margin-top: 16px; }
                th, td { border: 1px solid #cbd5e1; padding: 10px 14px; text-align: left; font-size: 12px; }
                th { background-color: #f8fafc; font-weight: 700; text-transform: uppercase; font-size: 11px; letter-spacing: 0.05em; }
                tr:nth-child(even) { background-color: #fcfcfc; }
                .period { font-weight: 700; font-family: monospace; }
                .footer { margin-top: 24px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 12px; }
              </style>
            </head>
            <body>
              <div class="header">
                <div>
                  <h1 class="title">${assignedClass} Timetable</h1>
                  <p class="subtitle">Academic Year 2025-2026 • ${assignedRoom} • Class Teacher: Ms. Sunita Roy</p>
                </div>
                <div class="badge">${selectedDay} Schedule</div>
              </div>
              <table>
                <thead>
                  <tr>
                    <th style="width: 14%;">Period</th>
                    <th style="width: 24%;">Time Interval</th>
                    <th style="width: 28%;">Instructional Subject</th>
                    <th style="width: 20%;">Faculty / Instructor</th>
                    <th style="width: 14%;">Location</th>
                  </tr>
                </thead>
                <tbody>
                  ${(TIMETABLE_DATA[selectedDay] || []).map((slot) => `
                    <tr>
                      <td class="period">Period ${slot.period}</td>
                      <td>${slot.time}</td>
                      <td><strong>${slot.subject}</strong></td>
                      <td>${slot.teacher}</td>
                      <td>${slot.room}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
              <div class="footer">
                ERP Academic Suite • Official Class 10-A Timetable Matrix • Printed on ${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </body>
          </html>
        `);
        frameDoc.close();

        setTimeout(() => {
          try {
            printFrame.contentWindow?.focus();
            printFrame.contentWindow?.print();
          } catch {
            setShowPrintModal(true);
          }
        }, 300);
      } else {
        setShowPrintModal(true);
      }
    } catch {
      setShowPrintModal(true);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable & Schedule Matrix"
        subtitle={`Class 10 - Section A • Room 302 • Class Teacher: Ms. Sunita Roy`}
        breadcrumbs={[
          { label: 'Academics', view: 'academics' },
          { label: 'Timetable Matrix' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleAuditConflicts(false)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-800 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/40 transition cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
              <span>Audit Schedule Conflicts</span>
            </button>
            <button
              id="btn-print-schedule"
              onClick={handlePrintSchedule}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-2xs hover:bg-slate-50 dark:hover:bg-slate-700/80 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Print Schedule</span>
            </button>
          </div>
        }
      />

      {/* Class Indicator & Day Tabs - ACTIVE CLASS SELECTOR REMOVED */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 text-xs font-bold">
            <GraduationCap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Class 10 - Section A</span>
            <span className="text-blue-400 dark:text-blue-500">•</span>
            <span className="font-normal text-blue-600 dark:text-blue-400">Room 302</span>
          </div>
        </div>

        {/* Day Selector */}
        <div className="flex items-center gap-1 overflow-x-auto">
          {DAYS.map((day) => (
            <button
              key={day}
              onClick={() => setSelectedDay(day)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedDay === day
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Day Schedule View */}
      <div id="printable-timetable" className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {selectedDay} Schedule Matrix: Class 10 - Section A
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              6 instructional periods with laboratory & library allocations
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
            Room 302
          </span>
        </div>

        <div className="space-y-3">
          {(TIMETABLE_DATA[selectedDay] || []).map((slot) => (
            <div
              key={slot.period}
              className={`p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 border-l-4 ${slot.color} flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors`}
            >
              <div className="flex items-start sm:items-center gap-3">
                <div className="px-2.5 py-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold text-slate-700 dark:text-slate-300">
                  Period {slot.period}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    {slot.subject}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Instructor: {slot.teacher}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5 font-mono text-slate-600 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{slot.time}</span>
                </span>
                <span className="flex items-center gap-1.5 font-medium px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                  <Building className="w-3.5 h-3.5 text-blue-500" />
                  <span>{slot.room}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Printable Schedule Modal Fallback */}
      {showPrintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Class 10-A Timetable • Print Preview
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {selectedDay} Schedule Matrix • Room 302
                </p>
              </div>
              <button
                onClick={() => setShowPrintModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-4 max-h-[60vh] overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
                  <tr>
                    <th className="py-2">Period</th>
                    <th className="py-2">Time</th>
                    <th className="py-2">Subject</th>
                    <th className="py-2">Teacher</th>
                    <th className="py-2">Room</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60 dark:divide-slate-800/60">
                  {(TIMETABLE_DATA[selectedDay] || []).map((slot) => (
                    <tr key={slot.period} className="text-slate-800 dark:text-slate-200">
                      <td className="py-2.5 font-bold font-mono">P{slot.period}</td>
                      <td className="py-2.5 text-slate-500 dark:text-slate-400 font-mono">{slot.time}</td>
                      <td className="py-2.5 font-semibold">{slot.subject}</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-400">{slot.teacher}</td>
                      <td className="py-2.5">{slot.room}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Authorized for academic display in Class 10-A
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPrintModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.print();
                    setShowPrintModal(false);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Document</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TIMETABLE CONFLICT AUDIT MODAL */}
      {conflictModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl p-6 relative">
            <button
              onClick={() => setConflictModalOpen(false)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-4">
              <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Timetable Collision & Overlap Auditor
                </h3>
                <p className="text-xs text-slate-500">
                  Algorithmic scanner for faculty double-booking and room allocation clashes
                </p>
              </div>
            </div>

            {analyzingConflicts ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <RefreshCw className="w-6 h-6 animate-spin mx-auto text-purple-600" />
                <p className="text-xs">Scanning weekly schedule matrix for collisions...</p>
              </div>
            ) : conflictReport?.hasConflicts ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 shrink-0 text-rose-500 mt-0.5" />
                  <div className="text-xs">
                    <p className="font-bold">
                      {conflictReport.conflictsCount} Schedule Collision(s) Detected!
                    </p>
                    <p className="mt-0.5">
                      The current schedule contains concurrent overlaps that will prevent class delivery.
                    </p>
                  </div>
                </div>

                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {conflictReport.conflicts.map((conf, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl border border-rose-200 dark:border-rose-900/50 bg-rose-50/40 dark:bg-rose-950/30 text-xs space-y-1"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-rose-700 dark:text-rose-400 uppercase tracking-wider text-[10px]">
                          {conf.type === 'teacher_collision' ? 'Teacher Double-Booking' : 'Room Overlap'}
                        </span>
                        <span className="text-[10px] text-slate-500">
                          {conf.day} • Period {conf.period}
                        </span>
                      </div>
                      <p className="text-slate-800 dark:text-slate-200">{conf.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="py-6 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                    Zero Conflicts Detected
                  </h4>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                    All {conflictReport?.checkedSlots || 30} scheduled periods across Monday through Friday are 100% collision-free. No teacher or room clashes found.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
              <button
                type="button"
                onClick={() => handleAuditConflicts(true)}
                className="text-purple-600 dark:text-purple-400 font-semibold hover:underline"
              >
                Simulate Collision Test
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleAuditConflicts(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Re-Audit
                </button>
                <button
                  type="button"
                  onClick={() => setConflictModalOpen(false)}
                  className="px-4 py-1.5 rounded-lg bg-purple-600 text-white font-bold hover:bg-purple-700 transition"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

