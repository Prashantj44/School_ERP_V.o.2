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

// Mutable in-memory state stores for resilient fallback
let studentsStore = [...INITIAL_STUDENTS];
let invoicesStore = [...INITIAL_INVOICES];
let receiptsStore = [...INITIAL_RECEIPTS];
let bookIssuesStore = [...INITIAL_BOOK_ISSUES];
let announcementsStore = [...INITIAL_ANNOUNCEMENTS];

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
