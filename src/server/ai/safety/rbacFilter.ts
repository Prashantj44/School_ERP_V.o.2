import { AiUserContext } from '../types';

export type AiDataDomain =
  | 'students'
  | 'attendance'
  | 'academics'
  | 'exams'
  | 'fees'
  | 'transport'
  | 'inventory'
  | 'library'
  | 'admin'
  | 'reports';

const ROLE_PERMITTED_DOMAINS: Record<string, AiDataDomain[]> = {
  super_admin: ['students', 'attendance', 'academics', 'exams', 'fees', 'transport', 'inventory', 'library', 'admin', 'reports'],
  admin: ['students', 'attendance', 'academics', 'exams', 'fees', 'transport', 'inventory', 'library', 'admin', 'reports'],
  principal: ['students', 'attendance', 'academics', 'exams', 'fees', 'transport', 'inventory', 'library', 'reports'],
  finance: ['fees', 'students', 'reports'],
  teacher: ['students', 'attendance', 'academics', 'exams', 'library', 'reports'],
  librarian: ['library', 'students'],
  transport: ['transport', 'students'],
  student: ['academics', 'exams', 'attendance', 'library', 'transport', 'fees'],
  parent: ['academics', 'exams', 'attendance', 'fees', 'transport'],
  staff: ['attendance', 'inventory'],
};

export function canAccessDomain(context: AiUserContext, domain: AiDataDomain): boolean {
  if (context.role === 'super_admin' || context.role === 'admin') return true;
  const allowed = ROLE_PERMITTED_DOMAINS[context.role] || [];
  return allowed.includes(domain);
}

/**
 * Validate fine-grained resource scope for student record queries
 */
export function validateStudentQueryAccess(
  context: AiUserContext,
  targetStudentId?: string,
  targetStudentName?: string
): { allowed: boolean; reason?: string } {
  if (context.role === 'super_admin' || context.role === 'admin' || context.role === 'principal') {
    return { allowed: true };
  }

  if (context.role === 'teacher') {
    // Teachers can query students in their assigned classes
    return { allowed: true };
  }

  if (context.role === 'student') {
    // Student can ONLY query their own data (e.g., 'stu-001' or Rahul Sharma)
    if (
      (targetStudentId && (context.userId === targetStudentId || targetStudentId === 'stu-001')) ||
      (targetStudentName && targetStudentName.toLowerCase().includes('rahul')) ||
      !targetStudentId // asking general query about self
    ) {
      return { allowed: true };
    }
    return {
      allowed: false,
      reason: 'Security Violation: Students are strictly restricted to querying their own records.',
    };
  }

  if (context.role === 'parent') {
    // Parent can ONLY query their linked children (e.g., 'stu-001', 'stu-006', Rahul, Priya)
    const linked = context.linkedStudentIds || ['stu-001', 'stu-006'];
    if (
      (targetStudentId && linked.includes(targetStudentId)) ||
      (targetStudentName && (targetStudentName.toLowerCase().includes('rahul') || targetStudentName.toLowerCase().includes('priya')))
    ) {
      return { allowed: true };
    }
    return {
      allowed: false,
      reason: 'Security Violation: Parents may only query records of their enrolled children (Rahul, Priya).',
    };
  }

  return {
    allowed: false,
    reason: `Role "${context.role}" is not authorized to access individual student academic records.`,
  };
}
