import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { DEMO_USERS } from '../../services/mockData';
import {
  Shield,
  Lock,
  Mail,
  KeyRound,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Calendar,
  Sparkles,
  HelpCircle,
  Smartphone,
  School,
  Globe,
  Compass,
  GraduationCap,
  Users,
  HeartHandshake,
  Check,
  RefreshCw,
  X,
} from 'lucide-react';
import { EducationalIllustration } from '../common/EducationalIllustration';
import { ThemeToggle } from '../common/ThemeToggle';

// 5 Dedicated Login Portals
type LoginPortal = 'student' | 'teacher' | 'parent' | 'principal' | 'other';

const DEFAULT_PASSWORDS: Record<LoginPortal, string> = {
  student: 'Student@2026',
  teacher: 'Faculty@2026',
  parent: 'Parent@2026',
  principal: 'Executive@2026',
  other: 'Admin@2026',
};

export const LoginPage: React.FC = () => {
  const { login, theme, addToast } = useAuth();

  const [selectedPortal, setSelectedPortal] = useState<LoginPortal>('student');

  // Form states initialized for the student portal by default
  const [identifier, setIdentifier] = useState('rahul.sharma@student.erp.internal');
  const [password, setPassword] = useState('Student@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedCampus, setSelectedCampus] = useState('Central Campus - Main Wing');
  const [selectedAcademicYear, setSelectedAcademicYear] = useState('2025-2026');
  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [rememberMe, setRememberMe] = useState(true);
  const [enable2FA, setEnable2FA] = useState(false);

  // 2FA Verification step
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [otpCode, setOtpCode] = useState(['', '', '', '', '', '']);
  const [pendingLoginRole, setPendingLoginRole] = useState<UserRole>('student');

  // Professional Multi-Step Forgot Password
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotStep, setForgotStep] = useState<'lookup' | 'otp' | 'reset' | 'success'>('lookup');
  const [forgotRole, setForgotRole] = useState<UserRole>('student');
  const [forgotEmail, setForgotEmail] = useState('rahul.sharma@student.erp.internal');
  const [forgotOtp, setForgotOtp] = useState(['', '', '', '', '', '']);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [otpTimer, setOtpTimer] = useState(60);

  // Help modal
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Loading indicator for sign-in action
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Switch active portal
  const handleSelectPortal = (portal: LoginPortal) => {
    setSelectedPortal(portal);
    setShowPassword(false);

    if (portal === 'student') {
      setSelectedRole('student');
      setIdentifier('rahul.sharma@student.erp.internal');
      setPassword(DEFAULT_PASSWORDS.student);
    } else if (portal === 'teacher') {
      setSelectedRole('teacher');
      setIdentifier('rajesh.nair@erp.internal');
      setPassword(DEFAULT_PASSWORDS.teacher);
    } else if (portal === 'parent') {
      setSelectedRole('parent');
      setIdentifier('suresh.sharma@gmail.com');
      setPassword(DEFAULT_PASSWORDS.parent);
    } else if (portal === 'principal') {
      setSelectedRole('principal');
      setIdentifier('eleanor.vance@erp.internal');
      setPassword(DEFAULT_PASSWORDS.principal);
    } else {
      setSelectedRole('admin');
      setIdentifier('alexander.wright@erp.internal');
      setPassword(DEFAULT_PASSWORDS.other);
    }
  };

  const handleQuickLogin = (role: UserRole) => {
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      login(role, {
        campus: selectedCampus,
        academicYear: selectedAcademicYear,
      });
    }, 400);
  };

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (enable2FA) {
      setPendingLoginRole(selectedRole);
      setShow2FAModal(true);
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      login(selectedRole, {
        email: identifier,
        campus: selectedCampus,
        academicYear: selectedAcademicYear,
      });
    }, 450);
  };

  const handleComplete2FA = (e: React.FormEvent) => {
    e.preventDefault();
    setShow2FAModal(false);
    login(pendingLoginRole, {
      email: identifier,
      campus: selectedCampus,
      academicYear: selectedAcademicYear,
    });
  };

  const handleFillDemo2FACode = () => {
    setOtpCode(['4', '8', '2', '9', '1', '0']);
  };

  // Open Forgot Password initialized to current portal
  const openForgotPassword = () => {
    setForgotRole(selectedRole);
    setForgotEmail(identifier);
    setForgotStep('lookup');
    setForgotOtp(['', '', '', '', '', '']);
    setNewPassword('');
    setConfirmPassword('');
    setOtpTimer(60);
    setShowForgotPasswordModal(true);
  };

  // Timer countdown for Forgot Password OTP
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (showForgotPasswordModal && forgotStep === 'otp' && otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [showForgotPasswordModal, forgotStep, otpTimer]);

  const handleForgotLookupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotStep('otp');
    setOtpTimer(60);
    addToast('OTP Dispatched', `A 6-digit recovery passcode was dispatched to ${forgotEmail}`, 'info');
  };

  const handleFillDemoForgotOtp = () => {
    setForgotOtp(['7', '4', '2', '9', '1', '8']);
  };

  const handleForgotOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setForgotStep('reset');
  };

  // Password validation checks
  const hasMinLength = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const hasSpecial = /[^A-Za-z0-9]/.test(newPassword);
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword;
  const isPasswordValid = hasMinLength && hasUppercase && hasNumber && hasSpecial && passwordsMatch;

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPasswordValid) return;

    // Update password in login state
    setPassword(newPassword);
    setForgotStep('success');
    addToast('Password Updated', 'Your security credentials were updated successfully.', 'success');
  };

  const handleFinishPasswordResetAndLogin = () => {
    setShowForgotPasswordModal(false);
    login(forgotRole, {
      email: forgotEmail,
      campus: selectedCampus,
      academicYear: selectedAcademicYear,
    });
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-900 flex flex-col justify-between text-slate-900 dark:text-slate-100 relative selection:bg-blue-600 selection:text-white antialiased transition-colors duration-200">
      {/* Top Header Bar */}
      <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/90 backdrop-blur-md px-4 sm:px-8 py-3.5 flex items-center justify-between z-10 transition-colors">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white font-black text-sm tracking-tight shadow-md shadow-blue-600/20">
            ERP
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 dark:text-white text-sm tracking-tight">
                ERP Management Suite
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              Multi-Campus Academic & Administrative Operating System
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* Help button */}
          <button
            id="btn-login-support"
            type="button"
            onClick={() => setShowHelpModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700/80 border border-slate-200 dark:border-slate-700/60 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Support</span>
          </button>

          {/* Theme Switcher Toggle */}
          <ThemeToggle showLabel className="border border-slate-200 dark:border-slate-700/60 bg-slate-100 dark:bg-slate-800" />
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex items-center justify-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left Hero & Accreditation Panel (Visible on lg+) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-between space-y-8 pr-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/80 border border-blue-200 dark:border-blue-800/80 text-blue-700 dark:text-blue-300 text-xs font-semibold mb-4">
                <Shield className="w-3.5 h-3.5" />
                <span>Zero-Trust Enterprise Access</span>
              </div>
              
              <h1 className="text-3xl xl:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                Dedicated Academic & Administrative Portals
              </h1>
              
              <p className="mt-3 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Seamless sovereign access tailored for students, teaching faculty, parents & guardians, institutional leadership, and campus operations.
              </p>
            </div>

            {/* Dynamic Educational Illustration responding to active portal */}
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50 backdrop-blur-xs flex flex-col items-center shadow-xs dark:shadow-none">
              <EducationalIllustration
                type={
                  selectedPortal === 'student'
                    ? 'student'
                    : selectedPortal === 'teacher'
                    ? 'teacher'
                    : selectedPortal === 'parent'
                    ? 'parent'
                    : selectedPortal === 'principal'
                    ? 'principal'
                    : 'campus'
                }
                className="h-44 w-full"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 font-medium text-center">
                {selectedPortal === 'student' && 'Class 10-A Student Study Desk, Timetable & Homework Tracker'}
                {selectedPortal === 'teacher' && 'Classroom Pedagogy & Term Gradebook Management'}
                {selectedPortal === 'parent' && 'Parent 360: Child Attendance, Bus GPS & Tuition Tracking'}
                {selectedPortal === 'principal' && 'Directorate Governance & Institutional Telemetry'}
                {selectedPortal === 'other' && 'Campus Central Operations & Systems Administration'}
              </p>
            </div>

            {/* Architecture Highlights */}
            <div className="space-y-3.5">
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-start gap-3 shadow-xs dark:shadow-none">
                <div className="p-2 rounded-lg bg-sky-50 dark:bg-sky-600/10 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-500/20 shrink-0">
                  <Compass className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Unified Role-Based Workspace</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Intuitive single-pane control engineered for seamless daily operations across academic and administrative teams.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex items-start gap-3 shadow-xs dark:shadow-none">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-600/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/20 shrink-0">
                  <Globe className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white">Multi-Campus Cloud Synchronized</h4>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Instant cross-campus synchronization for rosters, examinations, fee collection, and institutional communications.
                  </p>
                </div>
              </div>
            </div>

            {/* Security Badges */}
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span>TLS 1.3 Strict</span>
              </span>
              <span>•</span>
              <span>ISO 27001</span>
              <span>•</span>
              <span>SOC 2 Type II</span>
              <span>•</span>
              <span>FERPA Compliant</span>
            </div>
          </div>

          {/* Right Card / Authentication Portals */}
          <div className="lg:col-span-7 w-full max-w-xl mx-auto">
            <div className="bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/90 rounded-2xl p-6 sm:p-8 shadow-xl dark:shadow-2xl backdrop-blur-xl transition-colors">
              
              {/* Header */}
              <div className="flex items-start justify-between pb-5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
                    Select Your Login Portal
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Choose your institutional portal to sign in with your credentials or sample profile.
                  </p>
                </div>
                <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/50 text-blue-600 dark:text-blue-400">
                  <KeyRound className="w-5 h-5" />
                </div>
              </div>

              {/* Dedicated Portal Selection Tabs (5 Portals: Student, Teacher, Parent, Principal, Admin & Staff) */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-950/90 border border-slate-200 dark:border-slate-800 text-xs font-semibold">
                <button
                  id="tab-portal-student"
                  type="button"
                  onClick={() => handleSelectPortal('student')}
                  className={`py-2 px-1.5 rounded-lg transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer ${
                    selectedPortal === 'student'
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  <GraduationCap className="w-4 h-4 shrink-0" />
                  <span className="truncate text-[11px]">Student</span>
                </button>

                <button
                  id="tab-portal-teacher"
                  type="button"
                  onClick={() => handleSelectPortal('teacher')}
                  className={`py-2 px-1.5 rounded-lg transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer ${
                    selectedPortal === 'teacher'
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span className="truncate text-[11px]">Teacher</span>
                </button>

                <button
                  id="tab-portal-parent"
                  type="button"
                  onClick={() => handleSelectPortal('parent')}
                  className={`py-2 px-1.5 rounded-lg transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer ${
                    selectedPortal === 'parent'
                      ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  <HeartHandshake className="w-4 h-4 shrink-0" />
                  <span className="truncate text-[11px]">Parent</span>
                </button>

                <button
                  id="tab-portal-principal"
                  type="button"
                  onClick={() => handleSelectPortal('principal')}
                  className={`py-2 px-1.5 rounded-lg transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer ${
                    selectedPortal === 'principal'
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span className="truncate text-[11px]">Principal</span>
                </button>

                <button
                  id="tab-portal-other"
                  type="button"
                  onClick={() => handleSelectPortal('other')}
                  className={`py-2 px-1.5 rounded-lg transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer ${
                    selectedPortal === 'other'
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  <span className="truncate text-[11px]">Admin & Staff</span>
                </button>
              </div>

              {/* Campus & Academic Year Selection bar */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Academic Campus
                  </label>
                  <select
                    value={selectedCampus}
                    onChange={(e) => setSelectedCampus(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="Central Campus - Main Wing">Central Campus - Main Wing</option>
                    <option value="North Campus - Science Wing">North Campus - Science Wing</option>
                    <option value="South Campus - Sports Complex">South Campus - Sports Complex</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Session Cycle
                  </label>
                  <select
                    value={selectedAcademicYear}
                    onChange={(e) => setSelectedAcademicYear(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white text-xs focus:border-blue-500 focus:outline-hidden"
                  >
                    <option value="2025-2026">Academic Year 2025-2026 (Active)</option>
                    <option value="2024-2025">Academic Year 2024-2025 (Archived)</option>
                  </select>
                </div>
              </div>

              {/* ================= PORTAL 1: STUDENT PORTAL ================= */}
              {selectedPortal === 'student' && (
                <div className="mt-5 space-y-4">
                  <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
                    {/* Student Identifier */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Student Admission ID / Enrollment No. or Email *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-student-identifier"
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="e.g. ADM-2023-0104 or rahul.sharma@student.erp.internal"
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-sky-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Student Password / PIN */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Student Security PIN / Password *
                        </label>
                        <button
                          type="button"
                          onClick={openForgotPassword}
                          className="text-[11px] text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 hover:underline cursor-pointer"
                        >
                          Forgot PIN / Password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-student-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your student password"
                          className="w-full pl-9 pr-10 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-sky-500"
                        />
                        <button
                          type="button"
                          id="toggle-student-password"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          title={showPassword ? 'Hide password' : 'Show password'}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4 text-sky-600 dark:text-sky-400" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Checkboxes: Remember Me & 2FA */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-sky-600 focus:ring-sky-500"
                        />
                        <span>Remember student session</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer select-none text-sky-700 dark:text-sky-400">
                        <input
                          type="checkbox"
                          checked={enable2FA}
                          onChange={(e) => setEnable2FA(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-sky-600 focus:ring-sky-500"
                        />
                        <span className="flex items-center gap-1 font-medium">
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Enable 2FA OTP</span>
                        </span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      id="btn-signin-student"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-2 py-2.5 px-4 bg-sky-600 hover:bg-sky-500 active:bg-sky-700 disabled:opacity-50 text-white rounded-lg font-semibold text-xs transition-all shadow-md shadow-sky-600/25 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <GraduationCap className="w-4 h-4" />
                          <span>Sign In to Student Portal (Class 10-A)</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* ================= PORTAL 2: TEACHER PORTAL ================= */}
              {selectedPortal === 'teacher' && (
                <div className="mt-5 space-y-4">
                  <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
                    {/* Faculty Identifier */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Faculty Employee ID or Official Email *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-teacher-identifier"
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="e.g. FAC-2018-042 or rajesh.nair@erp.internal"
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-emerald-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Faculty Password */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Faculty Security Password *
                        </label>
                        <button
                          type="button"
                          onClick={openForgotPassword}
                          className="text-[11px] text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-teacher-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your faculty password"
                          className="w-full pl-9 pr-10 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-emerald-500"
                        />
                        <button
                          type="button"
                          id="toggle-teacher-password"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          title={showPassword ? 'Hide password' : 'Show password'}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Checkboxes: Remember Me & 2FA */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span>Keep faculty session active</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer select-none text-emerald-700 dark:text-emerald-400">
                        <input
                          type="checkbox"
                          checked={enable2FA}
                          onChange={(e) => setEnable2FA(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-emerald-600 focus:ring-emerald-500"
                        />
                        <span className="flex items-center gap-1 font-medium">
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Enforce 2FA OTP</span>
                        </span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      id="btn-signin-teacher"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-2 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 disabled:opacity-50 text-white rounded-lg font-semibold text-xs transition-all shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Users className="w-4 h-4" />
                          <span>Sign In to Teacher Portal</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* ================= PORTAL 3: PARENT PORTAL (DEDICATED - NOT IN ADMIN/STAFF) ================= */}
              {selectedPortal === 'parent' && (
                <div className="mt-5 space-y-4">
                  {/* Linked Children Card */}
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs">
                    <div className="flex items-center justify-between font-bold text-rose-800 dark:text-rose-300 mb-1">
                      <span className="flex items-center gap-1.5">
                        <HeartHandshake className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        <span>Registered Guardian: Suresh & Sunita Sharma</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-[10px]">
                        2 Wards Linked
                      </span>
                    </div>
                    <div className="space-y-1 text-slate-600 dark:text-slate-300 text-[11px] mt-1.5">
                      <p>• <strong>Rahul Sharma</strong>: Class 10 - Section A (ADM-2023-0104)</p>
                      <p>• <strong>Priya Sharma</strong>: Class 7 - Section B (ADM-2024-0231)</p>
                    </div>
                  </div>

                  <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
                    {/* Parent Identifier */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Parent Registered Email or Mobile Number *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-parent-identifier"
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="e.g. suresh.sharma@gmail.com"
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-rose-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Parent Password */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Guardian Access Password *
                        </label>
                        <button
                          type="button"
                          onClick={openForgotPassword}
                          className="text-[11px] text-rose-600 dark:text-rose-400 hover:text-rose-700 dark:hover:text-rose-300 hover:underline cursor-pointer"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-parent-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your guardian password"
                          className="w-full pl-9 pr-10 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-rose-500"
                        />
                        <button
                          type="button"
                          id="toggle-parent-password"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          title={showPassword ? 'Hide password' : 'Show password'}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4 text-rose-600 dark:text-rose-400" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Checkboxes: Remember Me & 2FA */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500"
                        />
                        <span>Remember guardian device</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer select-none text-rose-700 dark:text-rose-400">
                        <input
                          type="checkbox"
                          checked={enable2FA}
                          onChange={(e) => setEnable2FA(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-rose-600 focus:ring-rose-500"
                        />
                        <span className="flex items-center gap-1 font-medium">
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>SMS Verification OTP</span>
                        </span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      id="btn-signin-parent"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-2 py-2.5 px-4 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 disabled:opacity-50 text-white rounded-lg font-semibold text-xs transition-all shadow-md shadow-rose-600/25 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <HeartHandshake className="w-4 h-4" />
                          <span>Sign In to Parent Portal</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* ================= PORTAL 4: PRINCIPAL PORTAL ================= */}
              {selectedPortal === 'principal' && (
                <div className="mt-5 space-y-4">
                  <form onSubmit={handleCredentialsSubmit} className="space-y-3.5">
                    {/* Principal Identifier */}
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Executive Director ID or Official Email *
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-principal-identifier"
                          type="text"
                          required
                          value={identifier}
                          onChange={(e) => setIdentifier(e.target.value)}
                          placeholder="e.g. DIR-2015-001 or eleanor.vance@erp.internal"
                          className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-amber-500 font-mono"
                        />
                      </div>
                    </div>

                    {/* Principal Passkey */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Master Security Passkey *
                        </label>
                        <button
                          type="button"
                          onClick={openForgotPassword}
                          className="text-[11px] text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:underline cursor-pointer"
                        >
                          Directorate Reset Desk
                        </button>
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                        <input
                          id="input-principal-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your executive passkey"
                          className="w-full pl-9 pr-10 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden focus:border-amber-500"
                        />
                        <button
                          type="button"
                          id="toggle-principal-password"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                          title={showPassword ? 'Hide password' : 'Show password'}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                        >
                          {showPassword ? <EyeOff className="w-4 h-4 text-amber-600 dark:text-amber-400" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Checkboxes: Remember Me & 2FA */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-0.5 text-xs text-slate-600 dark:text-slate-400">
                      <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={rememberMe}
                          onChange={(e) => setRememberMe(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-amber-600 focus:ring-amber-500"
                        />
                        <span>Keep directorate session secure</span>
                      </label>

                      <label className="flex items-center gap-2 cursor-pointer select-none text-amber-700 dark:text-amber-400">
                        <input
                          type="checkbox"
                          checked={enable2FA}
                          onChange={(e) => setEnable2FA(e.target.checked)}
                          className="rounded border-slate-300 dark:border-slate-700 text-amber-600 focus:ring-amber-500"
                        />
                        <span className="flex items-center gap-1 font-medium">
                          <Smartphone className="w-3.5 h-3.5" />
                          <span>Enforce 2FA OTP</span>
                        </span>
                      </label>
                    </div>

                    {/* Submit Button */}
                    <button
                      id="btn-signin-principal"
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-2 py-2.5 px-4 bg-amber-600 hover:bg-amber-500 active:bg-amber-700 disabled:opacity-50 text-white rounded-lg font-semibold text-xs transition-all shadow-md shadow-amber-600/25 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          <Building2 className="w-4 h-4" />
                          <span>Sign In to Executive Portal</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* ================= PORTAL 5: ADMIN & STAFF PORTAL (PARENT STRICTLY EXCLUDED) ================= */}
              {selectedPortal === 'other' && (
                <div className="mt-5 space-y-4">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pb-1">
                    <span>Institutional Administration & Infrastructure Teams</span>
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400">6 Specialized Roles</span>
                  </div>

                  {/* Grid of Admin & Staff Roles - NO PARENT IN THIS LIST */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
                    {[
                      { role: 'admin' as UserRole, label: 'Systems Administrator', user: DEMO_USERS.admin, desc: 'RBAC security, audit trails & campus settings', badge: 'bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800' },
                      { role: 'staff' as UserRole, label: 'Facilities Coordinator', user: DEMO_USERS.staff, desc: 'Maintenance, room allocations & safety logistics', badge: 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800' },
                      { role: 'finance' as UserRole, label: 'Chief Bursar & Finance', user: DEMO_USERS.finance, desc: 'Tuition reconciliation, invoices & tax ledgers', badge: 'bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800' },
                      { role: 'transport' as UserRole, label: 'Fleet & Safety Manager', user: DEMO_USERS.transport, desc: 'Live GPS bus telemetry & route dispatch', badge: 'bg-orange-100 dark:bg-orange-950 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800' },
                      { role: 'librarian' as UserRole, label: 'Head Librarian', user: DEMO_USERS.librarian, desc: 'ISBN cataloguing & circulation circulation', badge: 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800' },
                      { role: 'super_admin' as UserRole, label: 'Super Administrator', user: DEMO_USERS.super_admin, desc: 'Global multi-campus cloud infrastructure', badge: 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800' },
                    ].map((item) => (
                      <div
                        key={item.role}
                        id={`role-card-${item.role}`}
                        onClick={() => handleQuickLogin(item.role)}
                        className="group p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-indigo-50/50 dark:hover:bg-slate-800/80 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 cursor-pointer transition-all flex flex-col justify-between shadow-2xs"
                      >
                        <div className="flex items-start gap-2.5">
                          <img
                            src={item.user.avatarUrl}
                            alt={item.user.name}
                            referrerPolicy="no-referrer"
                            className="w-8 h-8 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-300 transition-colors truncate">
                              {item.user.name}
                            </p>
                            <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold border ${item.badge} mt-0.5 truncate max-w-full`}>
                              {item.label}
                            </span>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-2 line-clamp-1">
                          {item.desc}
                        </p>
                        <div className="mt-2 pt-2 border-t border-slate-200 dark:border-slate-800/60 flex items-center justify-between text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold">
                          <span className="font-mono text-[10px] text-slate-500 truncate max-w-[130px]">
                            {item.user.email}
                          </span>
                          <span className="flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                            <span>Open Portal</span>
                            <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-4 sm:px-8 py-3 flex items-center justify-center text-xs text-slate-500 transition-colors">
        <div className="flex items-center justify-center gap-3 text-center">
          <span>© 2026 ERP Educational SaaS Inc.</span>
          <span>•</span>
          <a href="#privacy" onClick={(e) => e.preventDefault()} className="hover:text-slate-700 dark:hover:text-slate-300">
            Privacy Policy
          </a>
          <span>•</span>
          <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">System Status: All Services Operational</span>
        </div>
      </footer>

      {/* 2FA Verification Modal */}
      {show2FAModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-600/10 border border-blue-200 dark:border-blue-500/20 text-blue-600 dark:text-blue-400">
                <Smartphone className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Two-Factor Authentication</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Enter the 6-digit OTP sent to your registered device</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 mb-4">
              A temporary verification passcode was dispatched to your registered multi-factor channel ending in <span className="font-mono font-bold text-slate-900 dark:text-white">•••• 890</span>.
            </p>

            <form onSubmit={handleComplete2FA} className="space-y-4">
              <div className="flex justify-between gap-2">
                {otpCode.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-input-${index}`}
                    type="text"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => {
                      const val = e.target.value;
                      const next = [...otpCode];
                      next[index] = val;
                      setOtpCode(next);
                      if (val && index < 5) {
                        const nextEl = document.getElementById(`otp-input-${index + 1}`);
                        nextEl?.focus();
                      }
                    }}
                    className="w-11 h-12 text-center text-lg font-bold font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                  />
                ))}
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <button
                  type="button"
                  onClick={handleFillDemo2FACode}
                  className="text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                >
                  Auto-fill demo code (482910)
                </button>
                <span className="text-slate-500">Expires in 01:45</span>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShow2FAModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs cursor-pointer"
                >
                  Verify & Proceed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= PROFESSIONAL FORGOT PASSWORD WORKFLOW MODAL ================= */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in-95">
            {/* Modal Header with Step Indicator */}
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400">
                  <KeyRound className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Institutional Account Recovery
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Step {forgotStep === 'lookup' ? '1 of 3: Identify Account' : forgotStep === 'otp' ? '2 of 3: Verify 6-Digit Passcode' : forgotStep === 'reset' ? '3 of 3: Set New Credentials' : 'Complete'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowForgotPasswordModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* STEP 1: Account Lookup & Role Selection */}
            {forgotStep === 'lookup' && (
              <form onSubmit={handleForgotLookupSubmit} className="space-y-4 text-xs">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Enter your registered institutional email or admission number. We will dispatch a cryptographic 6-digit recovery code to your registered device.
                </p>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Select Account Portal Type
                  </label>
                  <select
                    value={forgotRole}
                    onChange={(e) => setForgotRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white text-xs"
                  >
                    <option value="student">Student Portal (Class 10-A)</option>
                    <option value="teacher">Teaching Faculty Portal</option>
                    <option value="parent">Parent & Guardian Portal</option>
                    <option value="principal">Executive Directorate</option>
                    <option value="admin">Systems Administrator</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Registered Institutional Email or ID *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="e.g. rahul.sharma@student.erp.internal"
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono text-xs focus:border-blue-500 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] pt-1 text-slate-500">
                  <button
                    type="button"
                    onClick={() => setForgotEmail(identifier)}
                    className="text-blue-600 dark:text-blue-400 hover:underline font-medium cursor-pointer"
                  >
                    Use current portal ID ({identifier})
                  </button>
                  <span>Multi-Campus Directory</span>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-2">
                  <Shield className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>
                    Self-service recovery is protected by automated rate limiting. For emergency examination access, contact your Campus Registrar with physical photo ID.
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setShowForgotPasswordModal(false)}
                    className="px-4 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Send 6-Digit Code</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: 6-Digit OTP Verification */}
            {forgotStep === 'otp' && (
              <form onSubmit={handleForgotOtpSubmit} className="space-y-4 text-xs">
                <p className="text-slate-600 dark:text-slate-400">
                  We sent a 6-digit security code to <strong className="text-slate-900 dark:text-white font-mono">{forgotEmail}</strong>. Enter it below to authorize credential reset:
                </p>

                <div className="flex justify-between gap-2 py-2">
                  {forgotOtp.map((digit, index) => (
                    <input
                      key={index}
                      id={`forgot-otp-${index}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => {
                        const val = e.target.value;
                        const next = [...forgotOtp];
                        next[index] = val;
                        setForgotOtp(next);
                        if (val && index < 5) {
                          const nextEl = document.getElementById(`forgot-otp-${index + 1}`);
                          nextEl?.focus();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !forgotOtp[index] && index > 0) {
                          const prevEl = document.getElementById(`forgot-otp-${index - 1}`);
                          prevEl?.focus();
                        }
                      }}
                      className="w-11 h-12 text-center text-lg font-bold font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={handleFillDemoForgotOtp}
                    className="text-blue-600 dark:text-blue-400 hover:underline font-semibold cursor-pointer"
                  >
                    Auto-fill demo code (742918)
                  </button>
                  <span className="text-slate-500">
                    {otpTimer > 0 ? `Expires in 00:${otpTimer < 10 ? `0${otpTimer}` : otpTimer}` : (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpTimer(60);
                          addToast('Code Resent', 'A fresh 6-digit code was dispatched.', 'info');
                        }}
                        className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        Resend Code
                      </button>
                    )}
                  </span>
                </div>

                <div className="flex justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setForgotStep('lookup')}
                    className="px-3 py-2 font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg cursor-pointer"
                  >
                    Back to Step 1
                  </button>
                  <button
                    type="submit"
                    disabled={forgotOtp.some((d) => !d)}
                    className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Verify Passcode</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: Set New Password with Live Security Requirements */}
            {forgotStep === 'reset' && (
              <form onSubmit={handleResetPasswordSubmit} className="space-y-4 text-xs">
                <p className="text-slate-600 dark:text-slate-400">
                  Create a strong new password for your account (<span className="font-mono font-bold text-slate-900 dark:text-white">{forgotEmail}</span>).
                </p>

                {/* New Password Input */}
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    New Security Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full pl-9 pr-10 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4 text-blue-600 dark:text-blue-400" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password Input */}
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className="w-full pl-9 pr-10 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4 text-blue-600 dark:text-blue-400" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Live Password Policy Checklist */}
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5 text-[11px]">
                  <p className="font-semibold text-slate-700 dark:text-slate-300 mb-1">Institutional Password Policy:</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    <div className={`flex items-center gap-1.5 ${hasMinLength ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                      <Check className="w-3.5 h-3.5" />
                      <span>At least 8 characters</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${hasUppercase ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                      <Check className="w-3.5 h-3.5" />
                      <span>1 uppercase letter</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${hasNumber ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                      <Check className="w-3.5 h-3.5" />
                      <span>1 number</span>
                    </div>
                    <div className={`flex items-center gap-1.5 ${hasSpecial ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>
                      <Check className="w-3.5 h-3.5" />
                      <span>1 special symbol</span>
                    </div>
                  </div>
                  {confirmPassword && (
                    <p className={`mt-1 pt-1 border-t border-slate-200 dark:border-slate-800 font-medium ${passwordsMatch ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {passwordsMatch ? '✓ Passwords match' : '✗ Passwords do not match'}
                    </p>
                  )}
                </div>

                <div className="flex justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setNewPassword('Student@2026');
                      setConfirmPassword('Student@2026');
                    }}
                    className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Fill compliant demo password
                  </button>
                  <button
                    type="submit"
                    disabled={!isPasswordValid}
                    className="px-4 py-2 font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 rounded-lg shadow-xs cursor-pointer flex items-center gap-1.5"
                  >
                    <span>Update Password</span>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}

            {/* STEP 4: Success Confirmation */}
            {forgotStep === 'success' && (
              <div className="space-y-4 text-center py-3">
                <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white">
                    Password Successfully Updated
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Your institutional password has been securely reset. Your credentials are now active across all authorized campus services.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-left text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Security Audit Ref:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">SEC-RECOV-2026-X49</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Account:</span>
                    <span className="font-mono text-slate-900 dark:text-white">{forgotEmail}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Session Status:</span>
                    <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Ready to Authenticate</span>
                  </div>
                </div>

                <button
                  id="btn-signin-with-new-password"
                  type="button"
                  onClick={handleFinishPasswordResetAndLogin}
                  className="w-full py-2.5 px-4 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-md shadow-emerald-600/25 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Sign In With New Credentials</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Support / Help Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 dark:border-slate-800 mb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Campus IT Helpdesk & Support</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Enterprise portal operational contacts</p>
              </div>
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white text-sm cursor-pointer p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Main Admin Helpdesk:</span>
                  <span className="font-mono text-slate-900 dark:text-white font-bold">+91 11 4050 2000</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Emergency Security Desk:</span>
                  <span className="font-mono text-rose-600 dark:text-rose-400 font-bold">Extension #911</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Support Email:</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400">helpdesk@erp.internal</span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">Operational Operating Hours</h4>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Monday to Saturday: 07:30 AM to 06:30 PM IST. Outside operational hours, automated password self-recovery remains online 24/7.
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 dark:text-white mb-1.5">Browser & Device Recommendations</h4>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Optimal performance on Chromium 115+, Safari 17+, Firefox 120+, and modern tablet displays.
                </p>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="px-4 py-2 font-semibold text-white bg-slate-800 dark:bg-slate-700 hover:bg-slate-700 dark:hover:bg-slate-600 rounded-lg text-xs cursor-pointer"
              >
                Close Support
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
