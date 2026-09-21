import React, { useState } from 'react';
import { PageHeader } from '../common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { AccessDenied } from '../common/AccessDenied';
import {
  Building,
  Calendar,
  Shield,
  Bell,
  Save,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export const SettingsModule: React.FC = () => {
  const { addToast, campus, setCampus, academicYear, setAcademicYear, currentRole } = useAuth();

  if (currentRole !== 'super_admin' && currentRole !== 'admin') {
    return <AccessDenied attemptedView="settings" />;
  }
  const [activeTab, setActiveTab] = useState<'profile' | 'academic' | 'security' | 'integrations'>('profile');

  // School Profile
  const [schoolName, setSchoolName] = useState('Delhi Public Academy');
  const [boardAffiliation, setBoardAffiliation] = useState('CBSE (Central Board of Secondary Education)');
  const [affiliationNo, setAffiliationNo] = useState('CBSE-AFF-89210');
  const [address, setAddress] = useState('Plot 42, Knowledge Park III, Silicon Valley Corridor');
  const [contactEmail, setContactEmail] = useState('principal@dpa.edu');
  const [contactPhone, setContactPhone] = useState('+91 80 4912 0000');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('Settings Saved', 'System configuration updated successfully.', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional System Governance"
        subtitle="Configure institutional master profile, multi-campus directory, academic sessions, and security permissions."
        breadcrumbs={[
          { label: 'Settings', view: 'settings' },
          { label: 'System Configuration' },
        ]}
      />

      {/* Tabs with clean horizontal mobile scrolling */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs sm:text-sm overflow-x-auto scrollbar-none">
        {[
          { key: 'profile', label: 'Institutional Profile', icon: Building },
          { key: 'academic', label: 'Sessions & Campuses', icon: Calendar },
          { key: 'security', label: 'RBAC Security Matrix', icon: Shield },
          { key: 'integrations', label: 'API Gateways', icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`min-h-[44px] flex items-center gap-2 px-4 py-2.5 font-bold border-b-2 transition-colors -mb-px whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-blue-600 text-blue-600 dark:text-blue-400'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSave} className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4 max-w-3xl text-xs sm:text-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            School Demographic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Institution Name
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Board / Educational Accreditation
              </label>
              <input
                type="text"
                value={boardAffiliation}
                onChange={(e) => setBoardAffiliation(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Affiliation Code / Registration ID
              </label>
              <input
                type="text"
                value={affiliationNo}
                onChange={(e) => setAffiliationNo(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Official Contact Email
              </label>
              <input
                type="email"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Registered Physical Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </form>
      )}

      {activeTab === 'academic' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4 max-w-3xl text-xs sm:text-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Academic Sessions & Multi-Campus Governance
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Active Academic Session
              </label>
              <select
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="2025-2026">2025-2026 (Current Active Session)</option>
                <option value="2026-2027">2026-2027 (Upcoming Session)</option>
                <option value="2024-2025">2024-2025 (Archived Session)</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Active Campus Node
              </label>
              <select
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="Central Campus">Central Campus (Primary)</option>
                <option value="North Wing Campus">North Wing Campus</option>
                <option value="East Technical Academy">East Technical Academy</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'security' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xs text-xs sm:text-sm space-y-4">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Role-Based Access Control (RBAC) Permission Matrix
          </h3>
          <p className="text-xs text-slate-500">
            Enforce granular operational permissions across institutional administrative roles.
          </p>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800 uppercase font-bold text-slate-500">
                <tr>
                  <th className="p-3">Module Feature</th>
                  <th className="p-3 text-center">Super Admin</th>
                  <th className="p-3 text-center">Principal</th>
                  <th className="p-3 text-center">Teacher</th>
                  <th className="p-3 text-center">Student / Parent</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {[
                  { feat: 'Student Admission & Master Registry', sa: true, p: true, t: false, sp: false },
                  { feat: 'Fee Collection & Receipt Generation', sa: true, p: true, t: false, sp: false },
                  { feat: 'Attendance Roll Call & Editing', sa: true, p: true, t: true, sp: false },
                  { feat: 'Gradebook Marks Entry & Publishing', sa: true, p: true, t: true, sp: false },
                  { feat: 'Broadcast Emergency SMS Notifications', sa: true, p: true, t: false, sp: false },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="p-3 font-semibold text-slate-900 dark:text-white">{row.feat}</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">{row.sa ? '✓' : '-'}</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">{row.p ? '✓' : '-'}</td>
                    <td className="p-3 text-center text-emerald-600 font-bold">{row.t ? '✓' : '-'}</td>
                    <td className="p-3 text-center text-slate-400 font-bold">{row.sp ? '✓' : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'integrations' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4 max-w-3xl text-xs sm:text-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Third-Party Gateway Connectivity
          </h3>

          <div className="space-y-3">
            {[
              { name: 'Stripe & Razorpay Payment Webhooks', status: 'Active & Verified', desc: 'Real-time reconciliation of digital credit card & UPI fee payments.' },
              { name: 'Twilio SMS & WhatsApp Business Gateway', status: 'Active & Verified', desc: 'Dispatches attendance alerts and emergency school notifications.' },
              { name: 'Firebase Cloud Messaging (FCM)', status: 'Active & Verified', desc: 'Native push notifications to iOS and Android parent apps.' },
            ].map((gate, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{gate.name}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">{gate.desc}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 font-bold text-xs border border-emerald-200 dark:border-emerald-800 self-start sm:self-auto">
                  {gate.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
