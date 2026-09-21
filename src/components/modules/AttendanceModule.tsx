import React, { useState, useEffect } from 'react';
import { attendanceService, StudentAttendanceEntry } from '../../services/attendance';
import { AttendanceStatus } from '../../types';
import { PageHeader } from '../common/PageHeader';
import { StatusBadge } from '../common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { usePermission } from '../../hooks/usePermission';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Send,
  Save,
  Search,
} from 'lucide-react';

export const AttendanceModule: React.FC = () => {
  const { addToast } = useAuth();
  const [selectedDate, setSelectedDate] = useState('2026-09-19');
  const [selectedClass, setSelectedClass] = useState('Class 10');
  const [selectedSection, setSelectedSection] = useState('A');
  const [entries, setEntries] = useState<StudentAttendanceEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'present' | 'absent' | 'late'>('all');

  const loadAttendance = async () => {
    setLoading(true);
    const data = await attendanceService.getClassAttendance(selectedDate, selectedClass, selectedSection);
    setEntries(data);
    setLoading(false);
  };

  useEffect(() => {
    loadAttendance();
  }, [selectedDate, selectedClass, selectedSection]);

  const handleStatusChange = (studentId: string, newStatus: AttendanceStatus) => {
    setEntries((prev) =>
      prev.map((e) => (e.studentId === studentId ? { ...e, status: newStatus } : e))
    );
  };

  const handleBulkStatus = (status: AttendanceStatus) => {
    setEntries((prev) => prev.map((e) => ({ ...e, status })));
    addToast('Bulk Updated', `Marked all students as ${status.toUpperCase()}.`, 'info');
  };

  const handleSaveAttendance = async () => {
    setSaving(true);
    await attendanceService.saveClassAttendance(entries);
    setSaving(false);
    addToast('Attendance Recorded', `Saved roll call for ${selectedClass}-${selectedSection}.`, 'success');
  };

  const handleDispatchAbsenteeAlerts = () => {
    const absentees = entries.filter((e) => e.status === 'absent');
    addToast('Absentee Alerts Sent', `Dispatched automated SMS alerts to parents of ${absentees.length} absent students.`, 'success');
  };

  const presentCount = entries.filter((e) => e.status === 'present').length;
  const absentCount = entries.filter((e) => e.status === 'absent').length;
  const lateCount = entries.filter((e) => e.status === 'late').length;

  const filteredEntries = entries.filter((e) => {
    const matchesSearch =
      !studentSearch.trim() ||
      e.studentName.toLowerCase().includes(studentSearch.toLowerCase()) ||
      e.admissionId.toLowerCase().includes(studentSearch.toLowerCase()) ||
      String(e.rollNumber).includes(studentSearch);

    const matchesStatus = statusFilter === 'all' || e.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const { hasPermission } = usePermission();
  const canMark = hasPermission('attendance:mark');

  return (
    <div className="space-y-6 pb-24 md:pb-6">
      <PageHeader
        title="Attendance & Biometric Roll Call"
        subtitle={
          canMark
            ? "Daily classroom roll call, biometric turnstile syncing, and instant guardian SMS alerts."
            : "Official attendance records and biometric logs for enrolled classes."
        }
        breadcrumbs={[
          { label: 'Academics', view: 'attendance' },
          { label: 'Class Attendance' },
        ]}
        actions={
          canMark ? (
            <div className="hidden sm:flex items-center gap-2">
              <button
                onClick={handleDispatchAbsenteeAlerts}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg hover:bg-rose-100/60 transition-colors shadow-2xs cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>SMS {absentCount} Absentees</span>
              </button>
              <button
                onClick={handleSaveAttendance}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Roll Call'}</span>
              </button>
            </div>
          ) : undefined
        }
      />

      {/* Control Bar: Class, Section, Date */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-3 text-xs">
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                Date
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs font-medium"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                Class
              </label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-0 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs font-medium cursor-pointer"
              >
                <option value="Class 10">Class 10</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">
                Section
              </label>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full min-h-[44px] sm:min-h-0 px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs font-medium cursor-pointer"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center justify-between sm:justify-end gap-3 text-xs font-bold pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Present: {presentCount}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              <span>Absent: {absentCount}</span>
            </div>
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300">
              <span className="w-2 h-2 rounded-full bg-amber-500" />
              <span>Late: {lateCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Student Search & Quick Bulk Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-100/80 dark:bg-slate-800/40 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={studentSearch}
            onChange={(e) => setStudentSearch(e.target.value)}
            placeholder="Search student or roll #..."
            className="w-full min-h-[44px] pl-3 pr-3 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
          />
        </div>

        {canMark && (
          <div className="flex items-center justify-between sm:justify-end gap-2">
            <span className="text-[11px] text-slate-500 font-semibold hidden lg:inline">Classroom:</span>
            <button
              onClick={() => handleBulkStatus('present')}
              className="min-h-[44px] flex-1 sm:flex-initial px-3.5 py-2 rounded-lg bg-emerald-600 active:bg-emerald-700 text-white text-xs font-bold shadow-2xs cursor-pointer"
            >
              Mark All Present
            </button>
            <button
              onClick={() => handleBulkStatus('absent')}
              className="min-h-[44px] flex-1 sm:flex-initial px-3.5 py-2 rounded-lg bg-rose-600 active:bg-rose-700 text-white text-xs font-bold shadow-2xs cursor-pointer"
            >
              Mark All Absent
            </button>
          </div>
        )}
      </div>

      {/* MOBILE CARDS VIEW (Clean, Large >=44px Touch Controls) */}
      <div className="md:hidden space-y-3">
        {filteredEntries.map((student) => (
          <div
            key={student.studentId}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 shadow-2xs space-y-3"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300">
                    Roll #{student.rollNumber}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {student.admissionId}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1">
                  {student.studentName}
                </h4>
              </div>
              <StatusBadge status={student.status} />
            </div>

            {/* 3 Touch-Friendly Status Buttons - ONLY FOR AUTHORIZED TEACHERS/ADMINS */}
            {canMark ? (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => handleStatusChange(student.studentId, 'present')}
                    className={`min-h-[46px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                      student.status === 'present'
                        ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Present</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(student.studentId, 'absent')}
                    className={`min-h-[46px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                      student.status === 'absent'
                        ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-400'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Absent</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStatusChange(student.studentId, 'late')}
                    className={`min-h-[46px] rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                      student.status === 'late'
                        ? 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-400'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Clock className="w-4 h-4" />
                    <span>Late</span>
                  </button>
                </div>

                {/* Optional remarks input */}
                <input
                  type="text"
                  placeholder="Reason / Note (optional)..."
                  value={student.remarks || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setEntries((prev) =>
                      prev.map((item) =>
                        item.studentId === student.studentId ? { ...item, remarks: val } : item
                      )
                    );
                  }}
                  className="w-full text-xs px-3 py-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200"
                />
              </>
            ) : (
              student.remarks && (
                <p className="text-xs text-slate-500 italic bg-slate-50 dark:bg-slate-800/40 p-2 rounded-lg">
                  Note: {student.remarks}
                </p>
              )
            )}
          </div>
        ))}
      </div>

      {/* DESKTOP TABLE VIEW */}
      <div className="hidden md:block bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Roll #</th>
                <th className="px-4 py-3">Admission ID</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Remarks / Reason</th>
                <th className="px-4 py-3 text-right">Quick Mark</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {filteredEntries.map((student) => (
                <tr key={student.studentId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono font-bold text-slate-500">{student.rollNumber}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{student.admissionId}</td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                    {student.studentName}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={student.status} />
                  </td>
                  <td className="px-4 py-3">
                    {canMark ? (
                      <input
                        type="text"
                        placeholder="Add teacher remark..."
                        value={student.remarks || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setEntries((prev) =>
                            prev.map((item) =>
                              item.studentId === student.studentId ? { ...item, remarks: val } : item
                            )
                          );
                        }}
                        className="w-full text-xs px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-800 dark:text-slate-200"
                      />
                    ) : (
                      <span className="text-xs text-slate-500 italic">
                        {student.remarks || '—'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {canMark ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleStatusChange(student.studentId, 'present')}
                          className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            student.status === 'present'
                              ? 'bg-emerald-600 text-white shadow-2xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-emerald-50'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.studentId, 'absent')}
                          className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            student.status === 'absent'
                              ? 'bg-rose-600 text-white shadow-2xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-50'
                          }`}
                        >
                          Absent
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.studentId, 'late')}
                          className={`min-h-[36px] px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                            student.status === 'late'
                              ? 'bg-amber-500 text-white shadow-2xs'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-amber-50'
                          }`}
                        >
                          Late
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-mono text-slate-400">Locked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* MOBILE DOCKED BOTTOM SAVE BAR - ONLY FOR AUTHORIZED TEACHERS/ADMINS */}
      {canMark && (
        <div className="fixed bottom-16 left-0 right-0 z-30 p-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 md:hidden flex items-center gap-2">
          <button
            onClick={handleDispatchAbsenteeAlerts}
            className="min-h-[46px] px-3 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-bold active:bg-rose-50 flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>SMS ({absentCount})</span>
          </button>
          <button
            onClick={handleSaveAttendance}
            disabled={saving}
            className="min-h-[46px] flex-1 rounded-xl bg-blue-600 active:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : `Save Roll Call (${presentCount}/${entries.length})`}</span>
          </button>
        </div>
      )}
    </div>
  );
};
