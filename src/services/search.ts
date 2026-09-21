import { SearchResultItem, UserRole } from '../types';
import { INITIAL_STUDENTS, INITIAL_INVOICES, INITIAL_BOOKS, INITIAL_VEHICLES, INITIAL_ANNOUNCEMENTS } from './mockData';
import { canAccessView, normalizeRole } from '../types/rbac';

export const searchService = {
  async queryGlobal(term: string, currentRole: UserRole): Promise<SearchResultItem[]> {
    if (!term || term.trim().length === 0) return [];
    const q = term.toLowerCase().trim();
    const results: SearchResultItem[] = [];
    const role = normalizeRole(currentRole);

    // 1. Navigation / Quick Commands (strictly guarded by view permission)
    const quickNavCommands = [
      { id: 'nav-1', title: 'Go to Students Directory', subtitle: 'View and filter enrolled students', category: 'Navigation' as const, targetView: 'students' },
      { id: 'nav-2', title: 'Open Mark Attendance', subtitle: 'Take daily roll call or view attendance records', category: 'Navigation' as const, targetView: 'attendance' },
      { id: 'nav-3', title: 'Go to Fee Management', subtitle: 'Invoices, receipts and payment tracking', category: 'Navigation' as const, targetView: 'fees' },
      { id: 'nav-4', title: 'Open Admissions Pipeline', subtitle: 'Applicant verification and enrollment', category: 'Navigation' as const, targetView: 'admissions' },
      { id: 'nav-5', title: 'View Examinations & Gradebook', subtitle: 'Spreadsheet marks entry and report cards', category: 'Navigation' as const, targetView: 'exams' },
      { id: 'nav-6', title: 'Go to Timetable Matrix', subtitle: 'Weekly period schedule and room allocation', category: 'Navigation' as const, targetView: 'timetable' },
      { id: 'nav-7', title: 'View Transport Fleet', subtitle: 'Vehicles, GPS tracking & delay alerts', category: 'Navigation' as const, targetView: 'transport' },
      { id: 'nav-8', title: 'Open Reports Center', subtitle: 'Generate institutional analytics & exports', category: 'Navigation' as const, targetView: 'reports' },
      { id: 'nav-9', title: 'System Settings', subtitle: 'Institutional configuration & technical settings', category: 'Navigation' as const, targetView: 'settings' },
      { id: 'nav-10', title: 'Audit Trail & Logs', subtitle: 'Security access events & data mutations', category: 'Navigation' as const, targetView: 'audit_logs' },
    ];

    quickNavCommands.forEach((cmd) => {
      // Only include navigation item if user role has authorization to access targetView
      if (canAccessView(role, cmd.targetView)) {
        if (cmd.title.toLowerCase().includes(q) || cmd.subtitle.toLowerCase().includes(q)) {
          results.push(cmd);
        }
      }
    });

    // 2. Students Search (Strictly scoped by role)
    let visibleStudents = [...INITIAL_STUDENTS];
    if (role === 'student') {
      // Student can ONLY search / see their own record
      visibleStudents = visibleStudents.filter((s) => s.id === 'stu-001' || s.admissionId === 'ADM-2023-0104');
    } else if (role === 'parent') {
      // Parent can ONLY search their linked children
      visibleStudents = visibleStudents.filter((s) => ['stu-001', 'stu-006'].includes(s.id));
    } else if (role === 'teacher') {
      // Teacher can only see assigned students
      visibleStudents = visibleStudents.filter((s) => ['Class 10', 'Class 11'].includes(s.className));
    }

    visibleStudents.forEach((s) => {
      if (
        s.fullName.toLowerCase().includes(q) ||
        s.admissionId.toLowerCase().includes(q) ||
        s.rollNumber.toLowerCase().includes(q)
      ) {
        results.push({
          id: s.id,
          title: s.fullName,
          subtitle: `${s.admissionId} • ${s.className}-${s.section} • Roll ${s.rollNumber}`,
          category: 'Students',
          targetView: canAccessView(role, 'students') ? 'students' : 'dashboard',
          param: s.id,
          metadata: `Attendance: ${s.attendancePercentage}% | Fee: ${s.feeStatus.toUpperCase()}`,
        });
      }

      // Parents contact info: NEVER expose to students or other parents!
      if (['admin', 'super_admin', 'principal', 'teacher'].includes(role)) {
        if (s.parent.name.toLowerCase().includes(q) || s.parent.phone.includes(q)) {
          results.push({
            id: `par-${s.id}`,
            title: s.parent.name,
            subtitle: `Parent of ${s.fullName} (${s.className}-${s.section}) • ${s.parent.phone}`,
            category: 'Parents',
            targetView: 'students',
            param: s.id,
            metadata: s.parent.occupation,
          });
        }
      }
    });

    // 3. Invoices / Fees (Strictly scoped)
    if (canAccessView(role, 'fees')) {
      let visibleInvoices = [...INITIAL_INVOICES];
      if (role === 'student') {
        visibleInvoices = visibleInvoices.filter((inv) => inv.studentId === 'stu-001' || inv.studentName.toLowerCase().includes('rahul'));
      } else if (role === 'parent') {
        visibleInvoices = visibleInvoices.filter((inv) => ['stu-001', 'stu-006'].includes(inv.studentId || '') || inv.studentName.toLowerCase().includes('rahul') || inv.studentName.toLowerCase().includes('priya'));
      }

      visibleInvoices.forEach((inv) => {
        if (
          inv.invoiceNumber.toLowerCase().includes(q) ||
          inv.studentName.toLowerCase().includes(q) ||
          'fees'.includes(q) ||
          'invoice'.includes(q)
        ) {
          results.push({
            id: inv.id,
            title: `${inv.invoiceNumber} - ${inv.studentName}`,
            subtitle: `${inv.term} • Amount: $${inv.totalAmount.toLocaleString()} • Status: ${inv.status.toUpperCase()}`,
            category: 'Fees',
            targetView: 'fees',
            metadata: `Balance: $${inv.balanceAmount.toLocaleString()}`,
          });
        }
      });
    }

    // 4. Books
    if (canAccessView(role, 'library')) {
      INITIAL_BOOKS.forEach((b) => {
        if (b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.isbn.includes(q)) {
          results.push({
            id: b.id,
            title: b.title,
            subtitle: `By ${b.author} • Shelf: ${b.shelfLocation}`,
            category: 'Books',
            targetView: 'library',
            metadata: `${b.copiesAvailable} copies available of ${b.copiesTotal}`,
          });
        }
      });
    }

    // 5. Vehicles (Transport Manager, Admin, Principal, or Parents/Students looking for bus status)
    if (canAccessView(role, 'transport')) {
      INITIAL_VEHICLES.forEach((v) => {
        if (v.registrationNumber.toLowerCase().includes(q) || v.routeName.toLowerCase().includes(q) || v.driverName.toLowerCase().includes(q)) {
          results.push({
            id: v.id,
            title: `${v.registrationNumber} (${v.vehicleType})`,
            subtitle: `${v.routeName} • Driver: ${v.driverName} (${v.driverPhone})`,
            category: 'Vehicles',
            targetView: 'transport',
            metadata: `Status: ${v.status.toUpperCase()} • Speed: ${v.currentSpeed || 0} km/h`,
          });
        }
      });
    }

    // 6. Announcements & Documents
    INITIAL_ANNOUNCEMENTS.forEach((anc) => {
      if (anc.title.toLowerCase().includes(q) || anc.content.toLowerCase().includes(q)) {
        results.push({
          id: anc.id,
          title: anc.title,
          subtitle: `Published by ${anc.authorName} (${anc.authorRole}) • ${anc.publishedAt}`,
          category: 'Announcements',
          targetView: 'communication',
        });
      }
    });

    return results.slice(0, 12);
  },
};
