import React, { useState, useEffect } from 'react';
import { academicsService } from '../../services/academics';
import { AcademicClass } from '../../types';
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
} from 'lucide-react';

export const AcademicsModule: React.FC = () => {
  const { addToast } = useAuth();
  const [classes, setClasses] = useState<AcademicClass[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    academicsService.getClasses().then(setClasses);
  }, []);

  const filteredClasses = classes.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.classTeacher.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academics & Curriculum Management"
        subtitle="Manage academic classes, class teacher assignments, subject allocations, and curriculum schedules."
        breadcrumbs={[
          { label: 'Academics', view: 'academics' },
          { label: 'Classes & Sections' },
        ]}
        actions={
          <button
            onClick={() => addToast('Class Architect', 'Class creation dialog opened.', 'info')}
            className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add Class / Section</span>
          </button>
        }
      />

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
                onClick={() => addToast('Class Dossier', `Opened curriculum ledger for ${cls.name}.`, 'info')}
                className="min-h-[36px] text-blue-600 dark:text-blue-400 font-bold hover:underline inline-flex items-center gap-1"
              >
                <span>View Details</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
