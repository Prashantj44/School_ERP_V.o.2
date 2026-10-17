/**
 * Enterprise Role-Based Access Control (RBAC) & Fine-Grained Authorization
 * Standard: ISO 27001 / NIST RBAC Level 2 (Fine-Grained Role & Resource Scoping)
 */

export type AppRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'PRINCIPAL'
  | 'TEACHER'
  | 'STUDENT'
  | 'PARENT'
  | 'STAFF'
  | 'FINANCE'
  | 'LIBRARIAN'
  | 'TRANSPORT_MANAGER';

// Normalized lowercase aliases for UI and backward compatibility
export type NormalizedRole =
  | 'super_admin'
  | 'admin'
  | 'principal'
  | 'teacher'
  | 'student'
  | 'parent'
  | 'staff'
  | 'finance'
  | 'librarian'
  | 'transport';

export function normalizeRole(role: string): NormalizedRole {
  const r = role.toLowerCase().trim();
  if (r === 'transport_manager' || r === 'transport') return 'transport';
  if (r === 'superadmin' || r === 'super_admin') return 'super_admin';
  return r as NormalizedRole;
}

export function toAppRole(role: string): AppRole {
  const r = normalizeRole(role);
  switch (r) {
    case 'super_admin':
      return 'SUPER_ADMIN';
    case 'admin':
      return 'ADMIN';
    case 'principal':
      return 'PRINCIPAL';
    case 'teacher':
      return 'TEACHER';
    case 'student':
      return 'STUDENT';
    case 'parent':
      return 'PARENT';
    case 'staff':
      return 'STAFF';
    case 'finance':
      return 'FINANCE';
    case 'librarian':
      return 'LIBRARIAN';
    case 'transport':
      return 'TRANSPORT_MANAGER';
    default:
      return 'STUDENT';
  }
}

/**
 * Atomic Permission Slugs across all ERP domains
 */
export type Permission =
  // Dashboard
  | 'dashboard.view'

  // Students
  | 'students.view'
  | 'students.create'
  | 'students.update'
  | 'students.delete'

  // Parents
  | 'parents.view'
  | 'parents.create'
  | 'parents.update'

  // Teachers
  | 'teachers.view'
  | 'teachers.create'
  | 'teachers.update'

  // Staff
  | 'staff.view'
  | 'staff.create'
  | 'staff.update'

  // Classes & Sections
  | 'classes.view'
  | 'classes.create'
  | 'classes.update'
  | 'sections.view'
  | 'sections.create'
  | 'sections.update'

  // Subjects & Timetable
  | 'subjects.view'
  | 'subjects.create'
  | 'subjects.update'
  | 'timetable.view'
  | 'timetable.create'
  | 'timetable.update'
  | 'timetable.publish'

  // Attendance
  | 'attendance.view'
  | 'attendance.mark'
  | 'attendance.update'

  // Assignments
  | 'assignments.view'
  | 'assignments.create'
  | 'assignments.update'
  | 'assignments.delete'
  | 'assignments.submit'

  // Exams & Marks
  | 'exams.view'
  | 'exams.create'
  | 'exams.update'
  | 'exams.publish'
  | 'results.view'
  | 'results.enter'
  | 'results.update'
  | 'results.approve'
  | 'results.publish'

  // Fees & Finance
  | 'fees.view'
  | 'fees.create'
  | 'fees.update'
  | 'fees.collect'
  | 'fees.refund'
  | 'finance.view'
  | 'finance.reports'

  // Operations & Logistics
  | 'library.view'
  | 'library.manage'
  | 'transport.view'
  | 'transport.manage'
  | 'inventory.view'
  | 'inventory.manage'

  // Admissions Pipeline
  | 'admissions.view'
  | 'admissions.manage'

  // Communication & Governance
  | 'reports.view'
  | 'reports.export'
  | 'announcements.view'
  | 'announcements.create'
  | 'announcements.manage'
  | 'messages.view'
  | 'messages.send'
  | 'documents.view'
  | 'documents.upload'
  | 'documents.delete'

  // System Administration & Security
  | 'settings.view'
  | 'settings.manage'
  | 'users.view'
  | 'users.create'
  | 'users.update'
  | 'users.delete'
  | 'roles.view'
  | 'roles.manage'
  | 'audit.view';

/**
 * User Identity and Scoping Information
 */
