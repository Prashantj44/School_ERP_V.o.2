import React, { useState, useEffect } from 'react';
import { admissionsService } from '../../services/admissions';
import { AdmissionCandidate, AdmissionStage } from '../../types';
import { PageHeader } from '../common/PageHeader';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { MobileTabs } from '../common/MobileTabs';
import { useAuth } from '../../context/AuthContext';
import {
  UserPlus,
  ArrowRight,
  Plus,
  LayoutGrid,
  Table as TableIcon,
  Phone,
  Mail,
  CheckCircle2,
  Calendar,
  ChevronRight,
} from 'lucide-react';

const STAGES: { stage: AdmissionStage; label: string; color: string }[] = [
  { stage: 'inquiry', label: 'Inquiry', color: 'border-t-slate-400' },
  { stage: 'application', label: 'Application', color: 'border-t-blue-500' },
  { stage: 'verification', label: 'Doc Review', color: 'border-t-indigo-500' },
  { stage: 'interview_test', label: 'Assessment', color: 'border-t-purple-500' },
  { stage: 'approval', label: 'Approval', color: 'border-t-teal-500' },
  { stage: 'admission', label: 'Offer & Fee', color: 'border-t-emerald-500' },
  { stage: 'enrollment', label: 'Enrolled', color: 'border-t-green-600' },
];

