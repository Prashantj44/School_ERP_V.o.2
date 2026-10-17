import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { CommandPalette } from './CommandPalette';
import { ToastContainer } from '../common/Toast';
import { MobileBottomNav } from './MobileBottomNav';
import { PWAInstallPrompt } from '../common/PWAInstallPrompt';
import { canAccessView } from '../../types/rbac';
import { AccessDenied } from '../common/AccessDenied';

// Dashboards
import { DashboardRouter } from '../dashboards/DashboardRouter';

// Modules
import { StudentsModule } from '../modules/StudentsModule';
import { AdmissionsModule } from '../modules/AdmissionsModule';
import { AcademicsModule } from '../modules/AcademicsModule';
import { AttendanceModule } from '../modules/AttendanceModule';
import { TimetableModule } from '../modules/TimetableModule';
import { AssignmentsModule } from '../modules/AssignmentsModule';
import { ExamsModule } from '../modules/ExamsModule';
import { FeesModule } from '../modules/FeesModule';
import { TransportModule } from '../modules/TransportModule';
import { LibraryModule } from '../modules/LibraryModule';
import { InventoryModule } from '../modules/InventoryModule';
import { CommunicationModule } from '../modules/CommunicationModule';
import { ReportsModule } from '../modules/ReportsModule';
import { SettingsModule } from '../modules/SettingsModule';
import { AuditLogsModule } from '../modules/AuditLogsModule';
import { AuthDemo } from '../modules/AuthDemo';
import { HRModule } from '../modules/HRModule';
import { PayrollModule } from '../modules/PayrollModule';

export const AppShell: React.FC = () => {
  const { activeView, currentRole } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderActiveView = () => {
    // ENFORCE STRICT ROUTE & PAGE PROTECTION
    // If current role is not authorized to view the requested activeView, immediately render AccessDenied
    if (activeView !== 'dashboard' && !canAccessView(currentRole, activeView)) {
      return <AccessDenied attemptedView={activeView} />;
    }

    switch (activeView) {
      case 'dashboard':
        return <DashboardRouter />;
      case 'students':
        return <StudentsModule />;
      case 'admissions':
        return <AdmissionsModule />;
      case 'academics':
        return <AcademicsModule />;
      case 'attendance':
        return <AttendanceModule />;
      case 'timetable':
        return <TimetableModule />;
      case 'assignments':
        return <AssignmentsModule />;
      case 'exams':
        return <ExamsModule />;
      case 'fees':
        return <FeesModule />;
      case 'transport':
        return <TransportModule />;
      case 'library':
        return <LibraryModule />;
      case 'inventory':
        return <InventoryModule />;
      case 'communication':
        return <CommunicationModule />;
      case 'reports':
        return <ReportsModule />;
      case 'settings':
        return <SettingsModule />;
      case 'audit_logs':
        return <AuditLogsModule />;
      case 'hr':
        return <HRModule />;
      case 'payroll':
        return <PayrollModule />;
      case 'auth_demo':
        return <AuthDemo />;
      default:
        return <DashboardRouter />;
    }
  };

  return (
    <div className="h-screen max-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col overflow-hidden antialiased selection:bg-blue-600 selection:text-white">
      {/* TopBar */}
      <TopBar onMenuClick={() => setMobileMenuOpen(true)} />

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Sidebar */}
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onMobileClose={() => setMobileMenuOpen(false)}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden min-h-0 px-3.5 sm:px-6 lg:px-8 pt-3.5 sm:pt-6 lg:pt-8 pb-28 md:pb-10">
          <div className="max-w-7xl mx-auto space-y-6">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Role-Adaptive Mobile Bottom Navigation Bar (< md screens) */}
      <MobileBottomNav />

      {/* PWA Install & Offline Status Prompt */}
      <PWAInstallPrompt />

      {/* Global Command Palette (Ctrl+K) */}
      <CommandPalette />

      {/* Toast Notification Stack */}
      <ToastContainer />
    </div>
  );
};
