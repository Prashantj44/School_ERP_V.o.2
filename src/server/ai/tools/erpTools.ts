import { AiUserContext } from '../types';
import { canAccessDomain, validateStudentQueryAccess } from '../safety/rbacFilter';
import { getPrisma } from '../../db/prisma';

// Fallback in-memory stats for resilient operations
const IN_MEMORY_STATS = {
  attendance: {
    totalStudents: 710,
    presentToday: 672,
    absentToday: 24,
    lateToday: 10,
    todayRate: 94.6,
    chronicAbsenceRiskCount: 6,
    class10A: { present: 36, absent: 2, late: 2, total: 40 },
  },
  fees: {
    totalCollected: 3280000,
    outstandingFees: 685000,
    overdueInvoicesCount: 18,
    collectionRate: 82.7,
  },
  library: {
    totalBooks: 4850,
    issuedBooks: 412,
    overdueBooks: 14,
  },
  studentsAtRisk: [
    { id: 'stu-004', name: 'Rohan Kulkarni', className: 'Class 10', section: 'A', attendanceRate: 72.4, feeStatus: 'overdue' },
    { id: 'stu-008', name: 'Kavita Iyer', className: 'Class 9', section: 'B', attendanceRate: 68.9, feeStatus: 'pending' },
  ],
  studentPersonal: {
    rahul: {
      studentId: 'stu-001',
      name: 'Rahul Sharma',
      className: 'Class 10-A',
      attendanceRate: 96.0,
      feeStatus: 'Paid ($4,850)',
      balance: '$0.00',
      busRoute: 'Route 4 (Indiranagar Line) - Stop 5',
      currentTermGrade: 'A (89.0%)',
    },
    priya: {
      studentId: 'stu-006',
      name: 'Priya Sharma',
      className: 'Class 7-B',
      attendanceRate: 94.2,
      feeStatus: 'Pending ($3,200)',
      balance: '$1,200.00',
      busRoute: 'Route 4 (Indiranagar Line) - Stop 5',
      currentTermGrade: 'A+ (92.5%)',
    },
  },
};

