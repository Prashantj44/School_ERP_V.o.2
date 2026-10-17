export type UserRole =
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

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleTitle: string;
  avatarUrl?: string;
  phone?: string;
  department?: string;
  campusId: string;
  academicYear: string;
  children?: {
    id: string;
    name: string;
    className: string;
    section: string;
    admissionNumber: string;
    avatarUrl?: string;
  }[];
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'leave' | 'half_day';
export type FeePaymentStatus = 'paid' | 'pending' | 'overdue' | 'partially_paid';
export type AdmissionStage =
  | 'inquiry'
  | 'application'
  | 'verification'
  | 'interview_test'
  | 'approval'
  | 'admission'
  | 'enrollment';

export interface Student {
  id: string;
  admissionId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  gender: 'Male' | 'Female' | 'Other';
  dob: string;
  bloodGroup: string;
  className: string;
  section: string;
  rollNumber: string;
  admissionDate: string;
  avatarUrl?: string;
  parent: {
    name: string;
    relation: string;
    phone: string;
    email: string;
    occupation: string;
  };
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
  };
  attendancePercentage: number;
  feeStatus: FeePaymentStatus;
  status: 'active' | 'inactive' | 'suspended' | 'alumni';
  emergencyContact: string;
  transportOpted: boolean;
  busRoute?: string;
  hostelResident: boolean;
}

export interface AcademicClass {
  id: string;
  name: string;
  numericLevel: number;
  sections: string[];
  classTeacher: string;
  totalStudents: number;
  capacity: number;
  roomNumber: string;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  department: string;
  credits: number;
  type: 'Core' | 'Elective' | 'Practical';
  teacherName: string;
  classNames: string[];
}

export interface TimetableSlot {
  id: string;
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday';
  periodNumber: number;
  timeRange: string;
  subjectName: string;
  subjectCode: string;
  teacherName: string;
  className: string;
  section: string;
  roomNumber: string;
}

export interface Assignment {
  id: string;
  title: string;
  subject: string;
  className: string;
  section: string;
  teacherName: string;
  assignedDate: string;
  dueDate: string;
  totalMarks: number;
  submissionsCount: number;
  totalStudents: number;
  status: 'active' | 'closed' | 'evaluating';
  description: string;
}

export interface Exam {
  id: string;
  name: string;
  term: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  status: 'scheduled' | 'ongoing' | 'evaluating' | 'published';
  classesApplicable: string[];
  totalSubjects: number;
}

export interface MarkEntry {
  studentId: string;
  admissionId: string;
  studentName: string;
  rollNo: string;
  subject: string;
  examId: string;
  maxMarks: number;
  marksObtained: number;
  isAbsent: boolean;
  grade: string;
  remarks: string;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  admissionId: string;
  className: string;
  term: string;
  dueDate: string;
  issueDate: string;
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  status: FeePaymentStatus;
  items: {
    description: string;
    amount: number;
  }[];
}

export interface PaymentReceipt {
  id: string;
  receiptNumber: string;
  invoiceNumber: string;
  studentName: string;
  admissionId: string;
  className: string;
  paymentDate: string;
  paymentMethod: 'UPI' | 'Credit Card' | 'Net Banking' | 'Cash' | 'Cheque';
  transactionReference: string;
  amountPaid: number;
  collectedBy: string;
}

export interface Book {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category: string;
  edition: string;
  copiesTotal: number;
  copiesAvailable: number;
  shelfLocation: string;
  status: 'available' | 'reserved' | 'low_stock' | 'out_of_stock';
}

export interface BookIssue {
  id: string;
  bookId: string;
  bookTitle: string;
  memberId: string;
  memberName: string;
  memberRole: 'student' | 'teacher' | 'staff';
  issueDate: string;
  dueDate: string;
  returnDate?: string;
  fineAmount: number;
  status: 'issued' | 'returned' | 'overdue';
}

export interface Vehicle {
  id: string;
  registrationNumber: string;
  vehicleType: 'Bus' | 'Mini-Bus' | 'Van';
  capacity: number;
  driverName: string;
  driverPhone: string;
  assistantName: string;
  fuelType: 'Diesel' | 'EV' | 'CNG';
  status: 'active' | 'maintenance' | 'idle';
  currentSpeed?: number;
  lastUpdatedLocation: string;
  routeId: string;
  routeName: string;
}

export interface TransportRoute {
  id: string;
  code: string;
  name: string;
  stopsCount: number;
  totalStudentsAssigned: number;
  startPoint: string;
  endPoint: string;
  morningPickupTime: string;
  eveningDropTime: string;
  vehicleReg: string;
  status: 'on_schedule' | 'delayed' | 'completed';
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: 'Stationery' | 'Laboratory' | 'IT Equipment' | 'Sports' | 'Furniture' | 'Uniforms';
  unit: string;
  currentStock: number;
  reorderLevel: number;
  unitPrice: number;
  warehouseLocation: string;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

export interface AdmissionCandidate {
  id: string;
  applicationNumber: string;
  applicantName: string;
  applyingClass: string;
  parentName: string;
  contactNumber: string;
  email: string;
  submissionDate: string;
  stage: AdmissionStage;
  testScore?: number;
  interviewStatus?: 'pending' | 'passed' | 'review' | 'rejected';
  feePaid: boolean;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  publishedAt: string;
  authorName: string;
  authorRole: string;
  targetAudience: ('All' | 'Teachers' | 'Students' | 'Parents' | 'Staff')[];
  priority: 'normal' | 'important' | 'urgent';
  attachmentName?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'academic' | 'attendance' | 'finance' | 'announcements' | 'system';
  timestamp: string;
  isRead: boolean;
  actionUrl?: string;
}

export interface AuditLogItem {
  id: string;
  userName: string;
  userRole: string;
  action: string;
  module: string;
  ipAddress: string;
  timestamp: string;
  status: 'success' | 'warning' | 'failed';
  details: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  icon: string;
  badge?: string | number;
  allowedRoles: UserRole[];
  group?: 'main' | 'academic' | 'operations' | 'finance' | 'system';
}

export interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  category:
    | 'Students'
    | 'Parents'
    | 'Teachers'
    | 'Staff'
    | 'Classes'
    | 'Fees'
    | 'Books'
    | 'Vehicles'
    | 'Documents'
    | 'Announcements'
    | 'Navigation';
  metadata?: string;
  targetView: string;
  param?: string;
}

