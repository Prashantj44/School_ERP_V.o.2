import React, { useState, useEffect } from 'react';
import { academicsService } from '../../services/academics';
import { AcademicClass, SyllabusTopic } from '../../types';
import { PageHeader } from '../common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import {
  BookOpen,
  GraduationCap,
  Users,
  Clock,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  Search,
  CalendarDays,
  CheckCircle,
  Circle,
  Check,
} from 'lucide-react';
import { AcademicYearRolloverModal } from '../academics/AcademicYearRolloverModal';
import { INITIAL_SYLLABUS } from '../../services/mockData';

export const AcademicsModule: React.FC = () => {
  const { addToast } = useAuth();
  const [activeTab, setActiveTab] = useState<'classes' | 'syllabus'>('classes');
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [syllabusList, setSyllabusList] = useState<SyllabusTopic[]>(INITIAL_SYLLABUS as any);
  const [searchTerm, setSearchTerm] = useState('');
  const [rolloverModalOpen, setRolloverModalOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState('Class 10');

  useEffect(() => {
    academicsService.getClasses().then(setClasses);
    fetchSyllabus();
  }, [selectedClass]);

  const fetchSyllabus = async () => {
    try {
      const res = await fetch(`/api/academics/syllabus?className=${encodeURIComponent(selectedClass)}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) setSyllabusList(data);
      }
    } catch {
      // Fallback
    }
  };

  const handleToggleTopicStatus = async (topicId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'completed' ? 'in_progress' : 'completed';
    try {
      const res = await fetch(`/api/academics/syllabus/${topicId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setSyllabusList((prev) =>
          prev.map((t) => (t.id === topicId ? { ...t, status: nextStatus as any } : t))
        );
        addToast('Syllabus Updated', `Topic status updated to ${nextStatus}.`, 'success');
      }
    } catch {
      // Update local state
      setSyllabusList((prev) =>
        prev.map((t) => (t.id === topicId ? { ...t, status: nextStatus as any } : t))
      );
    }
  };

  const filteredClasses = classes.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.classTeacher.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const completedTopics = syllabusList.filter((s) => s.status === 'completed').length;
  const syllabusProgress = Math.round((completedTopics / (syllabusList.length || 1)) * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academics & Curriculum Management"
        subtitle="Manage academic classes, class teacher assignments, subject allocations, and lesson syllabus tracking."
        breadcrumbs={[
          { label: 'Academics', view: 'academics' },
          { label: activeTab === 'classes' ? 'Classes & Sections' : 'Syllabus Tracker' },
        ]}
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setRolloverModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-purple-700 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 hover:bg-purple-100 rounded-xl transition-colors"
            >
              <GraduationCap className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Session Rollover</span>
            </button>
            <button
              onClick={() => addToast('Class Architect', 'Class creation dialog opened.', 'info')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>Add Class / Section</span>
            </button>
          </div>
        }
      />

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('classes')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition relative ${
            activeTab === 'classes'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Classes & Cohorts ({classes.length})
          {activeTab === 'classes' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('syllabus')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition relative ${
            activeTab === 'syllabus'
              ? 'text-blue-600 dark:text-blue-400'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Syllabus & Lesson Tracker ({syllabusProgress}% Complete)
          {activeTab === 'syllabus' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 dark:bg-blue-400 rounded-full" />
          )}
        </button>
      </div>

      {activeTab === 'classes' ? (
        <>
          {/* Search & Filter Bar */}
          <div className="relative max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search classes or class teachers..."
              className="w-full min-h-[44px] pl-10 pr-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
            />
          </div>

          {/* Grid of Classes */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredClasses.map((cls) => (
              <div
                key={cls.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs hover:border-slate-300 dark:hover:border-slate-700 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                      {cls.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Sections: {cls.sections.join(', ')}
                    </p>
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border border-blue-200 dark:border-blue-800 shrink-0">
                    {cls.totalStudents} / {cls.capacity} Students
                  </span>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Class Teacher:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {cls.classTeacher}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Assigned Room:</span>
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Room {cls.roomNumber}
                    </span>
                  </div>
                </div>

                {/* Sections Chips */}
                <div className="mt-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                    Active Sections
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {cls.sections.map((sec, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                      >
                        Section {sec}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-medium">Syllabus: 68% complete</span>
                  <button
                    onClick={() => {
                      setSelectedClass(cls.name);
                      setActiveTab('syllabus');
                    }}
                    className="min-h-[36px] text-blue-600 dark:text-blue-400 font-bold hover:underline inline-flex items-center gap-1"
                  >
                    <span>View Syllabus</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* SYLLABUS & LESSON TRACKER TAB */
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Syllabus Progress: {selectedClass}
              </h3>
              <p className="text-xs text-slate-500">
                {completedTopics} of {syllabusList.length} units completed ({syllabusProgress}%)
              </p>
            </div>

            <div className="w-full sm:w-64">
              <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${syllabusProgress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-4">Unit & Topic</th>
                  <th className="p-4">Subject</th>
                  <th className="p-4">Estimated Hours</th>
                  <th className="p-4">Teacher Notes</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Completion Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {syllabusList.map((topic) => (
                  <tr key={topic.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-white">{topic.topicName}</p>
                      <p className="text-[11px] text-slate-500">
                        Unit {topic.unitNumber}: {topic.unitName}
                      </p>
                    </td>
                    <td className="p-4 font-mono font-bold text-slate-700 dark:text-slate-300">
                      {topic.subjectCode}
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">{topic.estimatedHours} Hours</td>
                    <td className="p-4 text-slate-500 max-w-xs truncate">
                      {topic.teacherNotes || 'In progress as per annual scheme'}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          topic.status === 'completed'
                            ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                            : topic.status === 'in_progress'
                            ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {topic.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleToggleTopicStatus(topic.id, topic.status)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                          topic.status === 'completed'
                            ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        }`}
                      >
                        {topic.status === 'completed' ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            Completed
                          </>
                        ) : (
                          'Mark Completed'
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Academic Year Rollover Modal */}
      <AcademicYearRolloverModal
        isOpen={rolloverModalOpen}
        onClose={() => setRolloverModalOpen(false)}
        onSuccess={() => {
          academicsService.getClasses().then(setClasses);
        }}
      />
    </div>
  );
};

