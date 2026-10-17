import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  GraduationCap,
  ArrowRight,
  AlertTriangle,
  CheckCircle2,
  X,
  RefreshCw,
  ShieldAlert,
  Users,
} from 'lucide-react';

interface AcademicYearRolloverModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export const AcademicYearRolloverModal: React.FC<AcademicYearRolloverModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [executing, setExecuting] = useState(false);
  const [previewData, setPreviewData] = useState<any | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState<'all' | 'promote' | 'graduate' | 'detain'>('all');
  const [completedSummary, setCompletedSummary] = useState<any | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadPreview();
    }
  }, [isOpen]);

  const loadPreview = async () => {
    setLoading(true);
    setCompletedSummary(null);
    try {
      const res = await fetch('/api/academics/year-rollover/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      setPreviewData(data);
    } catch (err) {
      console.error('Failed to load rollover preview', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExecute = async () => {
    setExecuting(true);
    try {
      const res = await fetch('/api/academics/year-rollover/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (res.ok) {
        setCompletedSummary(data.summary);
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      console.error('Failed to execute rollover', err);
    } finally {
      setExecuting(false);
    }
  };

  if (!isOpen) return null;

  const roster: any[] = previewData?.roster || [];
  const filteredRoster = roster.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.admissionNo.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterAction === 'all' || item.recommendedAction === filterAction;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-5xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
              <CalendarDays className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Academic Year Rollover & Grade Progression
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Batch promote students to higher grades, graduate seniors, and archive the 2025-2026 session
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Transition Banner */}
          <div className="flex flex-col sm:flex-row items-center justify-between p-4 rounded-xl bg-gradient-to-r from-purple-50 via-indigo-50 to-blue-50 dark:from-purple-950/20 dark:via-indigo-950/20 dark:to-blue-950/20 border border-purple-200 dark:border-purple-900/40 gap-4">
            <div className="flex items-center gap-3">
              <div className="text-center px-4 py-2 rounded-lg bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700">
                <p className="text-[10px] text-slate-400 uppercase font-bold">Current Term</p>
                <p className="text-sm font-black text-slate-900 dark:text-white">2025-2026</p>
              </div>
              <ArrowRight className="w-5 h-5 text-purple-600 dark:text-purple-400 shrink-0" />
              <div className="text-center px-4 py-2 rounded-lg bg-purple-600 text-white shadow-sm">
                <p className="text-[10px] text-purple-200 uppercase font-bold">Target Term</p>
                <p className="text-sm font-black">2026-2027</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 w-full sm:w-auto text-center">
              <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold uppercase">To Promote</p>
                <p className="text-base font-black text-slate-900 dark:text-white">
                  {previewData?.eligibleForPromotion || 0}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <p className="text-[10px] text-blue-600 dark:text-blue-400 font-bold uppercase">Graduating</p>
                <p className="text-base font-black text-slate-900 dark:text-white">
                  {previewData?.eligibleForGraduation || 0}
                </p>
              </div>
              <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <p className="text-[10px] text-rose-600 dark:text-rose-400 font-bold uppercase">Detained</p>
                <p className="text-base font-black text-slate-900 dark:text-white">
                  {previewData?.detainedCount || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Success Banner if Executed */}
          {completedSummary && (
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
              <div className="text-xs">
                <p className="font-bold">Annual Rollover Successfully Executed!</p>
                <p className="mt-0.5">
                  {completedSummary.promoted} students advanced to next grade, {completedSummary.graduated} graduated to Alumni status, and {completedSummary.detained} retained. Audit log recorded.
                </p>
              </div>
            </div>
          )}

          {/* Controls: Search & Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <input
              type="text"
              placeholder="Search student or admission ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 w-full sm:w-64"
            />

            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">
              {(['all', 'promote', 'graduate', 'detain'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setFilterAction(mode)}
                  className={`px-3 py-1.5 rounded-md font-medium capitalize transition ${
                    filterAction === mode
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          {/* Roster Table */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto max-h-72">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 dark:bg-slate-800/80 sticky top-0 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="p-3">Student</th>
                  <th className="p-3">Admission ID</th>
                  <th className="p-3">Current Grade</th>
                  <th className="p-3">Next Year Class</th>
                  <th className="p-3 text-center">Attendance</th>
                  <th className="p-3 text-right">Rollover Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-purple-600" />
                      Computing promotion matrix...
                    </td>
                  </tr>
                ) : filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No student records match the current filter.
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">
                        {item.name}
                      </td>
                      <td className="p-3 font-mono text-slate-500">{item.admissionNo}</td>
                      <td className="p-3 text-slate-600 dark:text-slate-400">{item.currentClass}</td>
                      <td className="p-3 font-semibold text-purple-700 dark:text-purple-300">
                        {item.nextClass}
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={`font-bold ${
                            item.attendance < 65 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {item.attendance}%
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            item.recommendedAction === 'promote'
                              ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                              : item.recommendedAction === 'graduate'
                              ? 'bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                              : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {item.recommendedAction}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 flex items-start gap-2 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
            <p>
              <strong>Institutional Governance Policy:</strong> Executing this rollover will advance class rosters across the school, generate next session invoice templates, and archive past gradebooks. Ensure all final Term assessments are locked before proceeding.
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <button
            onClick={loadPreview}
            disabled={executing || loading}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Matrix
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              disabled={executing}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleExecute}
              disabled={executing || loading || Boolean(completedSummary)}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition"
            >
              {executing ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Executing Rollover...
                </>
              ) : (
                <>
                  <GraduationCap className="w-4 h-4" />
                  Confirm & Advance to 2026-2027
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
