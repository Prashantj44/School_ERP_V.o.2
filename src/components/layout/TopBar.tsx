import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { canAccessView } from '../../types/rbac';
import { NotificationsFlyout } from './NotificationsFlyout';
import { UserRole } from '../../types';
import {
  Search,
  Bell,
  Sun,
  Moon,
  HelpCircle,
  Menu,
  ChevronDown,
  Building2,
  Calendar,
  LogOut,
  Settings,
  User,
  Shield,
  Sparkles,
} from 'lucide-react';
import { AiAssistantModal } from '../ai/AiAssistantModal';
import { ThemeToggle } from '../common/ThemeToggle';
import { GraduationCap } from 'lucide-react';

interface TopBarProps {
  onMenuClick: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onMenuClick }) => {
  const {
    currentUser,
    currentRole,
    academicYear,
    setAcademicYear,
    campus,
    setCampus,
    setCommandPaletteOpen,
    setActiveView,
    addToast,
    logout,
    aiModalOpen,
    setAiModalOpen,
  } = useAuth();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  const user = currentUser || {
    name: 'Campus User',
    email: 'user@erp.internal',
    roleTitle: 'Faculty Member',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200/80 bg-white/95 px-3 sm:px-5 md:px-6 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      {/* Left side: Mobile Toggle, Brand & Global Search */}
      <div className="flex items-center gap-2 sm:gap-3 md:gap-4 shrink-0">
        <button
          onClick={onMenuClick}
          className="min-h-[40px] min-w-[40px] sm:min-h-[44px] sm:min-w-[44px] flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden shrink-0"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Brand glyph on mobile (< md screens) */}
        <div
          onClick={() => setActiveView('dashboard')}
          className="flex md:hidden items-center gap-2 cursor-pointer shrink-0"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-900 to-indigo-900 dark:from-blue-600 dark:to-indigo-600 text-white shadow-xs">
            <GraduationCap className="w-4 h-4 text-amber-300" />
          </div>
          <span className="font-extrabold text-sm tracking-tight text-slate-900 dark:text-white">
            EduERP
          </span>
        </div>

        {/* Global Search Button - Full on tablet/desktop */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden sm:flex group h-9 w-44 md:w-56 lg:w-72 items-center justify-between rounded-xl border border-slate-200/90 bg-slate-50/80 px-3 text-xs text-slate-500 hover:border-blue-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400 dark:hover:border-slate-700 transition-all shadow-2xs cursor-pointer"
          aria-label="Search records"
        >
          <div className="flex items-center gap-2.5 truncate">
            <Search className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 transition-colors" />
            <span className="truncate">Search students, courses...</span>
          </div>
          <kbd className="hidden md:inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-mono font-medium text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 shadow-2xs">
            <span>⌘</span>K
          </kbd>
        </button>

        {/* Academic Year Selector (Desktop) */}
        <div className="hidden xl:flex items-center gap-2 pl-2">
          {/* Academic Year Selector */}
          <div className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100/80 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/70 text-xs font-medium text-slate-700 dark:text-slate-300">
            <Calendar className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <select
              value={academicYear}
              onChange={(e) => {
                setAcademicYear(e.target.value);
                addToast('Academic Cycle', `Active year updated to ${e.target.value}`, 'info');
              }}
              className="bg-transparent text-xs font-semibold focus:outline-hidden cursor-pointer"
            >
              <option value="2025-2026">2025-2026 (Active)</option>
              <option value="2024-2025">2024-2025 (Archived)</option>
              <option value="2026-2027">2026-2027 (Planning)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Right side: Mobile Search Icon, Role Demo Switcher, AI, Theme, Notifications, Avatar */}
      <div className="flex items-center gap-1.5 sm:gap-2 md:gap-2.5 shrink-0 ml-auto">
        {/* Mobile Search Icon Trigger */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex sm:hidden h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          aria-label="Search records"
          title="Search (⌘K)"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* ERP AI Trigger - optical precision & responsive alignment */}
        <button
          onClick={() => setAiModalOpen(true)}
          className="h-9 inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 md:px-3.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 shadow-xs transition-all cursor-pointer shrink-0 active:scale-95 border border-indigo-400/30 whitespace-nowrap"
          title="Open ERP AI"
          aria-label="Open ERP AI"
        >
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="hidden sm:inline font-semibold">ERP AI</span>
        </button>

        {/* Animated Theme Toggle */}
        <ThemeToggle />

        {/* Notifications */}
        <div className="relative shrink-0 flex items-center">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative h-9 w-9 flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white dark:ring-slate-900" />
          </button>
          <NotificationsFlyout
            isOpen={showNotifications}
            onClose={() => setShowNotifications(false)}
          />
        </div>

        <div className="h-6 w-px bg-slate-200 dark:bg-slate-800 mx-0.5 hidden sm:block shrink-0" />

        {/* User Profile Dropdown */}
        <div className="relative shrink-0">
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="h-9 flex items-center gap-2 px-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
          >
            <div className="relative shrink-0">
              <img
                src={user.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={user.name}
                referrerPolicy="no-referrer"
                className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
            </div>
            <div className="hidden lg:block">
              <p className="text-xs font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[130px]">
                {user.name}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[130px]">
                {user.roleTitle}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden lg:block" />
          </button>

          {showProfileMenu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setShowProfileMenu(false)} />
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 py-1.5 text-xs animate-in fade-in zoom-in-95">
                <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800">
                  <p className="font-bold text-slate-900 dark:text-white truncate">
                    {user.name}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-[11px] truncate">
                    {user.email}
                  </p>
                  <div className="mt-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-semibold text-[10px] uppercase">
                    <Shield className="w-3 h-3" />
                    <span>{user.roleTitle}</span>
                  </div>
                </div>

                <div className="py-1">
                  {canAccessView(currentRole, 'settings') && (
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        setActiveView('settings');
                      }}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                    >
                      <Settings className="w-4 h-4 text-slate-400" />
                      <span>System Settings</span>
                    </button>
                  )}

                  {canAccessView(currentRole, 'audit_logs') && (
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        setActiveView('audit_logs');
                      }}
                      className="w-full px-3.5 py-2 flex items-center gap-2.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                    >
                      <Shield className="w-4 h-4 text-slate-400" />
                      <span>Security & Audit Trail</span>
                    </button>
                  )}
                </div>

                <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    className="w-full px-3.5 py-2 flex items-center gap-2.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors text-left font-medium"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign out to Login Portal</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>

    {/* Help Modal */}
    {showHelpModal && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 max-w-lg w-full shadow-2xl text-left">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
            ERP Knowledge & Client Demonstration Guide
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
            This commercial ERP prototype implements strict role-based views and modular workflows designed for modern schools, colleges, and K-12 enterprise networks.
          </p>
          <div className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 mb-6 bg-slate-50 dark:bg-slate-800/50 p-3.5 rounded-lg border border-slate-200 dark:border-slate-700">
            <div>
              <span className="font-bold text-slate-900 dark:text-white">Role Switcher:</span> Use the dropdown in the top header to see how navigation and dashboards adapt between Teacher, Student, Parent, Finance, Principal, Transport, and Admin.
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">OmniSearch (Ctrl+K):</span> Search across all student records (e.g. "Rahul"), parents, fee invoices, books, or vehicles.
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">Student 360:</span> Click any student in the Students table to open their comprehensive 360-degree academic and financial dossier.
            </div>
            <div>
              <span className="font-bold text-slate-900 dark:text-white">API Readiness:</span> All components interface cleanly with typed service layers, ready to integrate with Next.js Server Actions and Prisma MySQL endpoints.
            </div>
          </div>
          <div className="flex justify-end">
            <button
              onClick={() => setShowHelpModal(false)}
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              Close Guide
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ERP AI Modal */}
    <AiAssistantModal
      isOpen={aiModalOpen}
      onClose={() => setAiModalOpen(false)}
    />
  </>
);
};
