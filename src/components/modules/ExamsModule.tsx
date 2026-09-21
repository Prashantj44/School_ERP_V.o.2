import React, { useState } from 'react';
import { PageHeader } from '../common/PageHeader';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { usePermission } from '../../hooks/usePermission';
import { PermissionGuard } from '../common/PermissionGuard';
import {
  Award,
  Plus,
  Printer,
  FileCheck2,
  Calendar,
  Download,
  GraduationCap,
  Sparkles,
  ChevronRight,
} from 'lucide-react';

interface ExamSchedule {
  id: string;
  name: string;
  term: string;
  startDate: string;
  endDate: string;
  totalSubjects: number;
  status: 'scheduled' | 'evaluating' | 'published';
}

const EXAM_SCHEDULES: ExamSchedule[] = [
  { id: 'EXM-1', name: 'Term 1 Mid-Year Examination', term: 'Term 1 (2025-2026)', startDate: '2026-10-12', endDate: '2026-10-22', totalSubjects: 6, status: 'scheduled' },
  { id: 'EXM-2', name: 'Periodic Cycle Assessment 2', term: 'Unit 2', startDate: '2026-09-01', endDate: '2026-09-08', totalSubjects: 5, status: 'evaluating' },
  { id: 'EXM-3', name: 'Diagnostic Benchmark Assessment', term: 'Diagnostic', startDate: '2026-07-15', endDate: '2026-07-20', totalSubjects: 5, status: 'published' },
];

const GRADEBOOK_DATA = [
  { rollNo: '01', name: 'Aarav Patel', math: 92, physics: 88, chem: 85, eng: 90, cs: 95, total: 450, gpa: '90.0%', grade: 'A1' },
  { rollNo: '02', name: 'Aditi Deshmukh', math: 85, physics: 78, chem: 82, eng: 92, cs: 89, total: 426, gpa: '85.2%', grade: 'A2' },
  { rollNo: '24', name: 'Rahul Sharma', math: 98, physics: 94, chem: 92, eng: 91, cs: 96, total: 471, gpa: '94.2%', grade: 'A1' },
  { rollNo: '28', name: 'Rohan Verma', math: 74, physics: 70, chem: 68, eng: 80, cs: 76, total: 368, gpa: '73.6%', grade: 'B1' },
];

