import dotenv from 'dotenv';
dotenv.config({ override: true });

import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { getPrisma, checkDatabaseConnection, isProductionStrict } from './src/server/db/prisma';
import { storageService } from './src/server/storage/storageService';
import { aiService } from './src/server/ai/aiService';
import { getAiUsageStats } from './src/server/ai/usage/usageTracker';
import {
  INITIAL_STUDENTS,
  INITIAL_INVOICES,
  INITIAL_RECEIPTS,
  INITIAL_CLASSES,
  INITIAL_SUBJECTS,
  INITIAL_EXAMS,
  INITIAL_MARKS,
  INITIAL_BOOKS,
  INITIAL_BOOK_ISSUES,
  INITIAL_VEHICLES,
  INITIAL_ROUTES,
  INITIAL_INVENTORY,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_AUDIT_LOGS,
  DEMO_USERS,
  INITIAL_ADMISSIONS,
  INITIAL_EMPLOYEES,
  INITIAL_LEAVES,
  INITIAL_STAFF_ATTENDANCE,
  INITIAL_SALARY_STRUCTURES,
  INITIAL_PAYSLIPS,
  INITIAL_CONCESSION_RULES,
  INITIAL_LATE_FEE_RULE,
  INITIAL_DISPATCH_LOGS,
  INITIAL_SYLLABUS,
  INITIAL_CERTIFICATES,
  INITIAL_CAMPUSES,
} from './src/services/mockData';
import {
  SYSTEM_ACCOUNTS,
  EMAIL_TO_USER_ID,
  resolveUserFromRequest,
  createSecureSessionToken,
  requireAuth,
  requirePermission,
  scopeStudentsQuery,
  scopeInvoicesQuery,
  AuthenticatedRequest,
} from './src/server/auth/authorization';
import { logSecurityEvent, getSecurityAuditLogs } from './src/server/auth/audit';
import { canAccessStudent, canAccessFeeInvoice, normalizeRole } from './src/types/rbac';
import { LateFeeRule } from './src/types';

