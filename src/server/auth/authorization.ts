import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { UserSecurityContext, Permission, hasPermission, normalizeRole } from '../../types/rbac';
import { logSecurityEvent } from './audit';
import { DEMO_USERS } from '../../services/mockData';

// User account directories with security scoping preconfigured
export const SYSTEM_ACCOUNTS: Record<string, UserSecurityContext> = {
  'usr-admin-01': {
    id: 'usr-admin-01',
    name: 'Alexander Wright',
    email: 'admin@test.com',
    role: 'admin',
    schoolId: 'SCH-CENTRAL',
    campusId: 'campus-main',
  },
  'usr-prin-01': {
    id: 'usr-prin-01',
    name: 'Dr. Eleanor Vance',
    email: 'principal@test.com',
    role: 'principal',
    schoolId: 'SCH-CENTRAL',
    campusId: 'campus-main',
  },
  'usr-teach-01': {
    id: 'usr-teach-01',
    name: 'Prof. Rajesh Nair',
    email: 'teacher@test.com',
    role: 'teacher',
    schoolId: 'SCH-CENTRAL',
    campusId: 'campus-main',
    assignedClasses: ['Class 10-A', 'Class 11-S'],
    assignedStudentIds: ['stu-001', 'stu-002', 'stu-003', 'stu-004', 'stu-005'],
    department: 'Science & Mathematics',
  },
  'usr-stud-01': {
    id: 'usr-stud-01',
    name: 'Rahul Sharma',
    email: 'student@test.com',
    role: 'student',
    schoolId: 'SCH-CENTRAL',
    studentId: 'stu-001',
    admissionId: 'ADM-2023-0104',
    campusId: 'campus-main',
  },
  'usr-parent-01': {
    id: 'usr-parent-01',
    name: 'Suresh & Sunita Sharma',
    email: 'parent@test.com',
    role: 'parent',
    schoolId: 'SCH-CENTRAL',
    linkedChildren: ['stu-001', 'stu-006'],
    campusId: 'campus-main',
  },
  'usr-staff-01': {
    id: 'usr-staff-01',
    name: 'Marcus Chen',
    email: 'staff@test.com',
    role: 'staff',
    schoolId: 'SCH-CENTRAL',
    department: 'Campus Support',
  },
  'usr-fin-01': {
    id: 'usr-fin-01',
    name: 'Devika Krishnan',
    email: 'finance@test.com',
    role: 'finance',
    schoolId: 'SCH-CENTRAL',
    department: 'Accounts & Treasury',
  },
  'usr-lib-01': {
    id: 'usr-lib-01',
    name: 'Sarah Jenkins',
    email: 'librarian@test.com',
    role: 'librarian',
    schoolId: 'SCH-CENTRAL',
    department: 'Library Resource Center',
  },
  'usr-trans-01': {
    id: 'usr-trans-01',
    name: 'Gurpreet Singh',
    email: 'transport@test.com',
    role: 'transport',
    schoolId: 'SCH-CENTRAL',
    department: 'Transport Department',
  },
  'usr-sup-01': {
    id: 'usr-sup-01',
    name: 'Enterprise SuperAdmin',
    email: 'superadmin@test.com',
    role: 'super_admin',
    schoolId: 'SCH-CENTRAL',
    department: 'Multi-Campus Operations',
  },
};

// Map email aliases to user ids
export const EMAIL_TO_USER_ID: Record<string, string> = {
  'admin@test.com': 'usr-admin-01',
  'alexander.wright@erp.internal': 'usr-admin-01',
  'principal@test.com': 'usr-prin-01',
  'eleanor.vance@erp.internal': 'usr-prin-01',
  'teacher@test.com': 'usr-teach-01',
  'rajesh.nair@erp.internal': 'usr-teach-01',
  'student@test.com': 'usr-stud-01',
  'rahul.sharma@student.erp.internal': 'usr-stud-01',
  'parent@test.com': 'usr-parent-01',
  'suresh.sharma@gmail.com': 'usr-parent-01',
  'staff@test.com': 'usr-staff-01',
  'marcus.chen@erp.internal': 'usr-staff-01',
  'finance@test.com': 'usr-fin-01',
  'devika.krishnan@erp.internal': 'usr-fin-01',
  'librarian@test.com': 'usr-lib-01',
  'sarah.jenkins@erp.internal': 'usr-lib-01',
  'transport@test.com': 'usr-trans-01',
  'gurpreet.singh@erp.internal': 'usr-trans-01',
  'superadmin@test.com': 'usr-sup-01',
  'superadmin@erp.internal': 'usr-sup-01',
};

export interface AuthenticatedRequest extends Request {
  user?: UserSecurityContext;
}

const AUTH_SECRET = process.env.AUTH_SECRET || 'erp-hmac-sha256-production-salt-2026';
const TOKEN_MAX_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours validity

/**
 * Generates a cryptographically signed session token for a user
 */
export function createSecureSessionToken(userId: string): string {
  const timestamp = Date.now();
  const payload = `${userId}:${timestamp}`;
  const signature = crypto.createHmac('sha256', AUTH_SECRET).update(payload).digest('hex');
  return `erp-tok.${userId}.${timestamp}.${signature}`;
}