export const AdmissionsModule: React.FC = () => {
  const { addToast } = useAuth();
  const [candidates, setCandidates] = useState<AdmissionCandidate[]>([]);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [selectedMobileStage, setSelectedMobileStage] = useState<AdmissionStage>('inquiry');
  const [showAddModal, setShowAddModal] = useState(false);

  // New Applicant Form
  const [formData, setFormData] = useState({
    applicantName: '',
    applyingClass: 'Class 9',
    parentName: '',
    contactNumber: '',
    email: '',
  });

  const loadData = async () => {
    const data = await admissionsService.getCandidates();
    setCandidates(data);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdvanceStage = async (applicant: AdmissionCandidate) => {
    const stageOrder: AdmissionStage[] = [
      'inquiry',
      'application',
      'verification',
      'interview_test',
      'approval',
      'admission',
      'enrollment',
    ];
    const currentIndex = stageOrder.indexOf(applicant.stage);
    if (currentIndex < stageOrder.length - 1) {
      const nextStage = stageOrder[currentIndex + 1];
      const updated = await admissionsService.updateStage(applicant.id, nextStage);
      if (updated) {
        setCandidates((prev) => prev.map((a) => (a.id === applicant.id ? updated : a)));
        addToast('Applicant Advanced', `${applicant.applicantName} moved to ${nextStage.replace('_', ' ')}.`, 'success');
      }
    } else {
      addToast('Final Stage', `${applicant.applicantName} is already fully enrolled.`, 'info');
    }
  };

  const handleCreateApplicant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.applicantName || !formData.parentName) return;

    const created = await admissionsService.addCandidate({
      applicantName: formData.applicantName,
      applyingClass: formData.applyingClass,
      parentName: formData.parentName,
      contactNumber: formData.contactNumber,
      email: formData.email,
      stage: 'inquiry',
      submissionDate: '2026-09-19',
      feePaid: false,
    });

    setCandidates((prev) => [created, ...prev]);
    setShowAddModal(false);
    setFormData({
      applicantName: '',
      applyingClass: 'Class 9',
      parentName: '',
      contactNumber: '',
      email: '',
    });
    addToast('Applicant Registered', `Created inquiry record for ${created.applicantName}.`, 'success');
  };

  const mobileFilteredCandidates = candidates.filter((c) => c.stage === selectedMobileStage);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admissions & Enrollment Pipeline"
        subtitle="Lead tracking, inquiry conversion CRM, and entrance assessment stages."
        breadcrumbs={[
          { label: 'Administration', view: 'admissions' },
          { label: 'Applications CRM' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-1 bg-white dark:bg-slate-900">
              <button
                onClick={() => setViewMode('kanban')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'kanban'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Kanban Board View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'table'
                    ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                    : 'text-slate-400 hover:text-slate-700'
                }`}
                title="Table View"
              >
                <TableIcon className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>New Applicant</span>
            </button>
          </div>
        }
      />

      {/* Summary KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Total Leads</p>
          <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">{candidates.length}</p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Assessment</p>
          <p className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
            {candidates.filter((a) => a.stage === 'interview_test').length}
          </p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Principal Endorsement</p>
          <p className="text-xl sm:text-2xl font-bold text-teal-600 dark:text-teal-400 mt-1">
            {candidates.filter((a) => a.stage === 'approval').length}
          </p>
        </div>
        <div className="p-3.5 sm:p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Enrolled</p>
          <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {candidates.filter((a) => a.stage === 'admission' || a.stage === 'enrollment').length}
          </p>
        </div>
      </div>

      {/* MOBILE STAGE FILTER (Phones: Clean horizontal pill selector for stages) */}
      <div className="sm:hidden">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {STAGES.map((stg) => {
            const count = candidates.filter((c) => c.stage === stg.stage).length;
            const isSelected = selectedMobileStage === stg.stage;
            return (
              <button
                key={stg.stage}
                onClick={() => setSelectedMobileStage(stg.stage)}
                className={`min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-all ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                }`}
              >
                <span>{stg.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    isSelected ? 'bg-blue-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Mobile Cards for the selected stage */}
        <div className="space-y-3 mt-3">
          {mobileFilteredCandidates.length === 0 ? (
            <div className="text-center py-10 bg-white dark:bg-slate-900 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-400">
              No candidates in {selectedMobileStage.replace('_', ' ')} stage
            </div>
          ) : (
            mobileFilteredCandidates.map((app) => (
              <div
                key={app.id}
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 shadow-2xs space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      {app.applicantName}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {app.applyingClass} • App #{app.applicationNumber}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                    {app.stage.replace('_', ' ')}
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-600 dark:text-slate-300 space-y-1">
                  <p>Parent: <span className="font-semibold text-slate-900 dark:text-white">{app.parentName}</span></p>
                  <p className="font-mono">{app.contactNumber}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] text-slate-400">{app.submissionDate}</span>
                  <button
                    onClick={() => handleAdvanceStage(app)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 text-xs font-bold border border-blue-200 dark:border-blue-900 flex items-center gap-1.5"
                  >
                    <span>Advance Stage</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* DESKTOP PIPELINE (Kanban or Table on larger screens) */}
      <div className="hidden sm:block">
        {viewMode === 'kanban' ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {STAGES.map((stg) => {
              const stageApplicants = candidates.filter((a) => a.stage === stg.stage);

              return (
                <div
                  key={stg.stage}
                  className="w-72 shrink-0 bg-slate-50/70 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3 flex flex-col shadow-2xs"
                >
                  {/* Column Header */}
                  <div className={`border-t-2 pt-2 pb-2 mb-2 flex items-center justify-between ${stg.color}`}>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {stg.label}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {stageApplicants.length}
                    </span>
                  </div>

                  {/* Cards */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[600px] pr-1">
                    {stageApplicants.length === 0 ? (
                      <div className="text-center py-8 text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg">
                        No candidates
                      </div>
                    ) : (
                      stageApplicants.map((app) => (
                        <div
                          key={app.id}
                          className="bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 rounded-lg p-3.5 shadow-2xs hover:shadow-sm transition-shadow"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 dark:text-white">
                              {app.applicantName}
                            </span>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                              {app.applyingClass}
                            </span>
                          </div>

                          <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                            {app.applicationNumber}
                          </p>

                          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                            <p className="truncate">Guardian: {app.parentName}</p>
                            <p className="font-mono">{app.contactNumber}</p>
                          </div>

                          <div className="mt-3 pt-2 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                            <span className="text-[10px] text-slate-400">{app.submissionDate}</span>
                            <button
                              onClick={() => handleAdvanceStage(app)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                              title="Move to next pipeline stage"
                            >
                              <span>Advance</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Table View */
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3">Applicant Name</th>
                  <th className="px-4 py-3">App ID</th>
                  <th className="px-4 py-3">Grade</th>
                  <th className="px-4 py-3">Stage</th>
                  <th className="px-4 py-3">Parent / Contact</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {candidates.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">
                      {a.applicantName}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-500">{a.applicationNumber}</td>
                    <td className="px-4 py-3 font-medium">{a.applyingClass}</td>
                    <td className="px-4 py-3">
                      <span className="capitalize font-semibold text-blue-600 dark:text-blue-400">
                        {a.stage.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span>{a.parentName}</span>
                      <span className="text-slate-400 block font-mono">{a.contactNumber}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleAdvanceStage(a)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                      >
                        <span>Advance</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* New Applicant Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Register Admission Inquiry"
        subtitle="Record prospective candidate inquiry into the CRM pipeline."
        maxWidth="md"
      >
        <form onSubmit={handleCreateApplicant} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Candidate Full Name *
            </label>
            <input
              type="text"
              required
              value={formData.applicantName}
              onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
              placeholder="e.g. Advait Nair"
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Applying Grade / Class *
            </label>
            <select
              value={formData.applyingClass}
              onChange={(e) => setFormData({ ...formData, applyingClass: e.target.value })}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs sm:text-sm cursor-pointer"
            >
              <option value="Class 1">Class 1</option>
              <option value="Class 6">Class 6</option>
              <option value="Class 8">Class 8</option>
              <option value="Class 9">Class 9</option>
              <option value="Class 11 (Science)">Class 11 (Science)</option>
              <option value="Class 11 (Commerce)">Class 11 (Commerce)</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Guardian Name *
            </label>
            <input
              type="text"
              required
              value={formData.parentName}
              onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
              placeholder="e.g. Suresh Nair"
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs sm:text-sm"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Contact Phone Number *
            </label>
            <input
              type="tel"
              required
              value={formData.contactNumber}
              onChange={(e) => setFormData({ ...formData, contactNumber: e.target.value })}
              placeholder="+91 98765 00000"
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs sm:text-sm font-mono"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Guardian Email Address
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="parent@example.com"
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white text-xs sm:text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs"
            >
              Record Inquiry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