export const ExamsModule: React.FC = () => {
  const { addToast } = useAuth();
  const { isStudent, isParent, hasPermission } = usePermission();
  const [selectedExam, setSelectedExam] = useState<ExamSchedule>(EXAM_SCHEDULES[0]);
  const [showReportCardModal, setShowReportCardModal] = useState(false);

  const visibleGradebook = isStudent
    ? GRADEBOOK_DATA.filter((r) => r.name.toLowerCase().includes('rahul') || r.rollNo === '24')
    : isParent
    ? GRADEBOOK_DATA.filter((r) => r.rollNo === '01' || r.rollNo === '24')
    : GRADEBOOK_DATA;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Examinations & Digital Gradebook"
        subtitle={
          isStudent || isParent
            ? "Official term assessment schedule, individual score cards, and accredited transcripts."
            : "Schedule institutional term exams, publish marksheets, and generate accredited report cards."
        }
        breadcrumbs={[
          { label: 'Exams & Gradebook', view: 'exams' },
          { label: 'Evaluation Center' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowReportCardModal(true)}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4 text-blue-600" />
              <span>Preview Report Card</span>
            </button>
            <PermissionGuard permission="exams.create">
              <button
                onClick={() => addToast('Exam Creator', 'Initialized exam timetable creation workflow.', 'info')}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>New Exam Cycle</span>
              </button>
            </PermissionGuard>
          </div>
        }
      />

      {/* Active Exam Cycles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-4">
        {EXAM_SCHEDULES.map((ex) => (
          <div
            key={ex.id}
            onClick={() => setSelectedExam(ex)}
            className={`p-4 rounded-xl border transition-all cursor-pointer ${
              selectedExam.id === ex.id
                ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-500 shadow-2xs'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800 hover:border-slate-300'
            }`}
          >
            <div className="flex items-start justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                {ex.name}
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                  ex.status === 'published'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : ex.status === 'evaluating'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                }`}
              >
                {ex.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {ex.term} • {ex.totalSubjects} Papers
            </p>
            <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-400">
              <span>{ex.startDate} to {ex.endDate}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Gradebook Matrix Table / Mobile Cards */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs">
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {isStudent ? 'My Academic Gradebook & Scores' : isParent ? "Student Academic Gradebook" : "Gradebook Marks Ledger: Class 10-A"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Exam: {selectedExam.name}
            </p>
          </div>
          <PermissionGuard permission="reports.export">
            <button
              onClick={() => addToast('Marks Export', 'Class marksheets generated as CSV.', 'success')}
              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 self-start sm:self-auto cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Marksheet</span>
            </button>
          </PermissionGuard>
        </div>

        {/* MOBILE CARD VIEW FOR SMARTPHONES (<sm) */}
        <div className="sm:hidden p-3 space-y-3">
          {visibleGradebook.map((row) => (
            <div
              key={row.rollNo}
              className="p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-xs">
                    {row.name}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-mono">Roll #{row.rollNo}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-blue-600 block">{row.gpa}</span>
                  <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.2 rounded">
                    Grade {row.grade}
                  </span>
                </div>
              </div>

              {/* Subject Badges Grid */}
              <div className="grid grid-cols-5 gap-1.5 pt-2 border-t border-slate-200/60 dark:border-slate-700/60 text-center">
                <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 block font-semibold">MATH</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{row.math}</span>
                </div>
                <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 block font-semibold">PHY</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{row.physics}</span>
                </div>
                <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 block font-semibold">CHEM</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{row.chem}</span>
                </div>
                <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 block font-semibold">ENG</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{row.eng}</span>
                </div>
                <div className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <span className="text-[9px] text-slate-400 block font-semibold">CS</span>
                  <span className="text-xs font-bold font-mono text-slate-900 dark:text-white">{row.cs}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* DESKTOP MATRIX TABLE (sm+) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Roll #</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Math (100)</th>
                <th className="px-4 py-3">Physics (100)</th>
                <th className="px-4 py-3">Chemistry (100)</th>
                <th className="px-4 py-3">English (100)</th>
                <th className="px-4 py-3">Comp Sci (100)</th>
                <th className="px-4 py-3">Aggregate %</th>
                <th className="px-4 py-3">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-200">
              {visibleGradebook.map((row) => (
                <tr key={row.rollNo} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono font-bold text-slate-500">#{row.rollNo}</td>
                  <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{row.name}</td>
                  <td className="px-4 py-3 font-mono">{row.math}</td>
                  <td className="px-4 py-3 font-mono">{row.physics}</td>
                  <td className="px-4 py-3 font-mono">{row.chem}</td>
                  <td className="px-4 py-3 font-mono">{row.eng}</td>
                  <td className="px-4 py-3 font-mono">{row.cs}</td>
                  <td className="px-4 py-3 font-bold text-blue-600 dark:text-blue-400">{row.gpa}</td>
                  <td className="px-4 py-3 font-bold text-emerald-600">{row.grade}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report Card Preview Modal */}
      <Modal
        isOpen={showReportCardModal}
        onClose={() => setShowReportCardModal(false)}
        title="Official Academic Transcript Preview"
        subtitle="Accredited report card document formatted for parent distribution."
        maxWidth="2xl"
      >
        <div className="p-4 sm:p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl space-y-5 text-xs sm:text-sm">
          {/* Institutional Header */}
          <div className="text-center border-b pb-4 border-slate-200 dark:border-slate-700">
            <h2 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white uppercase">
              DELHI PUBLIC ACADEMY (CENTRAL CAMPUS)
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500">Affiliated to Central Board of Secondary Education (CBSE)</p>
            <p className="text-[11px] sm:text-xs font-bold text-blue-600 mt-1">ANNUAL PROGRESS REPORT CARD • 2025-2026</p>
          </div>

          {/* Student Info */}
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-xs">
            <div>
              <span className="text-slate-400 block text-[10px]">Student Name:</span>
              <span className="font-bold text-slate-900 dark:text-white">Rahul Sharma</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Admission ID:</span>
              <span className="font-mono font-bold text-slate-900 dark:text-white">ADM-2025-0101</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Grade & Section:</span>
              <span className="font-bold text-slate-900 dark:text-white">Class 10 - Section A</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Attendance:</span>
              <span className="font-bold text-emerald-600">96.2% (Satisfactory)</span>
            </div>
          </div>

          {/* Marks Breakdown Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 dark:border-slate-700">
              <thead className="bg-slate-100 dark:bg-slate-800 font-bold">
                <tr>
                  <th className="p-2 border">Subject</th>
                  <th className="p-2 border text-center">Max</th>
                  <th className="p-2 border text-center">Obtained</th>
                  <th className="p-2 border text-center">Grade</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="p-2 border">Mathematics</td><td className="p-2 border text-center">100</td><td className="p-2 border text-center font-bold">98</td><td className="p-2 border text-center text-emerald-600 font-bold">A1</td></tr>
                <tr><td className="p-2 border">Physics</td><td className="p-2 border text-center">100</td><td className="p-2 border text-center font-bold">94</td><td className="p-2 border text-center text-emerald-600 font-bold">A1</td></tr>
                <tr><td className="p-2 border">Chemistry</td><td className="p-2 border text-center">100</td><td className="p-2 border text-center font-bold">92</td><td className="p-2 border text-center text-emerald-600 font-bold">A1</td></tr>
                <tr><td className="p-2 border">English Literature</td><td className="p-2 border text-center">100</td><td className="p-2 border text-center font-bold">91</td><td className="p-2 border text-center text-emerald-600 font-bold">A1</td></tr>
                <tr><td className="p-2 border">Computer Science</td><td className="p-2 border text-center">100</td><td className="p-2 border text-center font-bold">96</td><td className="p-2 border text-center text-emerald-600 font-bold">A1</td></tr>
                <tr className="bg-slate-50 dark:bg-slate-800 font-bold">
                  <td className="p-2 border">Total Aggregate</td>
                  <td className="p-2 border text-center">500</td>
                  <td className="p-2 border text-center font-extrabold text-blue-600">471 (94.2%)</td>
                  <td className="p-2 border text-center text-emerald-600">A1</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Remarks & Signatures */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-xs text-slate-500">
            <div>
              <p className="font-semibold text-slate-800 dark:text-slate-200">Teacher Remarks:</p>
              <p className="text-slate-500 italic">"Exceptional analytical capability and consistent dedication."</p>
            </div>
            <div className="sm:text-right">
              <span className="font-mono text-[10px] block text-emerald-600 font-bold">DIGITALLY SIGNED & CERTIFIED</span>
              <p className="font-bold text-slate-900 dark:text-white mt-1">Principal / Examination Board</p>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
          <button
            onClick={() => {
              window.print();
            }}
            className="min-h-[44px] px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 rounded-xl flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Print Report Card</span>
          </button>
          <button
            onClick={() => {
              setShowReportCardModal(false);
              addToast('Transcript Dispatched', 'Digital PDF sent to parent registered email.', 'success');
            }}
            className="min-h-[44px] px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs"
          >
            Email to Guardian
          </button>
        </div>
      </Modal>
    </div>
  );
};