// ==========================================
// HR, LEAVE & EMPLOYEE MASTER INTERFACES
// ==========================================
export interface Employee {
  id: string;
  employeeId: string; // e.g. EMP-2023-0012
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  department: string;
  designation: string;
  employmentType: 'Full-Time' | 'Contract' | 'Probation' | 'Visiting';
  joiningDate: string;
  status: 'active' | 'on_leave' | 'resigned' | 'terminated' | 'retired';
  qualification: string;
  experienceYears: number;
  basicSalary: number;
  bankDetails: {
    accountNumber: string;
    bankName: string;
    ifscCode: string;
  };
  leaveBalances: {
    casual: number;
    sick: number;
    earned: number;
  };
  avatarUrl?: string;
}

export interface LeaveApplication {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  leaveType: 'Casual' | 'Sick' | 'Earned' | 'Maternity' | 'Unpaid';
  startDate: string;
  endDate: string;
  daysCount: number;
  reason: string;
  appliedDate: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  rejectionReason?: string;
}

export interface StaffAttendanceRecord {
  id: string;
  employeeId: string;
  employeeName: string;
  department: string;
  date: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: 'present' | 'absent' | 'on_leave' | 'half_day';
  remarks?: string;
}

// ==========================================
// PAYROLL & SALARY STRUCTURE INTERFACES
// ==========================================
export interface SalaryStructure {
  id: string;
  name: string;
  designation: string;
  basicPay: number;
  hra: number;
  transportAllowance: number;
  specialAllowance: number;
  providentFund: number;
  professionalTax: number;
  tdsTax: number;
  grossPay: number;
  netPay: number;
}

export interface PayslipRecord {
  id: string;
  payslipNumber: string; // PAY-2026-10-004
  employeeId: string;
  employeeName: string;
  department: string;
  designation: string;
  month: string; // e.g. "October 2026"
  workingDays: number;
  presentDays: number;
  unpaidLeaveDays: number;
  basicPay: number;
  hra: number;
  allowances: number;
  grossEarnings: number;
  pfDeduction: number;
  taxDeduction: number;
  unpaidLeaveDeduction: number;
  totalDeductions: number;
  netPayable: number;
  paymentStatus: 'pending' | 'processed' | 'transferred';
  transferDate?: string;
  transferRef?: string;
}

// ==========================================
// CERTIFICATES & ID CARD INTERFACES
// ==========================================
export interface CertificateRecord {
  id: string;
  certificateNumber: string; // CERT-2026-0812
  type: 'bonafide' | 'transfer' | 'character' | 'student_id' | 'staff_id';
  recipientId: string;
  recipientName: string;
  issueDate: string;
  details: Record<string, any>;
  status: 'issued' | 'revoked';
}

// ==========================================
// MULTI-CHANNEL EXTERNAL DISPATCH INTERFACES
// ==========================================
export interface DispatchLog {
  id: string;
  channel: 'email' | 'sms' | 'whatsapp';
  recipientName: string;
  recipientTarget: string; // email address or phone number
  templateName: string;
  subjectOrSnippet: string;
  status: 'delivered' | 'sent' | 'failed';
  timestamp: string;
  metadata?: Record<string, any>;
}

// ==========================================
// SYLLABUS & TIMETABLE CONFLICT INTERFACES
// ==========================================
export interface SyllabusTopic {
  id: string;
  subjectCode: string;
  className: string;
  unitNumber: number;
  unitName: string;
  topicName: string;
  estimatedHours: number;
  status: 'not_started' | 'in_progress' | 'completed';
  teacherNotes?: string;
  completedDate?: string;
}

export interface TimetableConflict {
  id: string;
  type: 'teacher_double_booked' | 'room_occupied' | 'capacity_exceeded';
  dayOfWeek: string;
  periodNumber: number;
  description: string;
  involvedEntities: string[];
  severity: 'error' | 'warning';
}

// ==========================================
// CONCESSIONS & FINANCIAL RULES INTERFACES
// ==========================================
export interface FeeConcessionRule {
  id: string;
  name: string;
  type: 'sibling_discount' | 'staff_child' | 'merit_scholarship' | 'hardship_waiver';
  discountType: 'percentage' | 'fixed_amount';
  discountValue: number;
  applicableClass?: string;
  eligibilityCriteria: string;
  status: 'active' | 'inactive';
}

export interface LateFeeRule {
  graceDays: number;
  feeType: 'flat' | 'per_day';
  amount: number;
  isEnabled: boolean;
}