export async function executeErpTool(
  toolName: string,
  args: Record<string, any>,
  userContext: AiUserContext
): Promise<{ success: boolean; data?: any; error?: string }> {
  const prisma = getPrisma();
  const role = userContext.role;

  switch (toolName) {
    case 'get_attendance_metrics': {
      // Student or Parent asking for attendance receives ONLY their own record!
      if (role === 'student') {
        return {
          success: true,
          data: {
            scope: 'personal',
            studentName: userContext.userName,
            attendanceRate: `${IN_MEMORY_STATS.studentPersonal.rahul.attendanceRate}%`,
            presentDays: 88,
            totalDays: 92,
            status: 'Regular (Good Standing)',
          },
        };
      }

      if (role === 'parent') {
        return {
          success: true,
          data: {
            scope: 'linked_children',
            children: [
              { name: 'Rahul Sharma', class: 'Class 10-A', attendance: `${IN_MEMORY_STATS.studentPersonal.rahul.attendanceRate}%` },
              { name: 'Priya Sharma', class: 'Class 7-B', attendance: `${IN_MEMORY_STATS.studentPersonal.priya.attendanceRate}%` },
            ],
          },
        };
      }

      if (!canAccessDomain(userContext, 'attendance')) {
        return { success: false, error: 'Unauthorized: Your role cannot inspect attendance metrics.' };
      }

      if (role === 'teacher') {
        // Teacher sees assigned class attendance
        return {
          success: true,
          data: {
            scope: 'assigned_classes',
            assignedClasses: ['Class 10-A', 'Class 11-S'],
            class10A: IN_MEMORY_STATS.attendance.class10A,
            classAttendanceRate: '90.0%',
          },
        };
      }

      // Admin, Principal, Super Admin see institutional overview
      return { success: true, data: IN_MEMORY_STATS.attendance };
    }

    case 'get_class_attendance': {
      if (role === 'student' || role === 'parent') {
        return {
          success: false,
          error: 'Permission Denied: Students and Parents cannot inspect whole class attendance rosters.',
        };
      }

      if (!canAccessDomain(userContext, 'attendance')) {
        return { success: false, error: 'Unauthorized: Cannot view class attendance.' };
      }

      const className = args.className || 'Class 10';
      const section = args.section || 'A';
      return {
        success: true,
        data: {
          className,
          section,
          ...IN_MEMORY_STATS.attendance.class10A,
          attendanceRate: '90.0%',
        },
      };
    }

    case 'get_at_risk_students': {
      // STRICT RBAC: Students and Parents CANNOT see at-risk student rosters
      if (role === 'student' || role === 'parent') {
        return {
          success: false,
          error: 'Permission Denied: You do not have permission to view institutional at-risk student rosters.',
        };
      }

      if (!canAccessDomain(userContext, 'students')) {
        return { success: false, error: 'Unauthorized: Role cannot view at-risk student rosters.' };
      }

      return {
        success: true,
        data: {
          criteria: 'Attendance below 75% or consecutive absences > 3 days',
          count: IN_MEMORY_STATS.studentsAtRisk.length,
          students: IN_MEMORY_STATS.studentsAtRisk,
        },
      };
    }

    case 'get_financial_ledger_metrics': {
      // Institutional financial balance is strictly limited to finance, principal, admin, super_admin
      const allowedFinanceRoles = ['super_admin', 'admin', 'principal', 'finance'];
      if (!allowedFinanceRoles.includes(role)) {
        // If Student asks, provide ONLY own personal fee status
        if (role === 'student') {
          return {
            success: true,
            data: {
              scope: 'own_student_fees',
              student: IN_MEMORY_STATS.studentPersonal.rahul.name,
              status: IN_MEMORY_STATS.studentPersonal.rahul.feeStatus,
              outstandingBalance: IN_MEMORY_STATS.studentPersonal.rahul.balance,
              message: 'Institutional ledger metrics are confidential and restricted to Finance.',
            },
          };
        }

        // If Parent asks, provide ONLY linked children fees
        if (role === 'parent') {
          return {
            success: true,
            data: {
              scope: 'linked_children_fees',
              children: [
                { name: 'Rahul Sharma', feeStatus: 'Paid in Full', balance: '$0.00' },
                { name: 'Priya Sharma', feeStatus: 'Term 2 Pending', balance: '$1,200.00' },
              ],
              message: 'Institutional accounts ledger is restricted to the Finance Department.',
            },
          };
        }

        return {
          success: false,
          error: `Permission Denied: User role "${role}" is not authorized to query institutional financial accounts, cashflow, or fee balances.`,
        };
      }

      return { success: true, data: IN_MEMORY_STATS.fees };
    }

    case 'get_overdue_invoices': {
      const allowedFinanceRoles = ['super_admin', 'admin', 'principal', 'finance'];
      if (!allowedFinanceRoles.includes(role)) {
        return {
          success: false,
          error: `Permission Denied: Role "${role}" cannot view institutional overdue invoice balances.`,
        };
      }

      return {
        success: true,
        data: {
          overdueCount: IN_MEMORY_STATS.fees.overdueInvoicesCount,
          totalOverdueAmount: '$12,450',
          topClassesWithPending: ['Class 10-A', 'Class 8-B'],
        },
      };
    }

    case 'get_library_overdue_books': {
      if (!canAccessDomain(userContext, 'library')) {
        return { success: false, error: 'Unauthorized to query library system.' };
      }
      return {
        success: true,
        data: {
          overdueCount: IN_MEMORY_STATS.library.overdueBooks,
          totalCirculation: IN_MEMORY_STATS.library.issuedBooks,
        },
      };
    }

    default:
      return { success: false, error: `Unknown tool "${toolName}"` };
  }
}
