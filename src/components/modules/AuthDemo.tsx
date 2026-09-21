import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { PageHeader } from '../common/PageHeader';
import { Modal } from '../common/Modal';
import {
  ShieldCheck,
  KeyRound,
  Smartphone,
  CheckCircle2,
  Lock,
  Mail,
  User,
  ArrowRight,
} from 'lucide-react';

const DEMO_ROLES: { role: UserRole; label: string; desc: string }[] = [
  { role: 'super_admin', label: 'Super Administrator', desc: 'Full institutional governance & root control' },
  { role: 'principal', label: 'Principal / Director', desc: 'Academic oversight, admissions & analytics' },
  { role: 'teacher', label: 'Teacher / Faculty', desc: 'Daily roll call, marksheets & coursework' },
  { role: 'student', label: 'Student', desc: 'Homework, exam results & timetable' },
  { role: 'parent', label: 'Parent / Guardian', desc: 'Fee payments, child attendance & notices' },
  { role: 'finance', label: 'Finance & Accounts', desc: 'Receivables, billing & gateway settlements' },
  { role: 'librarian', label: 'Librarian', desc: 'Book circulation, catalog & overdue fines' },
  { role: 'transport', label: 'Fleet / Transport Manager', desc: 'Route tracking, GPS & student manifests' },
];

export const AuthDemo: React.FC = () => {
  const { currentRole, switchRole, addToast, setActiveView, logout } = useAuth();
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpVal, setOtpVal] = useState('');
  const [pendingRole, setPendingRole] = useState<UserRole>('super_admin');

  const handleSelectRole = (r: UserRole) => {
    setPendingRole(r);
    setShowOtpModal(true);
  };

  const handleVerify2fa = (e: React.FormEvent) => {
    e.preventDefault();
    switchRole(pendingRole);
    setShowOtpModal(false);
    setOtpVal('');
    addToast('Authentication Successful', `Switched active session to ${pendingRole.replace('_', ' ').toUpperCase()}.`, 'success');
    setActiveView('dashboard');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Enterprise SSO & Authentication Gateway"
        subtitle="Multi-tenant authentication portal with multi-factor authentication (2FA) and RBAC role switching."
        breadcrumbs={[
          { label: 'Security & Access', view: 'auth_demo' },
          { label: 'SSO Portal' },
        ]}
        actions={
          <button
            onClick={() => logout()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>Open Dedicated Login Screen</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Role Simulator */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-6 shadow-xs">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
            Simulate Role-Based Authentication
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Click any commercial role below to test the dedicated dashboard, navigation permissions, and feature boundaries.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {DEMO_ROLES.map((r) => {
              const isCurrent = currentRole === r.role;
              return (
                <div
                  key={r.role}
                  onClick={() => handleSelectRole(r.role)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isCurrent
                      ? 'bg-blue-50/60 dark:bg-blue-950/30 border-blue-600 shadow-xs ring-1 ring-blue-600'
                      : 'bg-white dark:bg-slate-800/40 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {r.label}
                      </span>
                      {isCurrent && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                          Active Role
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      {r.desc}
                    </p>
                  </div>

                  <div className="mt-4 pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-blue-600 dark:text-blue-400 font-semibold">
                    <span>{isCurrent ? 'Currently Logged In' : 'Sign in as this user'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Security Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Enterprise Security Specifications
          </h3>

          <div className="space-y-3 text-xs">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-emerald-600 font-bold mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>NextAuth / OAuth2 Session Ready</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400">
                JWT tokens with HTTP-only cookies and cryptographic CSRF protection.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-blue-600 font-bold mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>Two-Factor Authentication (2FA)</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400">
                Mandatory TOTP / SMS verification enabled for all administrative roles.
              </p>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-2 text-indigo-600 font-bold mb-1">
                <Lock className="w-4 h-4" />
                <span>Prisma & MySQL Architecture</span>
              </div>
              <p className="text-slate-500 dark:text-slate-400">
                Clean type-safe API boundaries matching backend entity schemas.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 2FA Verification Modal */}
      <Modal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        title="Two-Factor Security Verification"
        subtitle={`Confirm authentication for role: ${pendingRole.replace('_', ' ').toUpperCase()}`}
        maxWidth="sm"
      >
        <form onSubmit={handleVerify2fa} className="space-y-4 text-xs sm:text-sm">
          <div className="text-center py-2">
            <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950 flex items-center justify-center mx-auto text-blue-600 mb-2">
              <Smartphone className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-500">
              A 6-digit authentication code has been sent to your registered authenticator app or phone.
            </p>
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 text-center mb-1">
              Enter 6-digit Verification Code
            </label>
            <input
              type="text"
              autoFocus
              maxLength={6}
              placeholder="1 2 3 4 5 6"
              value={otpVal}
              onChange={(e) => setOtpVal(e.target.value)}
              className="w-full text-center text-lg tracking-widest font-mono font-bold px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
            />
            <p className="text-[10px] text-center text-slate-400 mt-1">
              Demo bypass: Type any digits or leave blank and submit.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowOtpModal(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              Verify & Sign In
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
