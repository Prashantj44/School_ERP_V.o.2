import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { ShieldAlert, ArrowLeft, Lock, UserCheck } from 'lucide-react';

interface AccessDeniedProps {
  attemptedView?: string;
  requiredPermission?: string;
  onBackToDashboard?: () => void;
}

const VIEW_TITLES: Record<string, string> = {
  settings: 'System Governance & Technical Settings',
  audit_logs: 'Security Audit Trail & Logs',
  students: 'Student Directory & Records Administration',
  admissions: 'Admissions Pipeline & Candidate Verification',
  fees: 'Fees & Treasury Administration',
  academics: 'Curriculum & Class Configuration',
  reports: 'Institutional Reports & Analytics',
  inventory: 'Stock & Inventory Logistics',
  transport: 'Transport Fleet & Route Telematics',
  library: 'Library Resource & Circulation Desk',
};

export const AccessDenied: React.FC<AccessDeniedProps> = ({
  attemptedView = 'this section',
  requiredPermission,
  onBackToDashboard,
}) => {
  const { currentRole, currentUser, setActiveView } = useAuth();

  const handleReturn = () => {
    if (onBackToDashboard) {
      onBackToDashboard();
    } else {
      setActiveView('dashboard');
    }
  };

  const moduleName = VIEW_TITLES[attemptedView] || attemptedView;

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-6 sm:p-8 text-center space-y-6 animate-in fade-in zoom-in-95 duration-200">
        {/* Shield Icon Container */}
        <div className="mx-auto w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-900/60 flex items-center justify-center text-rose-600 dark:text-rose-400 shadow-inner">
          <ShieldAlert className="w-8 h-8" />
        </div>

        {/* Heading */}
        <div className="space-y-2">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Access Restricted
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            You do not have authorization to access <span className="font-semibold text-slate-800 dark:text-slate-200">{moduleName}</span>.
          </p>
        </div>

        {/* Identity & Scope Card */}
        <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-xl p-3.5 text-left text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Signed in as:</span>
            <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[200px]">
              {currentUser?.name || 'Authorized User'}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span>Active Role:</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold uppercase text-[10px]">
              <UserCheck className="w-3 h-3" />
              {currentRole.replace(/_/g, ' ')}
            </span>
          </div>
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-200 dark:border-slate-700/60 text-[11px]">
            <span>Security Policy:</span>
            <span className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
              <Lock className="w-3 h-3 text-amber-500" />
              Strict Role-Based Isolation
            </span>
          </div>
        </div>

        {/* Policy note */}
        <p className="text-[11px] text-slate-500 dark:text-slate-500 leading-normal">
          In accordance with institutional security policies, features outside your assigned responsibilities are restricted. If you require access, please contact your systems administrator.
        </p>

        {/* Action Button */}
        <div>
          <button
            onClick={handleReturn}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 active:scale-98 transition-all shadow-md cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to My Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
