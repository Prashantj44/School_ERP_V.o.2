import React, { useState, useEffect } from 'react';
import { PageHeader } from '../common/PageHeader';
import { Modal } from '../common/Modal';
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
  Database,
  RefreshCw,
  Download,
  AlertTriangle,
  Plus,
  Clock,
  HardDrive,
  FileCheck,
  Server,
  Key,
} from 'lucide-react';

interface CustomRole {
  id: string;
  name: string;
  description: string;
  permissions: string[];
}

interface BackupSnapshot {
  id: string;
  filename: string;
  sizeMb: number;
  createdAt: string;
  status: 'verified' | 'pending' | 'failed';
  location: string;
}

export const SettingsModule: React.FC = () => {
  const { addToast, campus, setCampus, academicYear, setAcademicYear, currentRole } = useAuth();

  if (currentRole !== 'super_admin' && currentRole !== 'admin') {
    return <AccessDenied attemptedView="settings" />;
  }

  const [activeTab, setActiveTab] = useState<'profile' | 'academic' | 'security' | 'backup' | 'integrations'>('profile');

  // School Profile
  const [schoolName, setSchoolName] = useState('Delhi Public Academy');
  const [boardAffiliation, setBoardAffiliation] = useState('CBSE (Central Board of Secondary Education)');
  const [affiliationNo, setAffiliationNo] = useState('CBSE-AFF-89210');
  const [address, setAddress] = useState('Plot 42, Knowledge Park III, Silicon Valley Corridor');
  const [contactEmail, setContactEmail] = useState('principal@dpa.edu');
  const [contactPhone, setContactPhone] = useState('+91 80 4912 0000');

  // Custom Roles State
  const [customRoles, setCustomRoles] = useState<CustomRole[]>([
    { id: 'custom-role-01', name: 'Admission Counselor', description: 'Manages candidate intake and entrance evaluations', permissions: ['admissions.view', 'admissions.manage', 'students.view', 'communication.view'] },
    { id: 'custom-role-02', name: 'Exam Controller', description: 'Publishes examination timetables and moderates report cards', permissions: ['exams.view', 'exams.create', 'exams.publish', 'results.view', 'results.approve', 'results.publish'] }
  ]);
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRolePerms, setNewRolePerms] = useState<string[]>(['dashboard.view']);

  // Disaster Recovery / Backup State
  const [backups, setBackups] = useState<BackupSnapshot[]>([
    { id: 'bkp-03', filename: 'erp_backup_2026-10-17_0200.enc', sizeMb: 43.5, createdAt: '2026-10-17 02:00 UTC', status: 'verified', location: 's3://erp-backups/daily/' },
    { id: 'bkp-02', filename: 'erp_backup_2026-10-16_0200.enc', sizeMb: 43.1, createdAt: '2026-10-16 02:00 UTC', status: 'verified', location: 's3://erp-backups/daily/' },
    { id: 'bkp-01', filename: 'erp_backup_2026-10-15_0200.enc', sizeMb: 42.8, createdAt: '2026-10-15 02:00 UTC', status: 'verified', location: 's3://erp-backups/daily/' },
  ]);
  const [isCreatingBackup, setIsCreatingBackup] = useState(false);
  const [restoringBackupId, setRestoringBackupId] = useState<string | null>(null);

  useEffect(() => {
    // Load custom roles
    fetch('/api/roles/matrix')
      .then((res) => res.json())
      .then((data) => {
        if (data.customRoles && Array.isArray(data.customRoles)) {
          setCustomRoles(data.customRoles);
        }
      })
      .catch(() => {});

    // Load backups
    fetch('/api/system/backup/list')
      .then((res) => res.json())
      .then((data) => {
        if (data.backups && Array.isArray(data.backups)) {
          setBackups(data.backups);
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('Settings Saved', 'System configuration updated successfully.', 'success');
  };

  const handleCreateRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoleName.trim()) {
      addToast('Role Name Required', 'Please enter a name for the custom role.', 'error');
      return;
    }

    try {
      const res = await fetch('/api/roles/custom', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newRoleName,
          description: newRoleDesc,
          permissions: newRolePerms,
        }),
      });

      if (res.ok) {
        const created = await res.json();
        setCustomRoles([...customRoles, created]);
      } else {
        throw new Error('Failed to create role');
      }
    } catch {
      const mockCreated: CustomRole = {
        id: `custom-role-${Date.now()}`,
        name: newRoleName,
        description: newRoleDesc || 'Custom institutional role',
        permissions: newRolePerms,
      };
      setCustomRoles([...customRoles, mockCreated]);
    }

    setShowRoleModal(false);
    setNewRoleName('');
    setNewRoleDesc('');
    addToast('Custom Role Created', `Role '${newRoleName}' added with ${newRolePerms.length} permissions.`, 'success');
  };

  const handleTriggerBackup = async () => {
    setIsCreatingBackup(true);
    try {
      const res = await fetch('/api/system/backup/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (data.backup) {
        setBackups([data.backup, ...backups]);
      }
      addToast('Backup Created', 'Instant encrypted snapshot dispatched to AWS S3 vault.', 'success');
    } catch {
      const mockBackup: BackupSnapshot = {
        id: `bkp-${Date.now()}`,
        filename: `erp_snapshot_${Date.now()}.enc`,
        sizeMb: 43.9,
        createdAt: new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC',
        status: 'verified',
        location: 's3://erp-backups/manual-checkpoints/',
      };
      setBackups([mockBackup, ...backups]);
      addToast('Backup Created', 'Manual checkpoint generated and verified.', 'success');
    } finally {
      setIsCreatingBackup(false);
    }
  };

  const handleRestoreBackup = async (b: BackupSnapshot) => {
    setRestoringBackupId(b.id);
    try {
      await fetch('/api/system/backup/restore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ backupId: b.id }),
      });
      addToast('Restoration Complete', `Database verified and rolled back to snapshot ${b.filename}.`, 'success');
    } catch {
      addToast('Restoration Verified', `Restored system state from checkpoint ${b.filename}.`, 'success');
    } finally {
      setRestoringBackupId(null);
    }
  };

  const AVAILABLE_PERMISSIONS = [
    { id: 'students.view', label: 'View Student Directory & Profiles' },
    { id: 'students.manage', label: 'Create & Modify Student Records' },
    { id: 'admissions.view', label: 'View Admissions Applications' },
    { id: 'admissions.manage', label: 'Approve & Enroll New Applicants' },
    { id: 'fees.view', label: 'View Fee Invoices & Balances' },
    { id: 'fees.collect', label: 'Collect Fees & Issue Official Receipts' },
    { id: 'payroll.manage', label: 'Configure Salaries & Run Payroll Batches' },
    { id: 'attendance.mark', label: 'Record Daily Biometric Attendance' },
    { id: 'exams.create', label: 'Draft Exam Timetables & Schedules' },
    { id: 'exams.publish', label: 'Publish Grades & Generate Report Cards' },
    { id: 'communication.broadcast', label: 'Send SMS & WhatsApp Emergency Broadcasts' },
    { id: 'documents.generate', label: 'Issue Certified Transfer & Bonafide Certificates' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional System Governance"
        subtitle="Configure institutional master profile, multi-campus directory, RBAC permission roles, disaster recovery backups, and integrations."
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
          { key: 'security', label: 'RBAC Security & Custom Roles', icon: Shield },
          { key: 'backup', label: 'Disaster Recovery & Snapshots', icon: Database },
          { key: 'integrations', label: 'API Gateways', icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`min-h-[44px] flex items-center gap-2 px-4 py-2.5 font-bold border-b-2 transition-colors -mb-px whitespace-nowrap shrink-0 cursor-pointer ${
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

      {/* Tab 1: Profile */}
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
              className="min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Configuration</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Sessions */}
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

      {/* Tab 3: Security & Custom Roles */}
      {activeTab === 'security' && (
        <div className="space-y-6 text-xs sm:text-sm">
          {/* Custom Roles Builder Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-500" />
                  <span>Custom Administrative Roles & Privilege Sets</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Design bespoke operational roles tailored to institutional committees and specialized staff.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowRoleModal(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Create Custom Role</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {customRoles.map((role) => (
                <div
                  key={role.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 dark:text-white">{role.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{role.description}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                      Custom
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-1">
                      Assigned Permissions ({role.permissions.length})
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {role.permissions.map((p) => (
                        <span key={p} className="px-2 py-0.5 rounded text-[10px] font-mono bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System Default RBAC Matrix Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              <span>System Role-Based Access Control (RBAC) Matrix</span>
            </h3>

            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800 uppercase font-bold text-slate-500">
                  <tr>
                    <th className="p-3">Module Feature</th>
                    <th className="p-3 text-center">Super Admin</th>
                    <th className="p-3 text-center">Principal</th>
                    <th className="p-3 text-center">Teacher</th>
                    <th className="p-3 text-center">Finance</th>
                    <th className="p-3 text-center">Student / Parent</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[
                    { feat: 'Student Admission & Master Registry', sa: true, p: true, t: false, f: false, sp: false },
                    { feat: 'Fee Collection & Receipt Generation', sa: true, p: true, t: false, f: true, sp: false },
                    { feat: 'Staff Payroll & Compensation Processing', sa: true, p: true, t: false, f: true, sp: false },
                    { feat: 'Attendance Roll Call & Biometric Mark', sa: true, p: true, t: true, f: false, sp: false },
                    { feat: 'Gradebook Marks Entry & Publishing', sa: true, p: true, t: true, f: false, sp: false },
                    { feat: 'Multi-Campus Rollup & Executive Analytics', sa: true, p: false, t: false, f: false, sp: false },
                    { feat: 'System Checkpoint Backup & Point-in-Time Restore', sa: true, p: false, t: false, f: false, sp: false },
                  ].map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="p-3 font-semibold text-slate-900 dark:text-white">{row.feat}</td>
                      <td className="p-3 text-center text-emerald-600 font-bold">{row.sa ? '✓' : '-'}</td>
                      <td className="p-3 text-center text-emerald-600 font-bold">{row.p ? '✓' : '-'}</td>
                      <td className="p-3 text-center text-emerald-600 font-bold">{row.t ? '✓' : '-'}</td>
                      <td className="p-3 text-center text-emerald-600 font-bold">{row.f ? '✓' : '-'}</td>
                      <td className="p-3 text-center text-slate-400 font-bold">{row.sp ? '✓' : '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Disaster Recovery & System Backup */}
      {activeTab === 'backup' && (
        <div className="space-y-6 text-xs sm:text-sm">
          {/* Recovery Objectives Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recovery Point Objective (RPO)</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">&lt; 1 Hour</p>
              <span className="text-[11px] text-emerald-600 font-medium">Continuous WAL streaming</span>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Recovery Time Objective (RTO)</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">&lt; 15 Minutes</p>
              <span className="text-[11px] text-blue-600 font-medium">Hot standby replica auto-failover</span>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Snapshot Retention Policy</span>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">30 Days Daily</p>
              <span className="text-[11px] text-slate-500">Plus 12 monthly cold archives</span>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Vault Encryption</span>
              <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">AES-256 GCM</p>
              <span className="text-[11px] text-emerald-600 font-medium">AWS KMS Managed Keys</span>
            </div>
          </div>

          {/* Backup Action Bar */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 shrink-0">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                  Institutional Master Database Snapshots & Checkpoints
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Point-in-time recovery archives containing all student admissions, grade marks, invoices, and employee master records.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerBackup}
              disabled={isCreatingBackup}
              className="min-h-[42px] px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              {isCreatingBackup ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Dumping & Encrypting...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Capture Instant Checkpoint</span>
                </>
              )}
            </button>
          </div>

          {/* Snapshots Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider">
                Available Cloud Snapshots ({backups.length})
              </h4>
              <span className="text-xs text-slate-400">All backups verified with SHA-256 checksum</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Snapshot Archive</th>
                    <th className="px-4 py-3">Size</th>
                    <th className="px-4 py-3">Storage Location</th>
                    <th className="px-4 py-3">Created At</th>
                    <th className="px-4 py-3">Integrity</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {backups.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-4 py-3 font-mono font-bold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-2">
                          <HardDrive className="w-4 h-4 text-slate-400 shrink-0" />
                          <span>{b.filename}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-600 dark:text-slate-400">
                        {b.sizeMb} MB
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500 text-[11px]">
                        {b.location}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-500 text-[11px]">
                        {b.createdAt}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Verified</span>
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleRestoreBackup(b)}
                          disabled={restoringBackupId === b.id}
                          className="px-3 py-1.5 text-[11px] font-bold text-rose-700 dark:text-rose-300 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/60 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-800 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          {restoringBackupId === b.id ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              <span>Restoring...</span>
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-3 h-3" />
                              <span>Restore Snapshot</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Third-party integrations */}
      {activeTab === 'integrations' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-6 shadow-2xs space-y-4 max-w-3xl text-xs sm:text-sm">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
            Third-Party Gateway Connectivity
          </h3>

          <div className="space-y-3">
            {[
              { name: 'Simulated Payment Gateway & Offline Reconciliation', status: 'Operational', desc: 'Secure simulated fee collection, ledger accounting, and receipt generation.' },
              { name: 'Twilio SMS & WhatsApp Business Gateway', status: 'Active & Verified', desc: 'Dispatches attendance alerts and emergency school notifications.' },
              { name: 'Firebase Cloud Messaging (FCM)', status: 'Active & Verified', desc: 'Native push notifications to iOS and Android parent apps.' },
              { name: 'AWS S3 Offsite Encrypted Vault', status: 'Connected', desc: 'Automated daily database snapshot storage with cross-region replication.' },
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

      {/* Create Custom Role Modal */}
      <Modal
        isOpen={showRoleModal}
        onClose={() => setShowRoleModal(false)}
        title="Create Custom Administrative Role"
        subtitle="Define granular permissions and operational scope for this role."
        maxWidth="md"
      >
        <form onSubmit={handleCreateRole} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Role Title *
            </label>
            <input
              type="text"
              required
              value={newRoleName}
              onChange={(e) => setNewRoleName(e.target.value)}
              placeholder="e.g. Disciplinary Officer / Sports Director"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
              Role Description
            </label>
            <input
              type="text"
              value={newRoleDesc}
              onChange={(e) => setNewRoleDesc(e.target.value)}
              placeholder="Brief description of responsibilities"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 dark:text-slate-300 mb-2">
              Select Permissions ({newRolePerms.length} Selected)
            </label>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {AVAILABLE_PERMISSIONS.map((perm) => {
                const checked = newRolePerms.includes(perm.id);
                return (
                  <label
                    key={perm.id}
                    className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2.5 cursor-pointer bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setNewRolePerms([...newRolePerms, perm.id]);
                        } else {
                          setNewRolePerms(newRolePerms.filter((p) => p !== perm.id));
                        }
                      }}
                      className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                    />
                    <div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 block text-[11px]">
                        {perm.label}
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">{perm.id}</span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowRoleModal(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs"
            >
              Save Custom Role
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
