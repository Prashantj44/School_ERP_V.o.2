import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { canAccessView } from '../../types/rbac';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  BookOpen,
  CalendarCheck,
  CalendarDays,
  FileSpreadsheet,
  Award,
  CreditCard,
  Library,
  Bus,
  Package,
  Megaphone,
  FileText,
  BarChart3,
  Settings,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Sparkles,
  X,
  Lock,
  Briefcase,
  Banknote,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

interface NavItemConfig {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | number;
  group: 'overview' | 'academic' | 'operations' | 'finance' | 'governance';
}

const ALL_NAV_ITEMS: NavItemConfig[] = [
  // Overview
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'overview' },

  // Academic & Student Core
  { id: 'students', label: 'Students Directory', icon: Users, badge: '710', group: 'academic' },
  { id: 'admissions', label: 'Admissions Pipeline', icon: UserPlus, badge: '28', group: 'academic' },
  { id: 'academics', label: 'Academics & Classes', icon: BookOpen, group: 'academic' },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck, group: 'academic' },
  { id: 'timetable', label: 'Timetable Matrix', icon: CalendarDays, group: 'academic' },
  { id: 'assignments', label: 'Assignments & Tasks', icon: FileSpreadsheet, badge: 'Due', group: 'academic' },
  { id: 'exams', label: 'Exams & Gradebook', icon: Award, group: 'academic' },

  // Operations & Logistics
  { id: 'hr', label: 'HR & Faculty', icon: Briefcase, group: 'operations' },
  { id: 'transport', label: 'Transport Fleet', icon: Bus, group: 'operations' },
  { id: 'library', label: 'Library Resource', icon: Library, group: 'operations' },
  { id: 'inventory', label: 'Stock & Inventory', icon: Package, group: 'operations' },

  // Finance & Treasury
  { id: 'fees', label: 'Fees & Treasury', icon: CreditCard, group: 'finance' },
  { id: 'payroll', label: 'Staff Payroll', icon: Banknote, group: 'finance' },

  // Communication & Governance
  { id: 'communication', label: 'Notices & Broadcasts', icon: Megaphone, badge: 'New', group: 'governance' },
  { id: 'documents', label: 'Document Repository', icon: FileText, group: 'governance' },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, group: 'governance' },
  { id: 'audit_logs', label: 'Audit Trail & Logs', icon: ShieldAlert, group: 'governance' },
  { id: 'settings', label: 'System Governance', icon: Settings, group: 'governance' },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onMobileClose }) => {
  const { currentRole, activeView, setActiveView, sidebarCollapsed, setSidebarCollapsed, currentUser, setAiModalOpen } = useAuth();

  // Filter navigation items strictly by canAccessView
  const visibleItems = ALL_NAV_ITEMS.filter((item) => canAccessView(currentRole, item.id));

  // Contextual label adjustments per role for UX clarity
  const getContextualLabel = (item: NavItemConfig): string => {
    if (item.id === 'students') {
      if (currentRole === 'teacher') return 'Assigned Students';
      if (currentRole === 'finance') return 'Student Billing Roster';
      if (currentRole === 'transport') return 'Passenger Manifest';
      if (currentRole === 'librarian') return 'Library Members';
    }
    if (item.id === 'fees') {
      if (currentRole === 'student') return 'My Fees & Receipts';
      if (currentRole === 'parent') return 'Tuition & Fees';
    }
    if (item.id === 'transport' && (currentRole === 'student' || currentRole === 'parent')) {
      return 'Bus Route & Live Status';
    }
    if (item.id === 'attendance' && currentRole === 'teacher') {
      return 'Daily Roll Call';
    }
    if (item.id === 'attendance' && (currentRole === 'student' || currentRole === 'parent')) {
      return 'Attendance Record';
    }
    return item.label;
  };

  const groups: { key: NavItemConfig['group']; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'academic', label: 'Academics & Students' },
    { key: 'operations', label: 'Operations & Logistics' },
    { key: 'finance', label: 'Finance & Treasury' },
    { key: 'governance', label: 'Governance & Security' },
  ];

  const handleNavClick = (viewId: string) => {
    setActiveView(viewId);
    onMobileClose();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between overflow-y-auto overflow-x-hidden p-3 select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center justify-between px-2 py-3 mb-3 border-b border-slate-200/80 dark:border-slate-800">
          <div
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            {/* Brand emblem */}
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 dark:from-blue-600 dark:to-indigo-700 text-white shadow-xs group-hover:scale-105 transition-transform duration-200">
              <GraduationCap className="w-5 h-5 text-amber-300" />
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white leading-none">
                  EduERP
                </span>
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mt-0.5">
                  Campus Cloud
                </span>
              </div>
            )}
          </div>

          {/* Desktop / Tablet Collapse Toggle */}
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={onMobileClose}
            className="flex md:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* User Role Badge Banner */}
        {!sidebarCollapsed && (
          <div className="mb-3 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-600 dark:text-slate-300 truncate">
              {currentUser?.name?.split(' ')[0] || 'User'}
            </span>
            <span className="px-1.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 font-extrabold uppercase text-[9px] tracking-wider shrink-0">
              {currentRole.replace(/_/g, ' ')}
            </span>
          </div>
        )}

        {/* Grouped Navigation Links */}
        <div className="space-y-4">
          {groups.map((group) => {
            const itemsInGroup = visibleItems.filter((i) => i.group === group.key);
            if (itemsInGroup.length === 0) return null;

            return (
              <div key={group.key} className="space-y-1">
                {!sidebarCollapsed && (
                  <p className="px-2.5 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                    {group.label}
                  </p>
                )}
                {itemsInGroup.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  const label = getContextualLabel(item);

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleNavClick(item.id)}
                      title={sidebarCollapsed ? label : undefined}
                      className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-blue-600 text-white shadow-xs font-bold'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70'
                      } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300'}`} />
                      {!sidebarCollapsed && (
                        <div className="flex-1 flex items-center justify-between truncate text-left">
                          <span className="truncate">{label}</span>
                          {item.badge && (
                            <span
                              className={`ml-2 px-1.5 py-0.5 text-[10px] font-bold rounded-md leading-none ${
                                isActive
                                  ? 'bg-blue-700 text-white'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Info / AI Trigger */}
      <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
        <button
          onClick={() => setAiModalOpen(true)}
          className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/60 dark:border-indigo-800/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
          {!sidebarCollapsed && <span className="truncate">ERP AI Assistant</span>}
        </button>

        {!sidebarCollapsed && (
          <div className="px-2 text-[10px] text-slate-400 dark:text-slate-500 flex items-center justify-between">
            <span>RBAC Protected</span>
            <span className="font-mono">v2.5</span>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Sidebar (Permanent) */}
      <aside
        className={`hidden md:flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800 h-full transition-all duration-300 shrink-0 ${
          sidebarCollapsed ? 'w-18' : 'w-64'
        }`}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
            onClick={onMobileClose}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shadow-2xl z-50 animate-in slide-in-from-left duration-200">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
};
