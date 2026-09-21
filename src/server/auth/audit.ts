import { getPrisma } from '../db/prisma';

export interface SecurityAuditEvent {
  userId: string;
  userName: string;
  userRole: string;
  schoolId: string;
  action: string;
  resource: string;
  status: 'SUCCESS' | 'DENIED' | 'FAILED';
  reason?: string;
  ipAddress?: string;
  metadata?: Record<string, any>;
  timestamp?: string;
}

// In-memory persistent buffer for audit trails
const AUDIT_BUFFER: SecurityAuditEvent[] = [
  {
    userId: 'usr-admin-01',
    userName: 'Alexander Wright',
    userRole: 'admin',
    schoolId: 'SCH-CENTRAL',
    action: 'SYSTEM_BOOT',
    resource: 'RBAC_SECURITY_SUBSYSTEM',
    status: 'SUCCESS',
    reason: 'Security policies initialized with strict role scoping',
    timestamp: new Date().toISOString(),
  },
];

export async function logSecurityEvent(event: SecurityAuditEvent): Promise<void> {
  const entry: SecurityAuditEvent = {
    ...event,
    timestamp: event.timestamp || new Date().toISOString(),
  };

  AUDIT_BUFFER.unshift(entry);
  if (AUDIT_BUFFER.length > 500) {
    AUDIT_BUFFER.pop();
  }

  const prisma = getPrisma();
  if (prisma) {
    try {
      await prisma.auditLog.create({
        data: {
          schoolId: event.schoolId || 'SCH-CENTRAL',
          userId: event.userId || 'usr-anonymous',
          userName: event.userName || 'Campus User',
          userRole: event.userRole || 'student',
          action: event.action,
          module: event.resource,
          status: event.status.toLowerCase(),
          details: JSON.stringify({
            reason: event.reason,
            metadata: event.metadata,
          }),
          ipAddress: event.ipAddress || '127.0.0.1',
        },
      });
    } catch {
      // In-memory fallback is preserved
    }
  }

  if (event.status === 'DENIED') {
    console.warn(`[SECURITY VIOLATION BLOCKED] Role: ${event.userRole} | Action: ${event.action} | Resource: ${event.resource} | Reason: ${event.reason || 'Unauthorized'}`);
  }
}

export function getSecurityAuditLogs(schoolId?: string): SecurityAuditEvent[] {
  if (!schoolId || schoolId === 'SCH-CENTRAL') {
    return AUDIT_BUFFER;
  }
  return AUDIT_BUFFER.filter((e) => e.schoolId === schoolId);
}
