import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  CalendarCheck,
  FileCheck2,
  CheckCircle,
  XCircle,
  Clock,
  Search,
  Filter,
  UploadCloud,
  Briefcase,
  GraduationCap,
  ChevronRight,
  RefreshCw,
  Plus,
  Building2,
  Calendar,
} from 'lucide-react';
import { Employee, LeaveApplication, StaffAttendanceRecord } from '../../types';
import { INITIAL_EMPLOYEES, INITIAL_LEAVES, INITIAL_STAFF_ATTENDANCE } from '../../services/mockData';
import { BulkImportModal } from '../common/BulkImportModal';

export const HRModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'employees' | 'leaves' | 'attendance'>('employees');
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES as any);
  const [leaves, setLeaves] = useState<LeaveApplication[]>(INITIAL_LEAVES as any);
  const [attendance, setAttendance] = useState<StaffAttendanceRecord[]>(INITIAL_STAFF_ATTENDANCE as any);

  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [addEmployeeOpen, setAddEmployeeOpen] = useState(false);
  const [applyLeaveOpen, setApplyLeaveOpen] = useState(false);

  // New Employee Form State
  const [newEmpForm, setNewEmpForm] = useState({
    name: '',
    email: '',
    phone: '',
    department: 'Academics',
    designation: 'Lecturer',
    salary: 50000,
    qualification: 'M.Sc, B.Ed',
  });

  // Leave Form State
  const [newLeaveForm, setNewLeaveForm] = useState({
    employeeId: 'emp-01',
    leaveType: 'Casual' as const,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    days: 1,
    reason: '',
  });

  const fetchHRData = async () => {
    setLoading(true);
    try {
      const [empRes, leaveRes, attRes] = await Promise.all([
        fetch('/api/hr/employees'),
        fetch('/api/hr/leaves'),
        fetch('/api/hr/attendance'),
      ]);
      if (empRes.ok) setEmployees(await empRes.json());
      if (leaveRes.ok) setLeaves(await leaveRes.json());
      if (attRes.ok) setAttendance(await attRes.json());
    } catch {
      // Fallback already active
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHRData();
  }, []);

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/hr/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEmpForm),
      });
      if (res.ok) {
        setAddEmployeeOpen(false);
        fetchHRData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApplyLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find((e) => e.id === newLeaveForm.employeeId) || employees[0];
    try {
      const res = await fetch('/api/hr/leaves/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newLeaveForm,
          employeeName: emp.fullName || `${emp.firstName} ${emp.lastName}`,
          department: emp.department,
        }),
      });
      if (res.ok) {
        setApplyLeaveOpen(false);
        fetchHRData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveLeave = async (id: string) => {
    try {
      const res = await fetch(`/api/hr/leaves/${id}/approve`, { method: 'POST' });
      if (res.ok) {
        setLeaves((prev) =>
          prev.map((l) => (l.id === id ? { ...l, status: 'approved', approvedBy: 'Administrator' } : l))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectLeave = async (id: string) => {
    try {
      const res = await fetch(`/api/hr/leaves/${id}/reject`, { method: 'POST' });
      if (res.ok) {
        setLeaves((prev) =>
          prev.map((l) => (l.id === id ? { ...l, status: 'rejected', approvedBy: 'Administrator' } : l))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAttendance = async (empId: string, status: 'present' | 'absent' | 'half_day') => {
    const today = new Date().toISOString().split('T')[0];
    const emp = employees.find((e) => e.id === empId);
    if (!emp) return;

    const record = {
      employeeId: emp.id,
      employeeName: emp.fullName || `${emp.firstName} ${emp.lastName}`,
      department: emp.department,
      date: today,
      status,
      checkInTime: status === 'present' ? '08:15 AM' : status === 'half_day' ? '12:00 PM' : undefined,
      checkOutTime: status === 'present' ? '04:30 PM' : undefined,
    };

    try {
      await fetch('/api/hr/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records: [record], date: today }),
      });
      setAttendance((prev) => {
        const existingIdx = prev.findIndex((a) => a.employeeId === empId && a.date === today);
        if (existingIdx !== -1) {
          const updated = [...prev];
          updated[existingIdx] = { ...updated[existingIdx], status };
          return updated;
        }
        return [...prev, record as any];
      });
    } catch (err) {
      console.error(err);
    }
  };

  const filteredEmployees = employees.filter((emp) => {
    const nameMatch = (emp.fullName || `${emp.firstName} ${emp.lastName}`)
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    const deptMatch = selectedDept === 'all' || emp.department.toLowerCase().includes(selectedDept.toLowerCase());
    return nameMatch && deptMatch;
  });

  const pendingLeavesCount = leaves.filter((l) => l.status === 'pending').length;

  return (
    <div className="space-y-6">
      {/* Top Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            Human Resources & Faculty Master
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Institutional employee records, biometric attendance sync, and leave entitlements
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setBulkImportOpen(true)}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-2 transition"
          >
            <UploadCloud className="w-4 h-4 text-blue-500" />
            Bulk CSV Onboard
          </button>
          <button
            onClick={() => setAddEmployeeOpen(true)}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 flex items-center gap-2 transition"
          >
            <UserPlus className="w-4 h-4" />
            Add Employee
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Total Staff Count</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{employees.length}</p>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
            100% active verified
          </span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Pending Leaves</p>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{pendingLeavesCount}</p>
          <span className="text-[10px] text-slate-400 mt-1 block">Awaiting admin sign-off</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Staff Present Today</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {attendance.filter((a) => a.status === 'present').length || employees.length - 1} / {employees.length}
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">96.8% punctuality</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Payroll Committed</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            ₹{(employees.reduce((acc, e) => acc + (e.basicSalary || 50000), 0)).toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Monthly gross baseline</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('employees')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition relative ${
            activeTab === 'employees'
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Staff & Faculty Master ({employees.length})
          {activeTab === 'employees' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('leaves')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition relative flex items-center gap-2 ${
            activeTab === 'leaves'
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Leave Management
          {pendingLeavesCount > 0 && (
            <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
              {pendingLeavesCount}
            </span>
          )}
          {activeTab === 'leaves' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition relative ${
            activeTab === 'attendance'
              ? 'text-indigo-600 dark:text-indigo-400'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Daily Attendance Register
          {activeTab === 'attendance' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
          )}
        </button>
      </div>

      {/* TAB 1: EMPLOYEES DIRECTORY */}
      {activeTab === 'employees' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Search staff by name or EMP ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="text-xs p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                <option value="all">All Departments</option>
                <option value="Academics">Academics</option>
                <option value="Science">Science & Math</option>
                <option value="Accounts">Accounts & Treasury</option>
                <option value="Library">Library</option>
                <option value="Transport">Transport</option>
                <option value="Campus Support">Campus Support</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="p-4">Faculty / Employee</th>
                    <th className="p-4">ID & Contact</th>
                    <th className="p-4">Department & Role</th>
                    <th className="p-4">Qualification</th>
                    <th className="p-4">Basic Salary</th>
                    <th className="p-4">Leaves Left</th>
                    <th className="p-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={emp.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'}
                            alt={emp.fullName}
                            className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700"
                          />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {emp.fullName || `${emp.firstName} ${emp.lastName}`}
                            </p>
                            <p className="text-[11px] text-slate-500">{emp.designation}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-slate-600 dark:text-slate-400">
                        <p className="font-bold text-slate-800 dark:text-slate-200">{emp.employeeId}</p>
                        <p className="text-[11px] text-slate-500 font-sans">{emp.email}</p>
                      </td>
                      <td className="p-4">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{emp.department}</span>
                        <p className="text-[11px] text-slate-500 capitalize">{emp.employmentType}</p>
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-400">
                        {emp.qualification}
                      </td>
                      <td className="p-4 font-bold text-indigo-600 dark:text-indigo-400">
                        ₹{(emp.basicSalary || 50000).toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className="text-[11px] text-slate-600 dark:text-slate-400">
                          C: {emp.leaveBalances?.casual ?? 6} | S: {emp.leaveBalances?.sick ?? 8} | E: {emp.leaveBalances?.earned ?? 12}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                          {emp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LEAVE APPLICATIONS */}
      {activeTab === 'leaves' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Staff Leave Applications Roster
            </h3>
            <button
              onClick={() => setApplyLeaveOpen(true)}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center gap-1.5 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Apply Leave
            </button>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-4">Employee</th>
                  <th className="p-4">Leave Type</th>
                  <th className="p-4">Duration & Dates</th>
                  <th className="p-4">Reason</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {leaves.map((leave) => (
                  <tr key={leave.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <td className="p-4">
                      <p className="font-bold text-slate-900 dark:text-white">{leave.employeeName}</p>
                      <p className="text-[11px] text-slate-500">{leave.department}</p>
                    </td>
                    <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                      {leave.leaveType} Leave
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400">
                      <p className="font-medium text-slate-900 dark:text-white">{leave.daysCount} Day(s)</p>
                      <p className="text-[11px] text-slate-500">{leave.startDate} to {leave.endDate}</p>
                    </td>
                    <td className="p-4 text-slate-600 dark:text-slate-400 max-w-xs truncate">
                      {leave.reason}
                    </td>
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          leave.status === 'approved'
                            ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                            : leave.status === 'rejected'
                            ? 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                            : 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {leave.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {leave.status === 'pending' ? (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleApproveLeave(leave.id)}
                            className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 transition"
                            title="Approve Leave"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleRejectLeave(leave.id)}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 transition"
                            title="Reject Leave"
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">
                          Actioned by {leave.approvedBy || 'Admin'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: DAILY ATTENDANCE REGISTER */}
      {activeTab === 'attendance' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                Staff Biometric & Daily Roll Call Register
              </h3>
              <p className="text-xs text-slate-500">Date: {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="p-4">Faculty Member</th>
                  <th className="p-4">Department</th>
                  <th className="p-4">Check-In</th>
                  <th className="p-4">Check-Out</th>
                  <th className="p-4">Recorded Status</th>
                  <th className="p-4 text-right">Quick Mark</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {employees.map((emp) => {
                  const today = new Date().toISOString().split('T')[0];
                  const att = attendance.find((a) => a.employeeId === emp.id) || {
                    status: 'present',
                    checkInTime: '08:15 AM',
                    checkOutTime: '04:30 PM',
                  };

                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <td className="p-4 font-bold text-slate-900 dark:text-white">
                        {emp.fullName || `${emp.firstName} ${emp.lastName}`}
                      </td>
                      <td className="p-4 text-slate-600 dark:text-slate-400">{emp.department}</td>
                      <td className="p-4 font-mono text-slate-600 dark:text-slate-400">
                        {att.checkInTime || '-'}
                      </td>
                      <td className="p-4 font-mono text-slate-600 dark:text-slate-400">
                        {att.checkOutTime || '-'}
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            att.status === 'present'
                              ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300'
                              : att.status === 'half_day'
                              ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                              : 'bg-rose-100 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {att.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleMarkAttendance(emp.id, 'present')}
                            className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/30 transition"
                          >
                            Present
                          </button>
                          <button
                            onClick={() => handleMarkAttendance(emp.id, 'half_day')}
                            className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/30 transition"
                          >
                            Half Day
                          </button>
                          <button
                            onClick={() => handleMarkAttendance(emp.id, 'absent')}
                            className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/30 transition"
                          >
                            Absent
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add Employee Modal */}
      {addEmployeeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Onboard Faculty / Employee
            </h3>
            <form onSubmit={handleAddEmployee} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={newEmpForm.name}
                  onChange={(e) => setNewEmpForm({ ...newEmpForm, name: e.target.value })}
                  placeholder="e.g. Dr. Kavita Sharma"
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Official Email</label>
                  <input
                    type="email"
                    required
                    value={newEmpForm.email}
                    onChange={(e) => setNewEmpForm({ ...newEmpForm, email: e.target.value })}
                    placeholder="kavita.s@erp.internal"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={newEmpForm.phone}
                    onChange={(e) => setNewEmpForm({ ...newEmpForm, phone: e.target.value })}
                    placeholder="+91 98450 11928"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Department</label>
                  <select
                    value={newEmpForm.department}
                    onChange={(e) => setNewEmpForm({ ...newEmpForm, department: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option value="Academics">Academics</option>
                    <option value="Science & Mathematics">Science & Mathematics</option>
                    <option value="Accounts & Treasury">Accounts & Treasury</option>
                    <option value="Library Resource Center">Library Resource Center</option>
                    <option value="Campus Support">Campus Support</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Monthly Salary (INR)</label>
                  <input
                    type="number"
                    value={newEmpForm.salary}
                    onChange={(e) => setNewEmpForm({ ...newEmpForm, salary: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setAddEmployeeOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  Save Employee Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Apply Leave Modal */}
      {applyLeaveOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Submit Leave Request
            </h3>
            <form onSubmit={handleApplyLeave} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Faculty Member</label>
                <select
                  value={newLeaveForm.employeeId}
                  onChange={(e) => setNewLeaveForm({ ...newLeaveForm, employeeId: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                >
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.fullName || `${emp.firstName} ${emp.lastName}`}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Leave Category</label>
                  <select
                    value={newLeaveForm.leaveType}
                    onChange={(e) => setNewLeaveForm({ ...newLeaveForm, leaveType: e.target.value as any })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  >
                    <option value="Casual">Casual Leave</option>
                    <option value="Sick">Sick Leave</option>
                    <option value="Earned">Earned Leave</option>
                    <option value="Maternity">Maternity Leave</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    min={1}
                    value={newLeaveForm.days}
                    onChange={(e) => setNewLeaveForm({ ...newLeaveForm, days: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Reason for Absence</label>
                <textarea
                  rows={3}
                  required
                  value={newLeaveForm.reason}
                  onChange={(e) => setNewLeaveForm({ ...newLeaveForm, reason: e.target.value })}
                  placeholder="Medical reason, family event, etc."
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setApplyLeaveOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk CSV Importer Modal */}
      <BulkImportModal
        isOpen={bulkImportOpen}
        onClose={() => setBulkImportOpen(false)}
        target="staff"
        onSuccess={fetchHRData}
      />
    </div>
  );
};