export interface UserSecurityContext {
  id: string;
  email: string;
  name: string;
  role: NormalizedRole;
  schoolId: string; // Tenant isolation (e.g. 'SCH-CENTRAL')
  campusId?: string;
  academicYear?: string;
  // Resource Scopes
  studentId?: string; // For student: their student record id (e.g. 'stu-001')
  admissionId?: string; // e.g. 'ADM-2023-0104'
  linkedChildren?: string[]; // For parent: array of student IDs (e.g. ['stu-001', 'stu-006'])
  assignedClasses?: string[]; // For teacher: e.g. ['Class 10-A', 'Class 11-S']
  assignedStudentIds?: string[]; // For teacher: student IDs in assigned classes
  department?: string; // For staff / faculty
  customPermissions?: Permission[];
}

/**
 * Central Role-Permission Matrix
 * Explicitly defines what each role can perform. No implicit inheritance.
 */
export const ROLE_PERMISSIONS: Record<NormalizedRole, Permission[]> = {
  super_admin: [
    'dashboard.view',
    'students.view', 'students.create', 'students.update', 'students.delete',
    'parents.view', 'parents.create', 'parents.update',
    'teachers.view', 'teachers.create', 'teachers.update',
    'staff.view', 'staff.create', 'staff.update',
    'classes.view', 'classes.create', 'classes.update',
    'sections.view', 'sections.create', 'sections.update',
    'subjects.view', 'subjects.create', 'subjects.update',
    'timetable.view', 'timetable.create', 'timetable.update', 'timetable.publish',
    'attendance.view', 'attendance.mark', 'attendance.update',
    'assignments.view', 'assignments.create', 'assignments.update', 'assignments.delete', 'assignments.submit',
    'exams.view', 'exams.create', 'exams.update', 'exams.publish',
    'results.view', 'results.enter', 'results.update', 'results.approve', 'results.publish',
    'fees.view', 'fees.create', 'fees.update', 'fees.collect', 'fees.refund',
    'finance.view', 'finance.reports',
    'library.view', 'library.manage',
    'transport.view', 'transport.manage',
    'inventory.view', 'inventory.manage',
    'admissions.view', 'admissions.manage',
    'reports.view', 'reports.export',
    'announcements.view', 'announcements.create', 'announcements.manage',
    'messages.view', 'messages.send',
    'documents.view', 'documents.upload', 'documents.delete',
    'settings.view', 'settings.manage',
    'users.view', 'users.create', 'users.update', 'users.delete',
    'roles.view', 'roles.manage',
    'audit.view',
  ],

  admin: [
    'dashboard.view',
    'students.view', 'students.create', 'students.update', 'students.delete',
    'parents.view', 'parents.create', 'parents.update',
    'teachers.view', 'teachers.create', 'teachers.update',
    'staff.view', 'staff.create', 'staff.update',
    'classes.view', 'classes.create', 'classes.update',
    'sections.view', 'sections.create', 'sections.update',
    'subjects.view', 'subjects.create', 'subjects.update',
    'timetable.view', 'timetable.create', 'timetable.update', 'timetable.publish',
    'attendance.view', 'attendance.mark', 'attendance.update',
    'assignments.view', 'assignments.create', 'assignments.update', 'assignments.delete',
    'exams.view', 'exams.create', 'exams.update', 'exams.publish',
    'results.view', 'results.enter', 'results.update', 'results.approve', 'results.publish',
    'fees.view', 'fees.create', 'fees.update', 'fees.collect', 'fees.refund',
    'finance.view', 'finance.reports',
    'library.view', 'library.manage',
    'transport.view', 'transport.manage',
    'inventory.view', 'inventory.manage',
    'admissions.view', 'admissions.manage',
    'reports.view', 'reports.export',
    'announcements.view', 'announcements.create', 'announcements.manage',
    'messages.view', 'messages.send',
    'documents.view', 'documents.upload', 'documents.delete',
    'settings.view', 'settings.manage',
    'users.view', 'users.create', 'users.update', 'users.delete',
    'roles.view', 'roles.manage',
    'audit.view',
  ],

  principal: [
    // Executive management, high-level institutional visibility, approvals & reports
    'dashboard.view',
    'students.view',
    'parents.view',
    'teachers.view',
    'staff.view',
    'classes.view',
    'sections.view',
    'subjects.view',
    'timetable.view',
    'attendance.view',
    'assignments.view',
    'exams.view', 'exams.publish',
    'results.view', 'results.approve', 'results.publish',
    'fees.view',
    'finance.view', 'finance.reports',
    'library.view',
    'transport.view',
    'inventory.view',
    'admissions.view',
    'reports.view', 'reports.export',
    'announcements.view', 'announcements.create', 'announcements.manage',
    'messages.view', 'messages.send',
    'documents.view', 'documents.upload',
    // Principal has NO user/role management, NO database-level system config, NO audit logs
  ],

  teacher: [
    // Academic & Assigned Student/Class Functions Only
    'dashboard.view',
    'students.view', // Scoped to assigned students/classes
    'classes.view',
    'sections.view',
    'subjects.view',
    'timetable.view',
    'attendance.view', 'attendance.mark', 'attendance.update', // Scoped to assigned classes
    'assignments.view', 'assignments.create', 'assignments.update', 'assignments.delete',
    'exams.view',
    'results.view', 'results.enter', 'results.update', // Scoped to assigned subjects/classes
    'library.view', // Catalog and own borrowed books
    'reports.view', // Academic reports for assigned classes
    'announcements.view',
    'messages.view', 'messages.send',
    'documents.view', 'documents.upload',
    // Teacher has NO access to finance, fee management, admissions pipeline, system settings, or all-student rosters
  ],

  student: [
    // STRICTLY OWN DATA ONLY
    'dashboard.view',
    'students.view', // SCOPE: own profile only
    'timetable.view', // SCOPE: own class timetable
    'attendance.view', // SCOPE: own attendance records
    'assignments.view', 'assignments.submit', // SCOPE: own class assignments
    'exams.view', // SCOPE: own exams
    'results.view', // SCOPE: own marks and report card
    'fees.view', // SCOPE: own invoices and receipts
    'fees.collect', // Allowed to pay own invoice
    'library.view', // SCOPE: book catalog and own borrowed books
    'transport.view', // SCOPE: own allocated bus route and stop
    'announcements.view', // Announcements targeted to students / all
    'messages.view', 'messages.send',
    'documents.view', // Syllabus and own academic documents
    // Student CANNOT access any admin, finance, management, or other students' data
  ],

  parent: [
    // STRICTLY LINKED CHILDREN DATA ONLY
    'dashboard.view',
    'students.view', // SCOPE: linked children records only
    'attendance.view', // SCOPE: linked children attendance
    'timetable.view', // SCOPE: linked children timetable
    'assignments.view', // SCOPE: linked children assignments
    'exams.view', // SCOPE: linked children exams
    'results.view', // SCOPE: linked children report cards
    'fees.view', // SCOPE: linked children invoices and receipts
    'fees.collect', // Allowed to pay linked child invoice
    'transport.view', // SCOPE: linked children bus route and stop
    'announcements.view', // Announcements targeted to parents / all
    'messages.view', 'messages.send',
    'documents.view',
    // Parent CANNOT access other students, teachers, admin, audit, or school finance
  ],

  staff: [
    // Own Profile + Assigned Operational Tasks (Facility/Inventory)
    'dashboard.view',
    'attendance.view', // Own staff attendance / leaves
    'inventory.view', 'inventory.manage', // Assigned operational inventory
    'announcements.view',
    'messages.view', 'messages.send',
    'documents.view',
  ],

  finance: [
    // Financial Treasury, Invoices, Fees & Payment Processing
    'dashboard.view',
    'fees.view', 'fees.create', 'fees.update', 'fees.collect', 'fees.refund',
    'finance.view', 'finance.reports',
    'reports.view', 'reports.export',
    'students.view', // Finance ledger roster view (read-only student billing data)
    'announcements.view',
    'messages.view', 'messages.send',
    'documents.view',
    // Finance CANNOT edit academic grades, attendance, teachers, or system config
  ],

  librarian: [
    // Library Resources, Books, Circulation, Fines & Members
    'dashboard.view',
    'library.view', 'library.manage',
    'students.view', // Read-only member roster for book issuance
    'announcements.view',
    'messages.view', 'messages.send',
    'documents.view',
    // Librarian CANNOT access finance, admissions, exams, or admin settings
  ],

  transport: [
    // Fleet, Vehicles, Routes, Stops, Drivers & Passenger Manifests
    'dashboard.view',
    'transport.view', 'transport.manage',
    'students.view', // Transport passenger roster only
    'announcements.view',
    'messages.view', 'messages.send',
    'documents.view',
    // Transport CANNOT access finance, exams, admissions, or admin settings
  ],
};