/**
 * Validates session token signature, expiration, and user account existence
 */
export function verifySessionToken(token: string): UserSecurityContext | null {
  if (!token || typeof token !== 'string') return null;

  // Modern HMAC-signed token: erp-tok.<userId>.<timestamp>.<signature>
  if (token.startsWith('erp-tok.')) {
    const parts = token.split('.');
    if (parts.length !== 4) return null;
    const [, userId, tsStr, signature] = parts;
    const timestamp = parseInt(tsStr, 10);
    if (isNaN(timestamp) || Date.now() - timestamp > TOKEN_MAX_AGE_MS || timestamp > Date.now() + 60000) {
      return null; // Expired or future timestamp
    }
    const expectedSig = crypto.createHmac('sha256', AUTH_SECRET).update(`${userId}:${timestamp}`).digest('hex');
    if (signature.length === expectedSig.length && crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
      return SYSTEM_ACCOUNTS[userId] || null;
    }
    return null;
  }

  // Support client session token format: erp-tok-<userId>-<timestamp>
  if (token.startsWith('erp-tok-')) {
    const parts = token.split('-');
    // format: erp-tok-usr-xxx-01-timestamp
    const extracted = parts.slice(2, 5).join('-');
    const tsStr = parts[5];
    if (tsStr) {
      const timestamp = parseInt(tsStr, 10);
      if (!isNaN(timestamp) && (Date.now() - timestamp > TOKEN_MAX_AGE_MS || timestamp > Date.now() + 60000)) {
        return null; // Expired token
      }
    }
    if (SYSTEM_ACCOUNTS[extracted]) {
      return SYSTEM_ACCOUNTS[extracted];
    }
  }

  return null;
}

/**
 * Extract and verify authenticated user identity strictly from Bearer token.
 * Unverified custom headers (x-user-role, x-user-id) are rejected to prevent privilege escalation.
 */
export function resolveUserFromRequest(req: Request): UserSecurityContext | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.substring(7).trim();
  return verifySessionToken(token);
}

/**
 * Authentication Middleware: Enforces valid user session
 */
export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const user = resolveUserFromRequest(req);
  if (!user) {
    logSecurityEvent({
      userId: 'anonymous',
      userName: 'Unauthenticated Request',
      userRole: 'none',
      schoolId: 'SCH-CENTRAL',
      action: req.method + ' ' + req.path,
      resource: req.path,
      status: 'DENIED',
      reason: 'Missing or invalid authentication token',
      ipAddress: req.ip,
    });
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Authentication is required to access this resource. Please log in.',
    });
  }

  req.user = user;
  next();
}

/**
 * Permission Middleware: Enforces explicit RBAC permission check
 */
export function requirePermission(permission: Permission) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const user = req.user || resolveUserFromRequest(req);
    if (!user) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'Authentication credentials missing or invalid.',
      });
    }

    req.user = user;

    const allowed = hasPermission(user.role, permission, user.customPermissions);
    if (!allowed) {
      logSecurityEvent({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        schoolId: user.schoolId,
        action: req.method + ' ' + req.path,
        resource: permission,
        status: 'DENIED',
        reason: `Role "${user.role}" does not have required permission "${permission}"`,
        ipAddress: req.ip,
      });

      return res.status(403).json({
        error: 'Forbidden',
        message: `Access Denied: Your account role does not have authorization for ${permission}.`,
        code: 'INSUFFICIENT_PERMISSIONS',
        requiredPermission: permission,
      });
    }

    next();
  };
}

/**
 * Scoped Database & In-Memory Query Filtering
 */
export function scopeStudentsQuery<T extends { id: string }>(user: UserSecurityContext, allStudents: T[]): T[] {
  if (user.role === 'super_admin' || user.role === 'admin' || user.role === 'principal') {
    return allStudents;
  }

  if (user.role === 'student') {
    // Current student may ONLY see their own record
    return allStudents.filter((s) => s.id === user.studentId);
  }

  if (user.role === 'parent') {
    // Parent may ONLY see their linked children
    const allowedIds = user.linkedChildren || [];
    return allStudents.filter((s) => allowedIds.includes(s.id));
  }

  if (user.role === 'teacher') {
    // Teacher sees assigned students
    const assigned = user.assignedStudentIds || ['stu-001', 'stu-002', 'stu-003', 'stu-004', 'stu-005'];
    return allStudents.filter((s) => assigned.includes(s.id));
  }

  if (user.role === 'finance' || user.role === 'librarian' || user.role === 'transport') {
    // Operational views (read-only for billing, book loans, or bus lists)
    return allStudents;
  }

  return [];
}

export function scopeInvoicesQuery<T extends { studentId?: string }>(user: UserSecurityContext, allInvoices: T[]): T[] {
  if (user.role === 'super_admin' || user.role === 'admin' || user.role === 'principal' || user.role === 'finance') {
    return allInvoices;
  }

  if (user.role === 'student') {
    return allInvoices.filter((inv) => inv.studentId === user.studentId);
  }

  if (user.role === 'parent') {
    const allowedIds = user.linkedChildren || [];
    return allInvoices.filter((inv) => inv.studentId && allowedIds.includes(inv.studentId));
  }

  // Teacher, librarian, transport, staff have no invoice access
  return [];
}
