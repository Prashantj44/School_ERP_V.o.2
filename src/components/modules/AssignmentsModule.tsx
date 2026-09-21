import React, { useState, useEffect } from 'react';
import { PageHeader } from '../common/PageHeader';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { usePermission } from '../../hooks/usePermission';
import { PermissionGuard } from '../common/PermissionGuard';
import {
  FileSpreadsheet,
  Plus,
  Clock,
  CheckCircle2,
  Calendar,
  UploadCloud,
  FileText,
  AlertCircle,
} from 'lucide-react';

interface AssignmentItem {
  id: string;
  title: string;
  subject: string;
  className: string;
  assignedDate: string;
  dueDate: string;
  totalMarks: number;
  submittedCount: number;
  totalStudents: number;
  status: 'active' | 'grading' | 'completed';
}

const INITIAL_ASSIGNMENTS: AssignmentItem[] = [
  {
    id: 'ASG-001',
    title: 'Quadratic Equations & Parabolic Trajectories',
    subject: 'Mathematics',
    className: 'Class 10-A',
    assignedDate: '2026-09-15',
    dueDate: '2026-09-22',
    totalMarks: 25,
    submittedCount: 28,
    totalStudents: 32,
    status: 'active',
  },
  {
    id: 'ASG-002',
    title: 'Refractive Index of Glass Slab Lab Journal',
    subject: 'Physics',
    className: 'Class 10-A',
    assignedDate: '2026-09-12',
    dueDate: '2026-09-20',
    totalMarks: 50,
    submittedCount: 30,
    totalStudents: 32,
    status: 'grading',
  },
  {
    id: 'ASG-003',
    title: 'Critical Essay: Themes of Justice in Mockingbird',
    subject: 'English Literature',
    className: 'Class 10-A',
    assignedDate: '2026-09-08',
    dueDate: '2026-09-16',
    totalMarks: 30,
    submittedCount: 32,
    totalStudents: 32,
    status: 'completed',
  },
];

export const AssignmentsModule: React.FC = () => {
  const { addToast } = useAuth();
  const [assignments, setAssignments] = useState<AssignmentItem[]>(INITIAL_ASSIGNMENTS);
  const [showAddModal, setShowAddModal] = useState(false);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newSubject, setNewSubject] = useState('Mathematics');
  const [newClass, setNewClass] = useState('Class 10-A');
  const [newDueDate, setNewDueDate] = useState('2026-09-30');
  const [newMarks, setNewMarks] = useState(25);

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    const created: AssignmentItem = {
      id: `ASG-00${assignments.length + 1}`,
      title: newTitle,
      subject: newSubject,
      className: newClass,
      assignedDate: new Date().toISOString().split('T')[0],
      dueDate: newDueDate,
      totalMarks: newMarks,
      submittedCount: 0,
      totalStudents: 32,
      status: 'active',
    };
    setAssignments([created, ...assignments]);
    setShowAddModal(false);
    setNewTitle('');
    addToast('Assignment Published', `${created.title} assigned to ${created.className}.`, 'success');
  };

  const { hasPermission } = usePermission();
  const canCreate = hasPermission('assignments.create');
  const canGrade = hasPermission('assignments.update') || hasPermission('assignments.create');
  const canSubmit = hasPermission('assignments.submit');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assignments & Coursework"
        subtitle="Publish coursework tasks, review digital student submissions, and record homework grading."
        breadcrumbs={[
          { label: 'Academics', view: 'academics' },
          { label: 'Assignments & Tasks' },
        ]}
        actions={
          <PermissionGuard permission="assignments.create">
            <button
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Assignment</span>
            </button>
          </PermissionGuard>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {assignments.map((item) => (
          <div
            key={item.id}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-5 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  {item.subject}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                    item.status === 'active'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      : item.status === 'grading'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                      : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  }`}
                >
                  {item.status}
                </span>
              </div>

              <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Target: {item.className} • Marks: {item.totalMarks} pts
              </p>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Due Date:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{item.dueDate}</span>
                </div>
                <div>
                  <div className="flex justify-between text-[11px] mb-1">
                    <span className="text-slate-400">Submissions Realized</span>
                    <span className="font-bold text-slate-700 dark:text-slate-300">
                      {item.submittedCount} / {item.totalStudents} ({Math.round((item.submittedCount / item.totalStudents) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-blue-600 h-full rounded-full"
                      style={{ width: `${(item.submittedCount / item.totalStudents) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              {canGrade ? (
                <>
                  <button
                    onClick={() => addToast('Submissions Desk', `Opened submissions queue for ${item.title}.`, 'info')}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    View Submissions
                  </button>
                  <button
                    onClick={() => addToast('Grading Rubric', 'Grading sheet updated.', 'success')}
                    className="px-2.5 py-1 text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-200 cursor-pointer"
                  >
                    Grade Scripts
                  </button>
                </>
              ) : canSubmit ? (
                <button
                  onClick={() => addToast('Work Submitted', `Submitted PDF response for ${item.title}.`, 'success')}
                  className="w-full py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  Upload Homework Submission
                </button>
              ) : (
                <span className="text-xs text-slate-400">View Only</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Publish Coursework Assignment"
        subtitle="Create an assessment task for student submission."
        maxWidth="lg"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Assignment Title *</label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Newton's Laws Numerical Practice"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Subject</label>
              <select
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Physics">Physics</option>
                <option value="Chemistry">Chemistry</option>
                <option value="English Literature">English Literature</option>
                <option value="Computer Science">Computer Science</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Target Class</label>
              <select
                value={newClass}
                onChange={(e) => setNewClass(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Class 10-A">Class 10-A</option>
                <option value="Class 9-B">Class 9-B</option>
                <option value="Class 8-C">Class 8-C</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
              <input
                type="date"
                required
                value={newDueDate}
                onChange={(e) => setNewDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">Total Marks / Points</label>
              <input
                type="number"
                required
                value={newMarks}
                onChange={(e) => setNewMarks(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              Publish Assignment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