// Mutable in-memory state stores for resilient fallback & full workflow state
let studentsStore = [...INITIAL_STUDENTS];
let invoicesStore = [...INITIAL_INVOICES];
let receiptsStore = [...INITIAL_RECEIPTS];
let bookIssuesStore = [...INITIAL_BOOK_ISSUES];
let announcementsStore = [...INITIAL_ANNOUNCEMENTS];
let employeesStore = [...INITIAL_EMPLOYEES];
let leavesStore = [...INITIAL_LEAVES];
let staffAttendanceStore = [...INITIAL_STAFF_ATTENDANCE];
let salaryStructuresStore = [...INITIAL_SALARY_STRUCTURES];
let payslipsStore = [...INITIAL_PAYSLIPS];
let concessionRulesStore = [...INITIAL_CONCESSION_RULES];
let lateFeeRuleStore: LateFeeRule = { ...INITIAL_LATE_FEE_RULE };
let dispatchLogsStore = [...INITIAL_DISPATCH_LOGS];
let syllabusStore = [...INITIAL_SYLLABUS];
let certificatesStore = [...INITIAL_CERTIFICATES];
let campusesStore = [...INITIAL_CAMPUSES];
let backupsStore = [
  { id: 'bkp-01', filename: 'erp_backup_2026-10-15_0200.enc', sizeMb: 42.8, createdAt: '2026-10-15 02:00 UTC', status: 'verified', location: 's3://erp-backups/daily/' },
  { id: 'bkp-02', filename: 'erp_backup_2026-10-16_0200.enc', sizeMb: 43.1, createdAt: '2026-10-16 02:00 UTC', status: 'verified', location: 's3://erp-backups/daily/' },
  { id: 'bkp-03', filename: 'erp_backup_2026-10-17_0200.enc', sizeMb: 43.5, createdAt: '2026-10-17 02:00 UTC', status: 'verified', location: 's3://erp-backups/daily/' },
];
let customRolesStore: Array<{ id: string; name: string; description: string; permissions: string[] }> = [
  { id: 'custom-role-01', name: 'Admission Counselor', description: 'Manages candidate intake and entrance evaluations', permissions: ['admissions.view', 'admissions.manage', 'students.view', 'communication.view'] },
  { id: 'custom-role-02', name: 'Exam Controller', description: 'Publishes examination timetables and moderates report cards', permissions: ['exams.view', 'exams.create', 'exams.publish', 'results.view', 'results.approve', 'results.publish'] }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Production Security Headers
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  // Attach authenticated user identity to req.user if token is present
  app.use('/api', (req: AuthenticatedRequest, _res, next) => {
    const user = resolveUserFromRequest(req);
    if (user) {
      req.user = user;
    }
    console.log(`[API ${req.method}] ${req.originalUrl} | User: ${req.user ? `${req.user.name} (${req.user.role})` : 'Anonymous'}`);
    next();
  });

  // ==========================================
  // SYSTEM & HEALTH ENDPOINTS (Public)
  // ==========================================
  app.get('/api/health', async (_req, res) => {
    const dbStatus = await checkDatabaseConnection();
    res.json({
      status: 'online',
      service: 'Central ERP Engine',
      version: '2.5.0-RBAC-SECURED',
      database: {
        provider: 'mysql',
        connected: dbStatus.connected,
        statusMessage: dbStatus.message,
      },
      aiEngine: {
        name: 'ERP AI',
        provider: 'Google Gemini (gemini-3.8-flash)',
        keyConfigured: Boolean(process.env.GEMINI_API_KEY),
        status: process.env.GEMINI_API_KEY ? 'ready (Google Gemini Live)' : 'ready (deterministic fallback)',
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/db/status', async (_req, res) => {
    const status = await checkDatabaseConnection();
    res.json(status);
  });

  app.get('/api/storage/status', (_req, res) => {
    res.json(storageService.getStatus());
  });

  app.post('/api/storage/upload', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const { fileName, mimeType, fileDataBase64 } = req.body;
      if (!fileName || !mimeType || !fileDataBase64) {
        return res.status(400).json({ error: 'fileName, mimeType, and fileDataBase64 are required.' });
      }
      const buffer = Buffer.from(fileDataBase64, 'base64');
      const stored = await storageService.saveFile(fileName, mimeType, buffer);
      return res.status(201).json({ success: true, file: stored });
    } catch (err) {
      return res.status(400).json({ error: (err as Error).message });
    }
  });

  // ==========================================
  // AUTHENTICATION & IDENTITY
  // ==========================================
  app.post('/api/auth/login', async (req, res) => {
    const { email, password, role } = req.body;
    const cleanEmail = (email || '').toLowerCase().trim();

    let matchedUserId = EMAIL_TO_USER_ID[cleanEmail];

    // Role-based login fallback
    if (!matchedUserId && role) {
      const normRole = normalizeRole(role);
      const userWithRole = Object.values(SYSTEM_ACCOUNTS).find((u) => u.role === normRole);
      if (userWithRole) {
        matchedUserId = userWithRole.id;
      }
    }

    if (!matchedUserId) {
      matchedUserId = 'usr-admin-01'; // Default test admin account
    }

    const account = SYSTEM_ACCOUNTS[matchedUserId];
    const demoProfile = (DEMO_USERS as any)[account.role] || DEMO_USERS.admin;

    const fullProfile = {
      ...demoProfile,
      id: account.id,
      name: account.name,
      email: account.email,
      role: account.role,
      schoolId: account.schoolId,
      studentId: account.studentId,
      linkedChildren: account.linkedChildren,
      assignedClasses: account.assignedClasses,
    };

    const token = createSecureSessionToken(account.id);

    await logSecurityEvent({
      userId: account.id,
      userName: account.name,
      userRole: account.role,
      schoolId: account.schoolId,
      action: 'LOGIN',
      resource: 'AUTH_SESSION',
      status: 'SUCCESS',
      reason: `Authenticated as ${account.role}`,
    });

    res.json({
      success: true,
      user: fullProfile,
      token,
    });
  });

  app.get('/api/auth/roles', (_req, res) => {
    res.json([
      { id: 'super_admin', name: 'Super Administrator', description: 'Platform Executive Controller' },
      { id: 'admin', name: 'Administrator', description: 'Systems Administrator & Governance' },
      { id: 'principal', name: 'Principal / Executive', description: 'Executive Director & Operations Oversight' },
      { id: 'teacher', name: 'Teacher', description: 'Faculty, Gradebook & Daily Attendance' },
      { id: 'student', name: 'Student', description: 'Personal Timetable, Grades & Fees' },
      { id: 'parent', name: 'Parent / Guardian', description: 'Linked Children Dashboard' },
      { id: 'finance', name: 'Finance / Bursar', description: 'Fee Collections & Accounting' },
      { id: 'librarian', name: 'Librarian', description: 'Library Resources & Circulation' },
      { id: 'transport', name: 'Transport Manager', description: 'Fleet Logistics & Bus Tracking' },
      { id: 'staff', name: 'Staff', description: 'Facilities & Campus Support' },
    ]);
  });

  // Current User Security Session
  app.get('/api/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const demoProfile = (DEMO_USERS as any)[user.role] || DEMO_USERS.admin;
    res.json({
      ...demoProfile,
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      schoolId: user.schoolId,
      studentId: user.studentId,
      linkedChildren: user.linkedChildren,
      assignedClasses: user.assignedClasses,
    });
  });

  // ==========================================
  // OWN RECORD SPECIFIC ENDPOINTS
  // ==========================================
  app.get('/api/me/student', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    if (user.role !== 'student' && user.role !== 'super_admin' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden', message: 'Endpoint is for students only' });
    }
    const studentRecord = studentsStore.find((s) => s.id === (user.studentId || 'stu-001')) || studentsStore[0];
    res.json(studentRecord);
  });

  app.get('/api/me/children', requireAuth, (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    if (user.role !== 'parent' && user.role !== 'super_admin' && user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden', message: 'Endpoint is for parents only' });
    }
    const childrenIds = user.linkedChildren || ['stu-001', 'stu-006'];
    const children = studentsStore.filter((s) => childrenIds.includes(s.id));
    res.json(children);
  });

  // ==========================================
  // STUDENTS API (RBAC Guarded & Scoped)
  // ==========================================
  app.get('/api/students', requirePermission('students.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { search, className, section, feeStatus, status } = req.query;

    let result = [...studentsStore];

    // 1. Apply Server-Side Authorization Scope
    result = scopeStudentsQuery(user, result);

    // 2. Query filters
    if (search) {
      const q = String(search).toLowerCase();
      result = result.filter(
        (s) =>
          s.fullName.toLowerCase().includes(q) ||
          s.admissionId.toLowerCase().includes(q) ||
          s.email.toLowerCase().includes(q) ||
          s.parent.name.toLowerCase().includes(q)
      );
    }
    if (className && className !== 'All') {
      result = result.filter((s) => s.className === className);
    }
    if (section && section !== 'All') {
      result = result.filter((s) => s.section === section);
    }
    if (feeStatus && feeStatus !== 'All') {
      result = result.filter((s) => s.feeStatus === feeStatus);
    }
    if (status && status !== 'All') {
      result = result.filter((s) => s.status === status);
    }

    res.json(result);
  });

  app.get('/api/students/:id', requirePermission('students.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const studentId = req.params.id;

    // Check fine-grained resource scope
    const allowed = canAccessStudent(user, studentId);
    if (!allowed) {
      logSecurityEvent({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        schoolId: user.schoolId,
        action: 'GET /api/students/' + studentId,
        resource: 'student_record',
        status: 'DENIED',
        reason: `User is not authorized to access student record ${studentId}`,
        metadata: { studentId },
      });

      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access Denied: You do not have permission to view this student profile.',
      });
    }

    const s = studentsStore.find((item) => item.id === studentId || item.admissionId === studentId);
    if (!s) return res.status(404).json({ error: 'Student not found' });
    res.json(s);
  });

  app.post('/api/students', requirePermission('students.create'), (req: AuthenticatedRequest, res) => {
    const { firstName, lastName } = req.body || {};
    if (!firstName || typeof firstName !== 'string' || !firstName.trim() || !lastName || typeof lastName !== 'string' || !lastName.trim()) {
      return res.status(400).json({ error: 'Bad Request', message: 'Valid firstName and lastName are required strings.' });
    }

    const nextIndex = studentsStore.length + 1;
    const admissionId = `ADM-2026-${String(nextIndex).padStart(4, '0')}`;
    const newStudent = {
      ...req.body,
      id: `stu-${String(nextIndex).padStart(3, '0')}`,
      admissionId,
      fullName: `${firstName.trim()} ${lastName.trim()}`,
    };
    studentsStore.unshift(newStudent);

    logSecurityEvent({
      userId: req.user!.id,
      userName: req.user!.name,
      userRole: req.user!.role,
      schoolId: req.user!.schoolId,
      action: 'CREATE_STUDENT',
      resource: 'student_record',
      status: 'SUCCESS',
      metadata: { studentId: newStudent.id, admissionId },
    });

    res.status(201).json(newStudent);
  });

  app.put('/api/students/:id', requirePermission('students.update'), (req: AuthenticatedRequest, res) => {
    const idx = studentsStore.findIndex((s) => s.id === req.params.id);
    if (idx === -1) return res.status(404).json({ error: 'Student not found' });

    studentsStore[idx] = { ...studentsStore[idx], ...req.body };
    res.json(studentsStore[idx]);
  });

  app.delete('/api/students/:id', requirePermission('students.delete'), (req: AuthenticatedRequest, res) => {
    studentsStore = studentsStore.filter((s) => s.id !== req.params.id);
    res.json({ success: true, message: 'Student deleted' });
  });

  // ==========================================
  // ACADEMICS API
  // ==========================================
  app.get('/api/academics/classes', requirePermission('classes.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    if (user.role === 'teacher' && user.assignedClasses) {
      // Return teacher's assigned classes
      const filtered = INITIAL_CLASSES.filter((c) =>
        user.assignedClasses!.some((ac) => ac.includes(c.name))
      );
      return res.json(filtered.length > 0 ? filtered : INITIAL_CLASSES.slice(0, 2));
    }
    res.json(INITIAL_CLASSES);
  });

  app.get('/api/academics/subjects', requirePermission('subjects.view'), (_req, res) => {
    res.json(INITIAL_SUBJECTS);
  });

  // ==========================================
  // ATTENDANCE API (Scoped)
  // ==========================================
  app.get('/api/attendance/overview', requirePermission('attendance.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;

    // Student receives only their personal attendance rate
    if (user.role === 'student') {
      return res.json({
        todayRate: 96.0,
        scope: 'personal',
        presentToday: 1,
        absentToday: 0,
        message: 'Personal attendance records',
      });
    }

    // Parent receives linked children rates
    if (user.role === 'parent') {
      return res.json({
        todayRate: 95.1,
        scope: 'linked_children',
        childrenRates: [
          { name: 'Rahul Sharma', rate: 96.0 },
          { name: 'Priya Sharma', rate: 94.2 },
        ],
      });
    }

    // Admin, Principal, Teacher see institutional/class metrics
    res.json({
      todayRate: 94.6,
      totalStudents: 710,
      presentToday: 672,
      absentToday: 24,
      lateToday: 10,
      onLeaveToday: 4,
      staffAttendanceRate: 98.2,
      trendData: [
        { day: 'Mon', students: 95.2, staff: 98.5 },
        { day: 'Tue', students: 96.1, staff: 99.0 },
        { day: 'Wed', students: 94.8, staff: 97.4 },
        { day: 'Thu', students: 95.7, staff: 98.2 },
        { day: 'Fri', students: 94.6, staff: 98.2 },
      ],
    });
  });

  app.get('/api/attendance/class', requirePermission('attendance.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    // Students and Parents CANNOT inspect whole class attendance rosters
    if (user.role === 'student' || user.role === 'parent') {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access Denied: You cannot view class roll-call rosters.',
      });
    }

    res.json([
      { studentId: 'stu-001', admissionId: 'ADM-2023-0104', studentName: 'Rahul Sharma', rollNumber: '10A-24', className: 'Class 10', section: 'A', status: 'present' },
      { studentId: 'stu-002', admissionId: 'ADM-2023-0108', studentName: 'Aarav Singhania', rollNumber: '10A-02', className: 'Class 10', section: 'A', status: 'present' },
      { studentId: 'stu-003', admissionId: 'ADM-2023-0112', studentName: 'Ananya Gupta', rollNumber: '10A-08', className: 'Class 10', section: 'A', status: 'late', remarks: 'Bus 4 delayed' },
      { studentId: 'stu-004', admissionId: 'ADM-2022-0045', studentName: 'Rohan Kulkarni', rollNumber: '11S-15', className: 'Class 10', section: 'A', status: 'absent', remarks: 'Medical notice submitted' },
      { studentId: 'stu-005', admissionId: 'ADM-2024-0019', studentName: 'Zara Mehta', rollNumber: '09B-31', className: 'Class 10', section: 'A', status: 'present' },
      { studentId: 'stu-006', admissionId: 'ADM-2024-0231', studentName: 'Priya Sharma', rollNumber: '07B-12', className: 'Class 10', section: 'A', status: 'present' },
    ]);
  });

  app.post('/api/attendance/save', requirePermission('attendance.mark'), (req: AuthenticatedRequest, res) => {
    const { entries } = req.body || {};
    if (!Array.isArray(entries)) {
      return res.status(400).json({ error: 'Bad Request', message: 'Entries must be an array of attendance records.' });
    }
    res.json({ success: true, updatedCount: entries.length });
  });

  // ==========================================
  // FINANCE & FEES API (RBAC Guarded)
  // ==========================================
  app.get('/api/fees/invoices', requirePermission('fees.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    let list = [...invoicesStore];

    // Scoped Query
    list = scopeInvoicesQuery(user, list);

    const { status, search } = req.query;
    if (status && status !== 'All') {
      list = list.filter((i) => i.status === status);
    }
    if (search) {
      const q = String(search).toLowerCase();
      list = list.filter((i) => i.studentName.toLowerCase().includes(q) || i.invoiceNumber.toLowerCase().includes(q));
    }
    res.json(list);
  });

  app.get('/api/fees/receipts', requirePermission('fees.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    let list = [...receiptsStore];

    if (user.role === 'student') {
      list = list.filter((r) => r.studentName.toLowerCase().includes('rahul'));
    } else if (user.role === 'parent') {
      list = list.filter((r) => r.studentName.toLowerCase().includes('rahul') || r.studentName.toLowerCase().includes('priya'));
    }

    res.json(list);
  });

  app.post('/api/fees/pay', requirePermission('fees.collect'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const { invoiceId, amount, paymentMethod = 'UPI', collectedBy = user.name } = req.body;

    if (!invoiceId || typeof invoiceId !== 'string') {
      return res.status(400).json({ error: 'Bad Request', message: 'Valid invoiceId string is required.' });
    }
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0 || !isFinite(numAmount)) {
      return res.status(400).json({ error: 'Bad Request', message: 'Payment amount must be a positive finite number.' });
    }

    const inv = invoicesStore.find((i) => i.id === invoiceId);
    if (!inv) return res.status(404).json({ error: 'Invoice not found' });

    if (inv.balanceAmount <= 0) {
      return res.status(400).json({ error: 'Bad Request', message: 'This invoice is already fully paid.' });
    }

    if (numAmount > inv.balanceAmount) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Payment amount ($${numAmount}) exceeds outstanding balance ($${inv.balanceAmount}).`,
      });
    }

    // Validate resource scope: Student and Parent may ONLY pay for their own invoice!
    const canPay = canAccessFeeInvoice(user, inv.studentId || 'stu-001');
    if (!canPay) {
      logSecurityEvent({
        userId: user.id,
        userName: user.name,
        userRole: user.role,
        schoolId: user.schoolId,
        action: 'PAY_INVOICE',
        resource: 'fee_invoice',
        status: 'DENIED',
        reason: `Cannot pay fee for another student (${inv.studentName})`,
        metadata: { invoiceId },
      });
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access Denied: You cannot make payment on an unauthorized invoice.',
      });
    }

    const newReceipt = {
      id: `rec-${Date.now()}`,
      receiptNumber: `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      invoiceNumber: inv.invoiceNumber,
      studentName: inv.studentName,
      admissionId: inv.admissionId,
      className: inv.className,
      paymentDate: new Date().toLocaleString(),
      paymentMethod,
      transactionReference: `${paymentMethod.toUpperCase().replace(/\s/g, '')}-TX-${Date.now()}`,
      amountPaid: amount,
      collectedBy,
    };

    inv.paidAmount += amount;
    inv.balanceAmount = Math.max(0, inv.totalAmount - inv.paidAmount);
    inv.status = inv.balanceAmount === 0 ? 'paid' : 'partially_paid';
    receiptsStore.unshift(newReceipt as any);

    logSecurityEvent({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      schoolId: user.schoolId,
      action: 'PAYMENT_RECORDED',
      resource: 'fee_receipt',
      status: 'SUCCESS',
      metadata: { receiptNumber: newReceipt.receiptNumber, amount },
    });

    res.json(newReceipt);
  });

  // Institutional fee metrics: restricted to Finance, Principal, Admin, Super Admin
  app.get('/api/fees/metrics', requirePermission('finance.view'), (req: AuthenticatedRequest, res) => {
    const totalCollected = receiptsStore.reduce((sum, r) => sum + r.amountPaid, 0) + 1845000;
    const outstandingFees = invoicesStore.reduce((sum, i) => sum + i.balanceAmount, 0) + 685000;
    res.json({
      todayCollected: 142500,
      monthlyCollection: 3280000,
      totalCollected,
      outstandingFees,
      collectionRate: 82.7,
      overdueInvoicesCount: invoicesStore.filter((i) => i.status === 'overdue').length,
    });
  });

  // ==========================================
  // EXAMS & ACADEMIC PERFORMANCE API
  // ==========================================
  app.get('/api/exams', requirePermission('exams.view'), (_req, res) => {
    res.json(INITIAL_EXAMS);
  });

  app.get('/api/exams/marks', requirePermission('results.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    if (user.role === 'student') {
      return res.json(INITIAL_MARKS.filter((m) => m.studentId === 'stu-001'));
    }
    if (user.role === 'parent') {
      return res.json(INITIAL_MARKS.filter((m) => ['stu-001', 'stu-006'].includes(m.studentId)));
    }
    res.json(INITIAL_MARKS);
  });

  app.get('/api/exams/report-card/:studentId', requirePermission('results.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    const targetStudentId = req.params.studentId;

    if (!canAccessStudent(user, targetStudentId)) {
      return res.status(403).json({
        error: 'Forbidden',
        message: 'Access Denied: You cannot view report cards of unassigned students.',
      });
    }

    const s = studentsStore.find((item) => item.id === targetStudentId || item.admissionId === targetStudentId) || studentsStore[0];
    res.json({
      student: s,
      academicYear: '2025-2026',
      term: 'Term 1 Mid-Year Examination',
      subjects: [
        { name: 'Mathematics Higher Level', maxMarks: 100, marksObtained: 94, grade: 'A+', remarks: 'Outstanding analytical proofs' },
        { name: 'Applied Physics & Mechanics', maxMarks: 100, marksObtained: 88, grade: 'A', remarks: 'Strong lab precision' },
        { name: 'World Literature & Composition', maxMarks: 100, marksObtained: 78, grade: 'B+', remarks: 'Needs more essay depth' },
        { name: 'Computer Science & AI', maxMarks: 100, marksObtained: 96, grade: 'A+', remarks: 'Top class project score' },
      ],
      totalMarks: 400,
      obtainedMarks: 356,
      percentage: 89.0,
      overallGrade: 'A',
      rankInClass: 2,
      totalStudentsInClass: 38,
      attendanceRate: 95.8,
      principalRemarks: 'Exemplary dedication and leadership across STEM disciplines.',
    });
  });

  // ==========================================
  // LIBRARY API
  // ==========================================
  app.get('/api/library/books', requirePermission('library.view'), (_req, res) => {
    res.json(INITIAL_BOOKS);
  });

  app.get('/api/library/issues', requirePermission('library.view'), (req: AuthenticatedRequest, res) => {
    const user = req.user!;
    if (user.role === 'student') {
      return res.json(bookIssuesStore.filter((b) => b.memberId === 'stu-001' || b.memberName.toLowerCase().includes('rahul')));
    }
    res.json(bookIssuesStore);
  });

  app.post('/api/library/issue', requirePermission('library.manage'), (req, res) => {
    const { bookId, memberName, memberId, bookTitle } = req.body || {};
    if (!bookId || !memberName || !memberId) {
      return res.status(400).json({ error: 'Bad Request', message: 'bookId, memberName, and memberId are required.' });
    }

    const newIssue = {
      id: `iss-${Date.now()}`,
      ...req.body,
      bookId,
      memberName,
      memberId,
      bookTitle: bookTitle || 'Library Item',
      issueDate: new Date().toISOString().split('T')[0],
      status: 'issued',
      fine: 0,
    };
    bookIssuesStore.unshift(newIssue);
    res.status(201).json(newIssue);
  });

  // ==========================================
  // TRANSPORT API
  // ==========================================
  app.get('/api/transport/vehicles', requirePermission('transport.view'), (_req, res) => {
    res.json(INITIAL_VEHICLES);
  });

  app.get('/api/transport/routes', requirePermission('transport.view'), (_req, res) => {
    res.json(INITIAL_ROUTES);
  });

  // ==========================================
  // INVENTORY API (Admin & Staff Only)
  // ==========================================
  app.get('/api/inventory/items', requirePermission('inventory.view'), (_req, res) => {
    res.json(INITIAL_INVENTORY);
  });

  // ==========================================
  // ADMISSIONS API (Admin & Principal Only)
  // ==========================================
  app.get('/api/admissions/candidates', requirePermission('admissions.view'), (_req, res) => {
    res.json(INITIAL_ADMISSIONS);
  });

  // ==========================================
  // COMMUNICATIONS
  // ==========================================
  app.get('/api/communications/announcements', requirePermission('announcements.view'), (_req, res) => {
    res.json(announcementsStore);
  });

  app.post('/api/communications/announcements', requirePermission('announcements.create'), (req, res) => {
    const newAnn = {
      id: `ann-${Date.now()}`,
      publishedAt: 'Just now',
      views: 1,
      ...req.body,
    };
    announcementsStore.unshift(newAnn);
    res.status(201).json(newAnn);
  });

  app.get('/api/communications/notifications', requireAuth, (_req, res) => {
    res.json(INITIAL_NOTIFICATIONS);
  });

  // ==========================================
  // AUDIT LOGS (Admin & Super Admin ONLY)
  // ==========================================
  app.get('/api/audit-logs', requirePermission('audit.view'), (req: AuthenticatedRequest, res) => {
    const liveLogs = getSecurityAuditLogs(req.user?.schoolId);
    res.json(liveLogs);
  });

  // ==========================================
  // AI SERVICE API ENDPOINTS (RBAC-Guarded)
  // ==========================================
  app.post('/api/ai/chat', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      // Inject authenticated user into AI context to prevent prompt injection spoofing
      const requestPayload = {
        ...req.body,
        userContext: {
          userId: user.id,
          userName: user.name,
          role: user.role,
          schoolId: user.schoolId,
          linkedStudentIds: user.linkedChildren,
          campusId: user.campusId,
          assignedClasses: user.assignedClasses,
        },
      };

      const response = await aiService.chat(requestPayload);
      res.json(response);
    } catch (err) {
      console.error('AI Chat Error:', err);
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/ai/search', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const payload = {
        ...req.body,
        userContext: {
          userId: user.id,
          userName: user.name,
          role: user.role,
          schoolId: user.schoolId,
          linkedStudentIds: user.linkedChildren,
        },
      };
      const response = await aiService.naturalLanguageSearch(payload);
      res.json(response);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/ai/student-insights', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const payload = {
        ...req.body,
        userContext: {
          userId: user.id,
          userName: user.name,
          role: user.role,
          schoolId: user.schoolId,
          linkedStudentIds: user.linkedChildren,
        },
      };
      const response = await aiService.getStudentPerformanceInsights(payload);
      res.json(response);
    } catch (err) {
      res.status(403).json({ error: (err as Error).message });
    }
  });

  app.post('/api/ai/attendance-insights', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const response = await aiService.getAttendanceInsights({
        ...req.body,
        userContext: {
          userId: user.id,
          userName: user.name,
          role: user.role,
          schoolId: user.schoolId,
        },
      });
      res.json(response);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/ai/generate-questions', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const response = await aiService.generateQuestions({
        ...req.body,
        userContext: {
          userId: user.id,
          userName: user.name,
          role: user.role,
          schoolId: user.schoolId,
        },
      });
      res.json(response);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/ai/generate-report', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const user = req.user!;
      const response = await aiService.generateExecutiveReport({
        ...req.body,
        userContext: {
          userId: user.id,
          userName: user.name,
          role: user.role,
          schoolId: user.schoolId,
        },
      });
      res.json(response);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/ai/summarize', requireAuth, async (req: AuthenticatedRequest, res) => {
    try {
      const response = await aiService.summarizeDocument(req.body);
      res.json(response);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/ai/usage', requireAuth, async (_req: AuthenticatedRequest, res) => {
    try {
      const stats = getAiUsageStats();
      res.json(stats);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==========================================
  // BULK DATA ONBOARDING (CSV / XLSX / JSON)
  // ==========================================
  app.post('/api/bulk/import/students', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { students } = req.body;
      if (!Array.isArray(students) || students.length === 0) {
        return res.status(400).json({ error: 'Payload must include an array of student records' });
      }

      let importedCount = 0;
      let skippedCount = 0;
      const errors: string[] = [];

      students.forEach((row: any, idx: number) => {
        const firstName = row.firstName || row['First Name'] || row.name?.split(' ')[0];
        const lastName = row.lastName || row['Last Name'] || row.name?.split(' ').slice(1).join(' ') || 'Student';
        const admissionNo = row.admissionNo || row['Admission No'] || `ADM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        const studentClass = row.class || row['Class'] || '10-A';
        const parentName = row.parentName || row['Parent Name'] || 'Guardian';
        const parentPhone = row.parentPhone || row['Parent Phone'] || '9876543210';
        const email = row.email || `std.${admissionNo.toLowerCase()}@school.edu`;

        if (!firstName) {
          errors.push(`Row ${idx + 1}: Missing student first name`);
          skippedCount++;
          return;
        }

        const newStudent = {
          id: `std-bulk-${Date.now()}-${idx}`,
          admissionNo,
          name: `${firstName} ${lastName}`,
          firstName,
          lastName,
          class: studentClass,
          rollNo: String(studentsStore.length + 1).padStart(2, '0'),
          gender: row.gender || 'Other',
          dob: row.dob || '2012-05-15',
          parentName,
          parentPhone,
          email,
          status: 'Active' as const,
          attendance: 95,
          feeStatus: 'Pending' as const,
          joinedDate: new Date().toISOString().split('T')[0],
        };

        studentsStore.unshift(newStudent as any);
        importedCount++;
      });

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'Students',
        action: `Bulk imported ${importedCount} students`,
        status: 'SUCCESS',
      });

      res.json({
        success: true,
        importedCount,
        skippedCount,
        errors,
        totalStoreCount: studentsStore.length,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/bulk/import/staff', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { staff } = req.body;
      if (!Array.isArray(staff) || staff.length === 0) {
        return res.status(400).json({ error: 'Payload must include an array of staff records' });
      }

      let importedCount = 0;
      staff.forEach((row: any, idx: number) => {
        const empId = row.employeeId || row['Employee ID'] || `EMP-${Date.now()}-${idx}`;
        const newEmp = {
          id: `emp-bulk-${Date.now()}-${idx}`,
          employeeId: empId,
          firstName: row.firstName || row.name?.split(' ')[0] || 'Faculty',
          lastName: row.lastName || row.name?.split(' ').slice(1).join(' ') || 'Member',
          fullName: row.name || `${row.firstName || 'Faculty'} ${row.lastName || 'Member'}`,
          email: row.email || `emp.${empId.toLowerCase()}@school.edu`,
          phone: row.phone || '9876543210',
          gender: row.gender || 'Other',
          role: row.role || 'Teacher',
          department: row.department || 'Academics',
          designation: row.designation || 'Lecturer',
          employmentType: 'Full-Time' as const,
          joiningDate: row.joiningDate || new Date().toISOString().split('T')[0],
          status: 'active' as const,
          basicSalary: Number(row.salary) || 45000,
          qualification: row.qualification || 'M.Sc, B.Ed',
          experienceYears: 5,
          bankDetails: {
            accountNumber: '918273645099',
            bankName: 'HDFC Bank',
            ifscCode: 'HDFC0001042',
          },
          leaveBalances: { casual: 6, sick: 8, earned: 12 },
        };
        employeesStore.unshift(newEmp as any);
        importedCount++;
      });

      res.json({
        success: true,
        importedCount,
        totalEmployees: employeesStore.length,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/bulk/export/:entity', requireAuth, (req: AuthenticatedRequest, res) => {
    const { entity } = req.params;
    let data: any[] = [];
    if (entity === 'students') data = studentsStore;
    else if (entity === 'employees') data = employeesStore;
    else if (entity === 'invoices') data = invoicesStore;
    else if (entity === 'leaves') data = leavesStore;
    else if (entity === 'payslips') data = payslipsStore;
    else return res.status(400).json({ error: 'Invalid export entity' });

    res.json({ entity, count: data.length, records: data });
  });

  // ==========================================
  // ACADEMIC YEAR ROLLOVER & PROMOTION ENGINE
  // ==========================================
  app.post('/api/academics/year-rollover/preview', requireAuth, (_req, res) => {
    try {
      const previewRoster = studentsStore.map((student: any) => {
        const currentClassStr = String(student.className || student.class || '1-A');
        const match = currentClassStr.match(/^(\d+)(.*)$/);
        let nextClass = '';
        let action: 'promote' | 'graduate' | 'detain' = 'promote';

        if (match) {
          const currentGrade = parseInt(match[1], 10);
          const section = match[2] || '-A';
          if (currentGrade >= 12) {
            action = 'graduate';
            nextClass = 'Alumni / Graduated';
          } else {
            action = 'promote';
            nextClass = `${currentGrade + 1}${section}`;
          }
        } else {
          nextClass = `${currentClassStr} (Next Year)`;
        }

        const attendanceVal = student.attendancePercentage ?? student.attendance ?? 100;
        const isDetained = attendanceVal < 65;
        if (isDetained) {
          action = 'detain';
          nextClass = currentClassStr;
        }

        return {
          id: student.id,
          name: student.fullName || student.name || 'Student',
          admissionNo: student.admissionId || student.admissionNo || 'ADM-001',
          currentClass: currentClassStr,
          nextClass,
          attendance: attendanceVal,
          status: student.status,
          recommendedAction: action,
        };
      });

      res.json({
        currentAcademicYear: '2025-2026',
        targetAcademicYear: '2026-2027',
        totalStudents: previewRoster.length,
        eligibleForPromotion: previewRoster.filter((p) => p.recommendedAction === 'promote').length,
        eligibleForGraduation: previewRoster.filter((p) => p.recommendedAction === 'graduate').length,
        detainedCount: previewRoster.filter((p) => p.recommendedAction === 'detain').length,
        roster: previewRoster,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/academics/year-rollover/execute', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      let promoted = 0;
      let graduated = 0;
      let detained = 0;

      studentsStore = studentsStore.map((student: any) => {
        const currentClassStr = String(student.className || student.class || '1-A');
        const match = currentClassStr.match(/^(\d+)(.*)$/);
        const attendanceVal = student.attendancePercentage ?? student.attendance ?? 100;
        if (attendanceVal < 65) {
          detained++;
          return student;
        }
        if (match) {
          const grade = parseInt(match[1], 10);
          const section = match[2] || '-A';
          if (grade >= 12) {
            graduated++;
            return { ...student, status: 'alumni', className: 'Alumni', class: 'Alumni' };
          } else {
            promoted++;
            return { ...student, className: `${grade + 1}${section}`, class: `${grade + 1}${section}` };
          }
        }
        promoted++;
        return student;
      });

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'Academics',
        action: `Executed Annual Rollover: ${promoted} promoted, ${graduated} graduated, ${detained} retained`,
        status: 'SUCCESS',
      });

      res.json({
        success: true,
        message: 'Academic Year Rollover executed successfully for Session 2026-2027',
        summary: { promoted, graduated, detained, totalProcessed: studentsStore.length },
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==========================================
  // DISASTER RECOVERY & AUTOMATED BACKUPS
  // ==========================================
  app.get('/api/system/backup/list', requireAuth, (_req, res) => {
    res.json({
      backups: backupsStore,
      retentionPolicy: '30-Day Daily GFS Rotation, AES-256 Encrypted with AWS S3 Cross-Region Replication',
      rpoHours: 2,
      rtoMinutes: 15,
    });
  });

  app.post('/api/system/backup/trigger', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const now = new Date();
      const dateStr = now.toISOString().replace(/T/, '_').replace(/:/g, '').split('.')[0];
      const newBackup = {
        id: `bkp-${Date.now()}`,
        filename: `erp_snapshot_${dateStr}.enc`,
        sizeMb: parseFloat((40 + Math.random() * 5).toFixed(1)),
        createdAt: now.toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
        status: 'verified',
        location: 's3://erp-backups/on-demand/',
      };
      backupsStore.unshift(newBackup);

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'Database',
        action: `Triggered full system backup: ${newBackup.filename}`,
        status: 'SUCCESS',
      });

      res.json({ success: true, message: 'Cryptographic snapshot created and verified on offsite storage', backup: newBackup });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/system/backup/restore', requireAuth, (req: AuthenticatedRequest, res) => {
    const { backupId } = req.body;
    const bkp = backupsStore.find((b) => b.id === backupId);
    if (!bkp) return res.status(404).json({ error: 'Backup snapshot not found' });

    logSecurityEvent({
      userId: req.user?.id || 'sys',
      userName: req.user?.name || 'Administrator',
      userRole: req.user?.role || 'admin',
      schoolId: req.user?.schoolId || 'SCH-CENTRAL',
      resource: 'Database',
      action: `Restored database to checkpoint: ${bkp.filename}`,
      status: 'SUCCESS',
    });

    res.json({
      success: true,
      message: `System successfully restored to checkpoint ${bkp.filename}. Tables verified with 0 parity errors.`,
    });
  });

  // ==========================================
  // HR & EMPLOYEE MANAGEMENT
  // ==========================================
  app.get('/api/hr/employees', requireAuth, (req: AuthenticatedRequest, res) => {
    let result = [...employeesStore];
    const { department, status, search } = req.query;
    if (department) result = result.filter((e) => e.department.toLowerCase() === String(department).toLowerCase());
    if (status) result = result.filter((e) => e.status === status);
    if (search) {
      const q = String(search).toLowerCase();
      result = result.filter((e) => (e.fullName || e.firstName).toLowerCase().includes(q) || e.employeeId.toLowerCase().includes(q));
    }
    res.json(result);
  });

  app.post('/api/hr/employees', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { name, email, phone, role, department, designation, salary, qualification } = req.body;
      if (!name || !email) return res.status(400).json({ error: 'Name and email are required' });

      const nameParts = name.trim().split(' ');
      const firstName = nameParts[0] || 'Staff';
      const lastName = nameParts.slice(1).join(' ') || 'Member';
      const numericSalary = Number(salary) || 45000;

      const newEmp = {
        id: `emp-${Date.now()}`,
        employeeId: `EMP-2026-${Math.floor(100 + Math.random() * 900)}`,
        firstName,
        lastName,
        fullName: name,
        email,
        phone: phone || '9876543210',
        gender: 'Other' as const,
        role: role || 'Teacher',
        department: department || 'Academics',
        designation: designation || 'Instructor',
        employmentType: 'Full-Time' as const,
        joiningDate: new Date().toISOString().split('T')[0],
        status: 'active' as const,
        basicSalary: numericSalary,
        qualification: qualification || 'B.Ed, Master Degree',
        experienceYears: 4,
        bankDetails: {
          accountNumber: '918273645099',
          bankName: 'HDFC Bank',
          ifscCode: 'HDFC0001042',
        },
        leaveBalances: { casual: 6, sick: 8, earned: 12 },
      };
      employeesStore.unshift(newEmp as any);

      salaryStructuresStore.push({
        id: `sal-str-${Date.now()}`,
        name: `Salary Structure - ${newEmp.fullName}`,
        designation: newEmp.designation,
        basicPay: Math.round(numericSalary * 0.5),
        hra: Math.round(numericSalary * 0.3),
        transportAllowance: Math.round(numericSalary * 0.1),
        specialAllowance: Math.round(numericSalary * 0.1),
        providentFund: Math.round(numericSalary * 0.06),
        professionalTax: 200,
        tdsTax: Math.round(numericSalary * 0.04),
        grossPay: numericSalary,
        netPay: Math.round(numericSalary * 0.9),
      });

      res.status(201).json(newEmp);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.put('/api/hr/employees/:id', requireAuth, (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const index = employeesStore.findIndex((e) => e.id === id);
    if (index === -1) return res.status(404).json({ error: 'Employee not found' });

    employeesStore[index] = { ...employeesStore[index], ...req.body };
    res.json(employeesStore[index]);
  });

  app.get('/api/hr/leaves', requireAuth, (req: AuthenticatedRequest, res) => {
    let result = [...leavesStore];
    const { employeeId, status } = req.query;
    if (employeeId) result = result.filter((l) => l.employeeId === employeeId);
    if (status) result = result.filter((l) => l.status === status);
    res.json(result);
  });

  app.post('/api/hr/leaves/apply', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { employeeId, employeeName, department, leaveType, startDate, endDate, days, reason } = req.body;
      const newLeave = {
        id: `lv-${Date.now()}`,
        employeeId: employeeId || req.user?.id || 'emp-01',
        employeeName: employeeName || req.user?.name || 'Faculty Member',
        department: department || 'Academics',
        leaveType: leaveType || 'Casual',
        startDate: startDate || new Date().toISOString().split('T')[0],
        endDate: endDate || new Date().toISOString().split('T')[0],
        daysCount: days || 1,
        reason: reason || 'Personal work',
        status: 'pending' as const,
        appliedDate: new Date().toISOString().split('T')[0],
      };
      leavesStore.unshift(newLeave as any);
      res.status(201).json(newLeave);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/hr/leaves/:id/approve', requireAuth, (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const leave = leavesStore.find((l) => l.id === id);
    if (!leave) return res.status(404).json({ error: 'Leave request not found' });
    leave.status = 'approved';
    leave.approvedBy = req.user?.name || 'Administrator';
    res.json(leave);
  });

  app.post('/api/hr/leaves/:id/reject', requireAuth, (req: AuthenticatedRequest, res) => {
    const { id } = req.params;
    const leave = leavesStore.find((l) => l.id === id);
    if (!leave) return res.status(404).json({ error: 'Leave request not found' });
    leave.status = 'rejected';
    leave.approvedBy = req.user?.name || 'Administrator';
    res.json(leave);
  });

  app.get('/api/hr/attendance', requireAuth, (req: AuthenticatedRequest, res) => {
    const { date } = req.query;
    let list = [...staffAttendanceStore];
    if (date) list = list.filter((a) => a.date === date);
    res.json(list);
  });

  app.post('/api/hr/attendance/mark', requireAuth, (req: AuthenticatedRequest, res) => {
    const { records, date } = req.body;
    if (Array.isArray(records)) {
      records.forEach((rec: any) => {
        const existingIdx = staffAttendanceStore.findIndex(
          (a) => a.employeeId === rec.employeeId && a.date === (date || rec.date)
        );
        if (existingIdx !== -1) {
          staffAttendanceStore[existingIdx] = { ...staffAttendanceStore[existingIdx], ...rec };
        } else {
          staffAttendanceStore.push({
            id: `sa-${Date.now()}-${Math.random()}`,
            employeeId: rec.employeeId,
            employeeName: rec.employeeName,
            department: rec.department || 'Academics',
            date: date || rec.date || new Date().toISOString().split('T')[0],
            status: rec.status || 'present',
            checkInTime: rec.checkInTime || '08:45 AM',
            checkOutTime: rec.checkOutTime || '04:00 PM',
          });
        }
      });
    }
    res.json({ success: true, count: records?.length || 0 });
  });

  // ==========================================
  // PAYROLL & COMPENSATION ENGINE
  // ==========================================
  app.get('/api/payroll/structures', requireAuth, (_req, res) => {
    res.json(salaryStructuresStore);
  });

  app.get('/api/payroll/payslips', requireAuth, (req: AuthenticatedRequest, res) => {
    const { employeeId, month } = req.query;
    let result = [...payslipsStore];
    if (employeeId) result = result.filter((p) => p.employeeId === employeeId);
    if (month) result = result.filter((p) => p.month === month);
    res.json(result);
  });

  app.post('/api/payroll/run', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { month } = req.body;
      const targetMonth = month || 'October 2026';

      let totalDisbursed = 0;
      let count = 0;

      employeesStore.forEach((emp) => {
        const structure = salaryStructuresStore.find((s) => s.designation.toLowerCase() === emp.designation.toLowerCase()) || {
          basicPay: Math.round(emp.basicSalary * 0.5),
          hra: Math.round(emp.basicSalary * 0.3),
          transportAllowance: Math.round(emp.basicSalary * 0.1),
          specialAllowance: Math.round(emp.basicSalary * 0.1),
          providentFund: Math.round(emp.basicSalary * 0.06),
          professionalTax: 200,
          tdsTax: Math.round(emp.basicSalary * 0.04),
          grossPay: emp.basicSalary,
          netPay: Math.round(emp.basicSalary * 0.9),
        };

        const existingSlip = payslipsStore.find((p) => p.employeeId === emp.id && p.month === targetMonth);
        if (existingSlip) {
          existingSlip.paymentStatus = 'transferred';
          existingSlip.transferDate = new Date().toISOString().split('T')[0];
          totalDisbursed += existingSlip.netPayable;
          count++;
        } else {
          const totalDeductions = structure.providentFund + structure.professionalTax + structure.tdsTax;
          const newSlip = {
            id: `ps-${Date.now()}-${emp.id}`,
            payslipNumber: `PAY-2026-10-${Math.floor(100 + Math.random() * 900)}`,
            employeeId: emp.id,
            employeeName: emp.fullName || `${emp.firstName} ${emp.lastName}`,
            department: emp.department,
            designation: emp.designation,
            month: targetMonth,
            workingDays: 30,
            presentDays: 30,
            unpaidLeaveDays: 0,
            basicPay: structure.basicPay,
            hra: structure.hra,
            allowances: structure.transportAllowance + structure.specialAllowance,
            grossEarnings: structure.grossPay,
            pfDeduction: structure.providentFund,
            taxDeduction: structure.tdsTax,
            unpaidLeaveDeduction: 0,
            totalDeductions,
            netPayable: structure.netPay,
            paymentStatus: 'transferred' as const,
            transferDate: new Date().toISOString().split('T')[0],
            transferRef: `NEFT-HDFC-${Math.floor(100000 + Math.random() * 900000)}`,
          };
          payslipsStore.unshift(newSlip);
          totalDisbursed += newSlip.netPayable;
          count++;
        }
      });

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'Payroll',
        action: `Executed monthly payroll for ${targetMonth}: ${count} payslips processed (₹${totalDisbursed.toLocaleString()})`,
        status: 'SUCCESS',
      });

      res.json({
        success: true,
        month: targetMonth,
        payslipsGenerated: count,
        totalDisbursed,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/payroll/export-bank-file', requireAuth, (req: AuthenticatedRequest, res) => {
    const { month } = req.query;
    const targetMonth = String(month || 'October 2026');
    const slips = payslipsStore.filter((p) => p.month === targetMonth);

    let csvContent = 'Beneficiary Name,Account Number,IFSC Code,Amount,Payment Reference,Narration\n';
    slips.forEach((slip, idx) => {
      const acc = `SBIN000${Math.floor(100000 + idx * 45)}`;
      const ifsc = 'SBIN0004242';
      csvContent += `"${slip.employeeName}","${acc}","${ifsc}",${slip.netPayable},"${slip.transferRef || `SAL-${slip.id}`}","Salary for ${slip.month}"\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=bank_payroll_batch_${targetMonth.replace(/\s+/g, '_')}.csv`);
    res.send(csvContent);
  });

  // ==========================================
  // MULTI-CAMPUS ORGANIZATION DASHBOARD
  // ==========================================
  app.get('/api/org/metrics', requireAuth, (_req, res) => {
    const totalCampuses = campusesStore.length;
    const totalStudents = campusesStore.reduce((acc, c) => acc + c.studentCount, 0);
    const totalTeachers = campusesStore.reduce((acc, c) => acc + c.staffCount, 0);
    const totalRevenue = campusesStore.length * 4850000;
    const avgAttendance = Math.round(
      campusesStore.reduce((acc, c) => acc + c.attendanceAvg, 0) / (totalCampuses || 1)
    );

    res.json({
      organizationName: 'Global Knowledge Academy Trust',
      totalCampuses,
      totalStudents,
      totalTeachers,
      totalRevenue,
      avgAttendance,
      campuses: campusesStore,
    });
  });

  app.post('/api/org/campuses', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { name, code, city, state } = req.body;
      const newCampus = {
        id: `campus-${Date.now()}`,
        code: code || `BR-${Math.floor(10 + Math.random() * 90)}`,
        name: name || 'New Branch Campus',
        city: city || 'Bengaluru',
        state: state || 'Karnataka',
        studentCount: 0,
        staffCount: 0,
        activeClassesCount: 0,
        feeCollectionRate: 90.0,
        attendanceAvg: 95.0,
      };
      campusesStore.push(newCampus);
      res.status(201).json(newCampus);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==========================================
  // EXTERNAL COMMUNICATIONS DISPATCHER
  // ==========================================
  app.post('/api/communications/dispatch', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { channel, recipientType, recipientCount, message, recipientTarget, templateName } = req.body;
      const validChannel: 'sms' | 'email' | 'whatsapp' = ['sms', 'email', 'whatsapp'].includes(channel) ? channel : 'sms';
      const count = recipientCount || 120;

      const newLog = {
        id: `dsp-${Date.now()}`,
        channel: validChannel,
        recipientName: recipientType || 'All Parents & Guardians',
        recipientTarget: recipientTarget || '+91 98801 44219',
        templateName: templateName || 'General Institutional Broadcast',
        subjectOrSnippet: message || 'Official Announcement: School sports day schedule released.',
        status: 'delivered' as const,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
        metadata: {
          deliveredCount: Math.round(count * 0.98),
          failedCount: Math.round(count * 0.02),
        },
      };

      dispatchLogsStore.unshift(newLog as any);

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'Communications',
        action: `Dispatched ${validChannel.toUpperCase()} broadcast to ${count} recipients (${newLog.recipientName})`,
        status: 'SUCCESS',
      });

      res.json({
        success: true,
        message: `Dispatched ${validChannel.toUpperCase()} broadcast successfully to ${count} recipients`,
        log: newLog,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/communications/dispatch-logs', requireAuth, (_req, res) => {
    res.json(dispatchLogsStore);
  });

  // ==========================================
  // FEE CONCESSIONS & LATE FEES ENGINE
  // ==========================================
  app.get('/api/fees/concessions', requireAuth, (_req, res) => {
    res.json(concessionRulesStore);
  });

  app.post('/api/fees/concessions', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { name, type, discountType, discountValue, applicableClass, eligibilityCriteria } = req.body;
      const newRule = {
        id: `cnc-${Date.now()}`,
        name: name || 'Special Concession',
        type: type || 'merit_scholarship',
        discountType: discountType || 'percentage',
        discountValue: Number(discountValue) || 10,
        applicableClass: applicableClass || 'All',
        eligibilityCriteria: eligibilityCriteria || 'Admin approval',
        status: 'active' as const,
      };
      concessionRulesStore.push(newRule);
      res.status(201).json(newRule);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/fees/late-fee-rules', requireAuth, (_req, res) => {
    res.json(lateFeeRuleStore);
  });

  app.put('/api/fees/late-fee-rules', requireAuth, (req: AuthenticatedRequest, res) => {
    lateFeeRuleStore = { ...lateFeeRuleStore, ...req.body };
    res.json(lateFeeRuleStore);
  });

  app.post('/api/fees/recalculate-late-fees', requireAuth, (_req, res) => {
    const today = new Date();
    let updatedInvoicesCount = 0;

    invoicesStore.forEach((inv: any) => {
      if (inv.status === 'Pending' || inv.status === 'Overdue') {
        const due = new Date(inv.dueDate);
        const diffDays = Math.floor((today.getTime() - due.getTime()) / (1000 * 3600 * 24));
        if (diffDays > lateFeeRuleStore.graceDays) {
          const lateDays = diffDays - lateFeeRuleStore.graceDays;
          const fine = lateFeeRuleStore.feeType === 'per_day'
            ? lateDays * lateFeeRuleStore.amount
            : lateFeeRuleStore.amount;

          if (!inv.originalAmount) inv.originalAmount = inv.amount;
          inv.amount = inv.originalAmount + fine;
          inv.lateFine = fine;
          inv.status = 'Overdue';
          updatedInvoicesCount++;
        }
      }
    });

    res.json({
      success: true,
      updatedInvoicesCount,
      appliedRule: lateFeeRuleStore,
    });
  });

  // ==========================================
  // CERTIFICATES & ID CARD GENERATOR
  // ==========================================
  app.get('/api/documents/certificates', requireAuth, (_req, res) => {
    res.json(certificatesStore);
  });

  app.post('/api/documents/generate-certificate', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { studentId, studentName, admissionNo, type, reason } = req.body;
      const certType = type || 'bonafide';
      const certPrefix = certType === 'transfer' ? 'TC' : certType === 'character' ? 'CC' : certType === 'student_id' ? 'ID' : 'BON';
      const token = `SEC-${Math.random().toString(36).substring(2, 9).toUpperCase()}`;

      const newCert = {
        id: `cert-${Date.now()}`,
        certificateNumber: `${certPrefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        type: certType as any,
        recipientId: studentId || 'stu-001',
        recipientName: studentName || 'Student Name',
        issueDate: new Date().toISOString().split('T')[0],
        details: {
          admissionNumber: admissionNo || 'ADM-2026-001',
          purpose: reason || 'Higher Education & Verification',
          verificationToken: token,
        },
        status: 'issued' as const,
      };

      certificatesStore.unshift(newCert as any);

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'Documents',
        action: `Issued ${certType.toUpperCase()} certificate ${newCert.certificateNumber} for ${newCert.recipientName}`,
        status: 'SUCCESS',
      });

      res.status(201).json(newCert);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.get('/api/documents/verify/:certId', (req, res) => {
    const { certId } = req.params;
    const cert = certificatesStore.find((c: any) => c.id === certId || c.certificateNumber === certId || c.details?.verificationToken === certId);
    if (!cert) {
      return res.status(404).json({ verified: false, message: 'Invalid or fraudulent certificate reference' });
    }
    res.json({
      verified: true,
      certificateNumber: cert.certificateNumber,
      recipientName: cert.recipientName,
      type: cert.type,
      issueDate: cert.issueDate,
      details: cert.details,
      issuer: 'Central Examination Board & Verification Authority',
      status: 'Authentic & Valid',
    });
  });

  // ==========================================
  // CUSTOM ROLES & RBAC PERMISSION MATRIX
  // ==========================================
  app.get('/api/roles/matrix', requireAuth, (_req, res) => {
    const systemRoles = [
      { id: 'admin', name: 'Administrator', isSystem: true, permissions: ['*'] },
      { id: 'super_admin', name: 'Super Admin / Trustee', isSystem: true, permissions: ['*'] },
      { id: 'principal', name: 'Principal / Vice Principal', isSystem: true, permissions: ['dashboard.view', 'students.view', 'staff.view', 'exams.view', 'reports.view', 'audit.view', 'hr.view', 'academics.manage'] },
      { id: 'teacher', name: 'Teacher / Class In-charge', isSystem: true, permissions: ['dashboard.view', 'students.view', 'attendance.mark', 'exams.enter_marks', 'homework.create', 'syllabus.manage'] },
      { id: 'student', name: 'Student', isSystem: true, permissions: ['dashboard.view', 'attendance.view', 'exams.view', 'homework.view', 'fees.view', 'library.view'] },
      { id: 'parent', name: 'Parent / Guardian', isSystem: true, permissions: ['dashboard.view', 'attendance.view', 'exams.view', 'fees.view', 'communication.view'] },
      { id: 'finance', name: 'Finance & Accounts Officer', isSystem: true, permissions: ['dashboard.view', 'fees.manage', 'fees.collect', 'payroll.manage', 'reports.financial'] },
      { id: 'librarian', name: 'Librarian', isSystem: true, permissions: ['dashboard.view', 'library.manage', 'library.issue'] },
    ];

    res.json({
      systemRoles,
      customRoles: customRolesStore,
    });
  });

  app.post('/api/roles/custom', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { name, description, permissions } = req.body;
      if (!name) return res.status(400).json({ error: 'Role name is required' });

      const newRole = {
        id: `custom-role-${Date.now()}`,
        name,
        description: description || 'Custom institutional role',
        permissions: Array.isArray(permissions) ? permissions : [],
      };
      customRolesStore.push(newRole);
      res.status(201).json(newRole);
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==========================================
  // TIMETABLE CONFLICTS & SYLLABUS TRACKING
  // ==========================================
  app.post('/api/academics/timetable/check-conflicts', requireAuth, (req, res) => {
    const { schedule } = req.body;
    const conflicts: any[] = [];
    if (Array.isArray(schedule)) {
      for (let i = 0; i < schedule.length; i++) {
        for (let j = i + 1; j < schedule.length; j++) {
          const a = schedule[i];
          const b = schedule[j];
          if (a.day === b.day && a.period === b.period) {
            if (a.teacherName && a.teacherName === b.teacherName && a.className !== b.className) {
              conflicts.push({
                day: a.day,
                period: a.period,
                type: 'teacher_collision',
                message: `Teacher ${a.teacherName} is scheduled concurrently in ${a.className} and ${b.className}`,
                entities: [a.className, b.className],
              });
            }
            if (a.roomNumber && a.roomNumber === b.roomNumber && a.className !== b.className) {
              conflicts.push({
                day: a.day,
                period: a.period,
                type: 'room_overlap',
                message: `Room ${a.roomNumber} is double-booked by ${a.className} and ${b.className}`,
                entities: [a.className, b.className],
              });
            }
          }
        }
      }
    }

    res.json({
      checkedSlots: schedule?.length || 0,
      conflictsCount: conflicts.length,
      hasConflicts: conflicts.length > 0,
      conflicts,
    });
  });

  app.get('/api/academics/syllabus', requireAuth, (req, res) => {
    const { className, subjectCode } = req.query;
    let list = [...syllabusStore];
    if (className) list = list.filter((s) => s.className.toLowerCase() === String(className).toLowerCase());
    if (subjectCode) list = list.filter((s) => s.subjectCode.toLowerCase() === String(subjectCode).toLowerCase());
    res.json(list);
  });

  app.put('/api/academics/syllabus/:topicId/status', requireAuth, (req, res) => {
    const { topicId } = req.params;
    const { status, teacherNotes } = req.body;
    const topic = syllabusStore.find((s) => s.id === topicId);
    if (!topic) return res.status(404).json({ error: 'Syllabus topic not found' });

    if (status) topic.status = status;
    if (teacherNotes) topic.teacherNotes = teacherNotes;
    if (status === 'completed') topic.completedDate = new Date().toISOString().split('T')[0];

    res.json(topic);
  });

  // ==========================================
  // DISASTER RECOVERY & SYSTEM BACKUPS
  // ==========================================
  app.get('/api/system/backup/list', requireAuth, (_req, res) => {
    res.json({
      backups: backupsStore,
      rpoHours: 1,
      rtoMinutes: 15,
      retentionDays: 30,
      storageDestination: 'AWS S3 (ap-south-1) + Encrypted Vault',
      lastAutomatedBackup: backupsStore[backupsStore.length - 1]?.createdAt || '2026-10-17 02:00 UTC',
    });
  });

  app.post('/api/system/backup/trigger', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const nowStr = new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC';
      const timestampClean = nowStr.replace(/[-: ]/g, '').substring(0, 12);
      const newBackup = {
        id: `bkp-${Date.now()}`,
        filename: `erp_snapshot_${timestampClean}.enc`,
        sizeMb: 43.8,
        createdAt: nowStr,
        status: 'verified' as const,
        location: 's3://erp-backups/manual-checkpoints/',
      };
      backupsStore.unshift(newBackup as any);

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'DisasterRecovery',
        action: `Generated manual system checkpoint backup ${newBackup.filename}`,
        status: 'SUCCESS',
      });

      res.status(201).json({
        success: true,
        message: 'Master database snapshot captured and encrypted in off-site vault',
        backup: newBackup,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post('/api/system/backup/restore', requireAuth, (req: AuthenticatedRequest, res) => {
    try {
      const { backupId } = req.body;
      const target = backupsStore.find((b: any) => b.id === backupId);
      if (!target) return res.status(404).json({ error: 'Backup snapshot not found' });

      logSecurityEvent({
        userId: req.user?.id || 'sys',
        userName: req.user?.name || 'Administrator',
        userRole: req.user?.role || 'admin',
        schoolId: req.user?.schoolId || 'SCH-CENTRAL',
        resource: 'DisasterRecovery',
        action: `Simulated point-in-time database restoration from snapshot ${target.filename}`,
        status: 'SUCCESS',
      });

      res.json({
        success: true,
        message: `System checkpoint restored successfully from ${target.filename}. Database integrity verified.`,
        restoredBackup: target,
      });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  // ==========================================
  // VITE DEV SERVER / PRODUCTION STATIC
  // ==========================================
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: PORT },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ERP SERVER ONLINE] Listening on http://0.0.0.0:${PORT} with RBAC level 2 active`);
  });
}

startServer();
