import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminDashboard } from './AdminDashboard';
import { PrincipalDashboard } from './PrincipalDashboard';
import { TeacherDashboard } from './TeacherDashboard';
import { StudentDashboard } from './StudentDashboard';
import { ParentDashboard } from './ParentDashboard';
import { FinanceDashboard } from './FinanceDashboard';
import { LibrarianDashboard } from './LibrarianDashboard';
import { TransportDashboard } from './TransportDashboard';
import { StaffDashboard } from './StaffDashboard';

import { OrgAdminDashboard } from './OrgAdminDashboard';

export const DashboardRouter: React.FC = () => {
  const { currentRole } = useAuth();

  switch (currentRole) {
    case 'super_admin':
      return <OrgAdminDashboard />;
    case 'admin':
      return <AdminDashboard />;
    case 'principal':
      return <PrincipalDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'student':
      return <StudentDashboard />;
    case 'parent':
      return <ParentDashboard />;
    case 'finance':
      return <FinanceDashboard />;
    case 'librarian':
      return <LibrarianDashboard />;
    case 'transport':
      return <TransportDashboard />;
    case 'staff':
      return <StaffDashboard />;
    default:
      return <AdminDashboard />;
  }
};
