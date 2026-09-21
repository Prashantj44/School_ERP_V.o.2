import { useAuth } from '../context/AuthContext';
import {
  Permission,
  hasPermission,
  canAccessView,
  canAccessStudent,
  canAccessFeeInvoice,
  normalizeRole,
  NormalizedRole,
} from '../types/rbac';

export function usePermission() {
  const { currentRole, currentUser } = useAuth();
  const normalized = normalizeRole(currentRole);

  const checkPermission = (permission: Permission | string): boolean => {
    return hasPermission(normalized, permission);
  };

  const checkViewAccess = (viewId: string): boolean => {
    return canAccessView(normalized, viewId);
  };

  const checkStudentAccess = (studentId: string): boolean => {
    if (!currentUser) return false;
    return canAccessStudent(
      {
        id: currentUser.id,
        email: currentUser.email,
        name: currentUser.name,
        role: normalized,
        schoolId: 'SCH-CENTRAL',
        studentId: normalized === 'student' ? 'stu-001' : undefined,
        linkedChildren: normalized === 'parent' ? ['stu-001', 'stu-006'] : undefined,
        assignedClasses: normalized === 'teacher' ? ['Class 10-A', 'Class 11-S'] : undefined,
        assignedStudentIds: normalized === 'teacher' ? ['stu-001', 'stu-002', 'stu-003', 'stu-004', 'stu-005'] : undefined,
      },
      studentId
    );
  };

  const checkFeeAccess = (invoiceStudentId: string): boolean => {
    if (!currentUser) return false;
    return canAccessFeeInvoice(
      {
        id: currentUser.id,
        email: currentUser.email,
        name: currentUser.name,
        role: normalized,
        schoolId: 'SCH-CENTRAL',
        studentId: normalized === 'student' ? 'stu-001' : undefined,
        linkedChildren: normalized === 'parent' ? ['stu-001', 'stu-006'] : undefined,
      },
      invoiceStudentId
    );
  };

  const isRole = (...roles: NormalizedRole[]): boolean => {
    return roles.includes(normalized);
  };

  return {
    currentRole: normalized,
    currentUser,
    hasPermission: checkPermission,
    canAccessView: checkViewAccess,
    canAccessStudent: checkStudentAccess,
    canAccessFee: checkFeeAccess,
    isRole,
    isSuperAdmin: normalized === 'super_admin',
    isAdmin: normalized === 'admin' || normalized === 'super_admin',
    isPrincipal: normalized === 'principal',
    isTeacher: normalized === 'teacher',
    isStudent: normalized === 'student',
    isParent: normalized === 'parent',
    isFinance: normalized === 'finance',
    isLibrarian: normalized === 'librarian',
    isTransport: normalized === 'transport',
    isStaff: normalized === 'staff',
  };
}