/**
 * Views / Modules in the ERP and their required base permission
 */
export const VIEW_PERMISSIONS: Record<string, Permission> = {
  dashboard: 'dashboard.view',
  students: 'students.view',
  admissions: 'admissions.view',
  academics: 'classes.view',
  attendance: 'attendance.view',
  timetable: 'timetable.view',
  assignments: 'assignments.view',
  exams: 'exams.view',
  fees: 'fees.view',
  transport: 'transport.view',
  library: 'library.view',
  inventory: 'inventory.view',
  communication: 'announcements.view',
  reports: 'reports.view',
  settings: 'settings.view',
  audit_logs: 'audit.view',
  auth_demo: 'dashboard.view',
  hr: 'staff.view',
  payroll: 'finance.view',
};

/**
 * Check if a role possesses an explicit permission
 */
export function hasPermission(
  role: string,
  permission: string,
  userCustomPermissions?: (Permission | string)[]
): boolean {
  const normRole = normalizeRole(role);
  if (normRole === 'super_admin') return true;

  const normalizedPerm = permission.replace(':', '.') as Permission;

  const rolePerms = ROLE_PERMISSIONS[normRole] || [];
  if (rolePerms.includes(normalizedPerm) || (rolePerms as string[]).includes(permission)) return true;

  if (userCustomPermissions) {
    if (
      userCustomPermissions.includes(normalizedPerm) ||
      userCustomPermissions.includes(permission as Permission)
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Check if a role is authorized to access a given UI view
 */
export function canAccessView(role: string, viewId: string): boolean {
  const normRole = normalizeRole(role);
  if (normRole === 'super_admin') return true;

  // Strict view restrictions according to specification
  if (normRole === 'student') {
    const studentAllowedViews = [
      'dashboard',
      'timetable',
      'attendance',
      'assignments',
      'exams',
      'fees',
      'library',
      'transport',
      'communication',
      'documents',
      'auth_demo',
    ];
    return studentAllowedViews.includes(viewId);
  }

  if (normRole === 'parent') {
    const parentAllowedViews = [
      'dashboard',
      'attendance',
      'timetable',
      'assignments',
      'exams',
      'fees',
      'transport',
      'communication',
      'documents',
      'auth_demo',
    ];
    return parentAllowedViews.includes(viewId);
  }

  if (normRole === 'teacher') {
    const teacherAllowedViews = [
      'dashboard',
      'students',
      'academics',
      'attendance',
      'timetable',
      'assignments',
      'exams',
      'library',
      'reports',
      'communication',
      'documents',
      'auth_demo',
    ];
    return teacherAllowedViews.includes(viewId);
  }

  if (normRole === 'finance') {
    const financeAllowedViews = [
      'dashboard',
      'fees',
      'payroll',
      'reports',
      'communication',
      'auth_demo',
    ];
    return financeAllowedViews.includes(viewId);
  }

  if (normRole === 'librarian') {
    const librarianAllowedViews = [
      'dashboard',
      'library',
      'communication',
      'auth_demo',
    ];
    return librarianAllowedViews.includes(viewId);
  }

  if (normRole === 'transport') {
    const transportAllowedViews = [
      'dashboard',
      'transport',
      'communication',
      'auth_demo',
    ];
    return transportAllowedViews.includes(viewId);
  }

  if (normRole === 'staff') {
    const staffAllowedViews = [
      'dashboard',
      'attendance',
      'hr',
      'inventory',
      'communication',
      'auth_demo',
    ];
    return staffAllowedViews.includes(viewId);
  }

  if (normRole === 'principal') {
    const principalBlockedViews = ['settings', 'audit_logs'];
    return !principalBlockedViews.includes(viewId);
  }

  // Admin has access to all institutional views
  const requiredPerm = VIEW_PERMISSIONS[viewId];
  if (!requiredPerm) return true;
  return hasPermission(normRole, requiredPerm);
}

/**
 * Fine-Grained Resource Scoping Checker
 */
export function canAccessStudent(user: UserSecurityContext, studentId: string): boolean {
  if (user.role === 'super_admin' || user.role === 'admin' || user.role === 'principal') {
    return true;
  }

  if (user.role === 'student') {
    // Current student may ONLY access their own record
    return user.studentId === studentId || user.id === studentId;
  }

  if (user.role === 'parent') {
    // Parent may ONLY access linked children
    return Boolean(user.linkedChildren && user.linkedChildren.includes(studentId));
  }

  if (user.role === 'teacher') {
    // Teacher may ONLY access students in assigned classes
    if (user.assignedStudentIds && user.assignedStudentIds.length > 0) {
      return user.assignedStudentIds.includes(studentId);
    }
    // Default mock assigned student roster
    return ['stu-001', 'stu-002', 'stu-003', 'stu-004', 'stu-005'].includes(studentId);
  }

  if (user.role === 'finance' || user.role === 'librarian' || user.role === 'transport') {
    // Operational read for ledger/manifest/circulation
    return true;
  }

  return false;
}

export function canAccessFeeInvoice(user: UserSecurityContext, invoiceStudentId: string): boolean {
  if (user.role === 'super_admin' || user.role === 'admin' || user.role === 'principal' || user.role === 'finance') {
    return true;
  }

  if (user.role === 'student') {
    return user.studentId === invoiceStudentId;
  }

  if (user.role === 'parent') {
    return Boolean(user.linkedChildren && user.linkedChildren.includes(invoiceStudentId));
  }

  // Teacher, librarian, transport, staff CANNOT access fee invoices
  return false;
}
