import { UserProfile, UserRole } from '../types';
import { DEMO_USERS } from './mockData';

export const authService = {
  getCurrentUser(role: UserRole = 'admin'): UserProfile {
    return DEMO_USERS[role] || DEMO_USERS.admin;
  },

  getAllDemoRoles(): { role: UserRole; title: string; name: string; description: string }[] {
    return [
      { role: 'admin', title: 'Admin', name: DEMO_USERS.admin.name, description: 'Institutional operations, KPIs, approvals & quick actions' },
      { role: 'principal', title: 'Principal / Management', name: DEMO_USERS.principal.name, description: 'Strategic oversight, class comparisons, high-level metrics & alerts' },
      { role: 'teacher', title: 'Teacher', name: DEMO_USERS.teacher.name, description: 'Daily class schedule, pending attendance, assignments & gradebook' },
      { role: 'student', title: 'Student', name: DEMO_USERS.student.name, description: 'Personal timetable, assignment deadlines, marks & fees due' },
      { role: 'parent', title: 'Parent', name: DEMO_USERS.parent.name, description: 'Multi-child switcher, homework tracking, fee payment & bus status' },
      { role: 'staff', title: 'Staff', name: DEMO_USERS.staff.name, description: 'Daily tasks, leave requests, facility requisitions & service tickets' },
      { role: 'finance', title: 'Finance / Accountant', name: DEMO_USERS.finance.name, description: 'Fee collections, aging receivables, receipts & transactions' },
      { role: 'librarian', title: 'Librarian', name: DEMO_USERS.librarian.name, description: 'Catalog management, issue/return desk, overdue books & fines' },
      { role: 'transport', title: 'Transport Manager', name: DEMO_USERS.transport.name, description: 'Fleet status, live route telemetry, bus delays & student manifests' },
      { role: 'super_admin', title: 'Super Admin', name: DEMO_USERS.super_admin.name, description: 'Multi-campus tenant governance, system logs & security controls' },
    ];
  },

  async login(email: string, _password?: string): Promise<UserProfile> {
    // API-ready: In production this will call Next.js /api/auth/login
    await new Promise((res) => setTimeout(res, 200));
    const found = Object.values(DEMO_USERS).find((u) => u.email.toLowerCase() === email.toLowerCase());
    return found || DEMO_USERS.admin;
  },

  async switchRole(role: UserRole): Promise<UserProfile> {
    return DEMO_USERS[role] || DEMO_USERS.admin;
  },
};
