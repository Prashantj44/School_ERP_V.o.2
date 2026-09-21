import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import {
  LayoutDashboard,
  CalendarCheck,
  BookOpen,
  FileSpreadsheet,
  CalendarDays,
  CreditCard,
  Megaphone,
  Users,
  BarChart3,
  Library,
  Bus,
  Package,
  MoreHorizontal,
  X,
  Shield,
  Settings,
  ShieldAlert,
  FileText,
  UserPlus,
  Award,
} from 'lucide-react';
import { BottomSheet } from '../common/BottomSheet';
import { canAccessView } from '../../types/rbac';

interface NavAction {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
}

export const MobileBottomNav: React.FC = () => {
  const { currentRole, activeView, setActiveView } = useAuth();
  const [moreSheetOpen, setMoreSheetOpen] = useState(false);

  // Role-specific Primary 4 actions + 'More'
  const getRoleActions = (role: UserRole): NavAction[] => {
    switch (role) {
      case 'teacher':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'attendance', label: 'Attendance', icon: CalendarCheck, badge: 'Due' },
          { id: 'academics', label: 'Classes', icon: BookOpen },
          { id: 'assignments', label: 'Homework', icon: FileSpreadsheet },
        ];
      case 'student':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'timetable', label: 'Timetable', icon: CalendarDays },
          { id: 'assignments', label: 'Tasks', icon: FileSpreadsheet, badge: '2' },
          { id: 'fees', label: 'Fees', icon: CreditCard },
        ];
      case 'parent':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
          { id: 'fees', label: 'Fees', icon: CreditCard, badge: 'Due' },
          { id: 'communication', label: 'Messages', icon: Megaphone },
        ];
      case 'principal':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
          { id: 'academics', label: 'Academics', icon: BookOpen },
          { id: 'reports', label: 'Reports', icon: BarChart3 },
        ];
      case 'finance':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'fees', label: 'Fees', icon: CreditCard },
          { id: 'students', label: 'Ledger', icon: Users },
          { id: 'reports', label: 'Reports', icon: BarChart3 },
        ];
      case 'librarian':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'library', label: 'Library', icon: Library },
          { id: 'students', label: 'Students', icon: Users },
          { id: 'communication', label: 'Notices', icon: Megaphone },
        ];
      case 'transport':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'transport', label: 'Fleet', icon: Bus },
          { id: 'students', label: 'Passengers', icon: Users },
          { id: 'communication', label: 'Alerts', icon: Megaphone },
        ];
      case 'staff':
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'inventory', label: 'Inventory', icon: Package },
          { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
          { id: 'communication', label: 'Notices', icon: Megaphone },
        ];
      case 'super_admin':
      case 'admin':
      default:
        return [
          { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
          { id: 'students', label: 'Students', icon: Users },
          { id: 'attendance', label: 'Roll Call', icon: CalendarCheck },
          { id: 'fees', label: 'Fees', icon: CreditCard },
        ];
    }
  };

  const primaryActions = getRoleActions(currentRole);

  // All secondary modules for the "More" drawer, strictly filtered by current role permissions
  const allModules = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, category: 'Overview' },
    { id: 'students', label: 'Students & Users', icon: Users, category: 'Academic' },
    { id: 'admissions', label: 'Admissions Pipeline', icon: UserPlus, category: 'Academic' },
    { id: 'academics', label: 'Academics & Classes', icon: BookOpen, category: 'Academic' },
    { id: 'attendance', label: 'Attendance & Biometrics', icon: CalendarCheck, category: 'Academic' },
    { id: 'timetable', label: 'Timetable Matrix', icon: CalendarDays, category: 'Academic' },
    { id: 'assignments', label: 'Assignments & Tasks', icon: FileSpreadsheet, category: 'Academic' },
    { id: 'exams', label: 'Exams & Gradebook', icon: Award, category: 'Academic' },
    { id: 'fees', label: 'Fees & Treasury', icon: CreditCard, category: 'Finance' },
    { id: 'library', label: 'Library Resource', icon: Library, category: 'Operations' },
    { id: 'transport', label: 'Transport Fleet', icon: Bus, category: 'Operations' },
    { id: 'inventory', label: 'Stock & Inventory', icon: Package, category: 'Operations' },
    { id: 'communication', label: 'Communication & Notices', icon: Megaphone, category: 'Governance' },
    { id: 'documents', label: 'Document Repository', icon: FileText, category: 'Governance' },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, category: 'Governance' },
    { id: 'settings', label: 'System Settings', icon: Settings, category: 'Administration' },
    { id: 'audit_logs', label: 'Audit Trail & Logs', icon: ShieldAlert, category: 'Administration' },
  ].filter((m) => canAccessView(currentRole, m.id));

  const handleSelectModule = (id: string) => {
    setActiveView(id);
    setMoreSheetOpen(false);
  };

  return (
    <>
      {/* Mobile Fixed Bottom Navigation Bar (hidden on md: screens and above) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 md:hidden safe-area-inset-bottom"
        aria-label="Mobile Navigation"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
          {primaryActions.map((action) => {
            const Icon = action.icon;
            const isActive = activeView === action.id;

            return (
              <button
                key={action.id}
                onClick={() => setActiveView(action.id)}
                className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 px-1 transition-all active:scale-95 ${
                  isActive
                    ? 'text-blue-600 dark:text-blue-400 font-extrabold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                  {action.badge && (
                    <span className="absolute -top-1 -right-2 px-1 py-0.2 rounded-full text-[9px] font-extrabold bg-rose-600 text-white leading-none">
                      {action.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] tracking-tight mt-1 truncate max-w-full">
                  {action.label}
                </span>
                {isActive && (
                  <span className="absolute bottom-1 w-5 h-1 rounded-full bg-blue-600 dark:bg-blue-400" />
                )}
              </button>
            );
          })}

          {/* 5th Action: "More" Drawer Button */}
          <button
            onClick={() => setMoreSheetOpen(true)}
            className={`relative flex flex-col items-center justify-center min-h-[44px] py-1 px-1 transition-all active:scale-95 ${
              moreSheetOpen
                ? 'text-blue-600 dark:text-blue-400 font-extrabold'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
            }`}
          >
            <MoreHorizontal className="w-5 h-5" />
            <span className="text-[10px] tracking-tight mt-1">More</span>
          </button>
        </div>
      </nav>

      {/* "More" Full Screen/Bottom Sheet Hub */}
      <BottomSheet
        isOpen={moreSheetOpen}
        onClose={() => setMoreSheetOpen(false)}
        title="All ERP Modules"
        subtitle="Quick access across all departments"
        maxHeight="max-h-[85vh]"
      >
        <div className="grid grid-cols-3 gap-2.5 pb-4">
          {allModules.map((mod) => {
            const Icon = mod.icon;
            const isActive = activeView === mod.id;

            return (
              <button
                key={mod.id}
                onClick={() => handleSelectModule(mod.id)}
                className={`min-h-[72px] p-3 rounded-xl border flex flex-col items-center justify-center text-center transition-all active:scale-95 ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200'
                }`}
              >
                <Icon className={`w-5 h-5 mb-1.5 ${isActive ? 'text-white' : 'text-blue-600 dark:text-blue-400'}`} />
                <span className="text-[11px] font-bold line-clamp-2 leading-tight">
                  {mod.label}
                </span>
              </button>
            );
          })}
        </div>
      </BottomSheet>
    </>
  );
};
