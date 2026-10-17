import React, { useState, useEffect } from 'react';
import { studentsService } from '../../services/students';
import { Student } from '../../types';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Drawer } from '../common/Drawer';
import { Modal } from '../common/Modal';
import { PageHeader } from '../common/PageHeader';
import { BulkImportModal } from '../common/BulkImportModal';
import { DocumentGeneratorModal } from '../common/DocumentGeneratorModal';
import { useAuth } from '../../context/AuthContext';
import { PermissionGuard } from '../common/PermissionGuard';
import {
  User,
  Plus,
  Eye,
  FileText,
  CreditCard,
  CalendarCheck,
  Phone,
  Mail,
  MapPin,
  Bus,
  Award,
  CheckCircle2,
  Trash2,
  Edit2,
  Download,
} from 'lucide-react';

export const StudentsModule: React.FC = () => {
  const { addToast } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [docDefaultType, setDocDefaultType] = useState<'bonafide' | 'transfer' | 'character' | 'student_id'>('bonafide');

  // New Student Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    rollNumber: '33',
    className: 'Class 10',
    section: 'A',
    parentName: '',
    parentPhone: '',
    parentEmail: '',
    gender: 'Male' as const,
    bloodGroup: 'B+',
    address: 'Indiranagar 100ft Road, Bangalore',
  });

  const loadData = async () => {
    setLoading(true);
    const data = await studentsService.getStudents();
    setStudents(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleViewStudent = (student: Student) => {
    setSelectedStudent(student);
    setShowDrawer(true);
  };

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = `${formData.firstName} ${formData.lastName}`;
    const created = await studentsService.addStudent({
      admissionId: `ADM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: `${formData.firstName.toLowerCase()}.${formData.lastName.toLowerCase()}@student.dpa.edu`,
      gender: formData.gender,
      dob: '2010-04-12',
      bloodGroup: formData.bloodGroup,
      className: formData.className,
      section: formData.section,
      rollNumber: formData.rollNumber,
      admissionDate: '2025-06-01',
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      parent: {
        name: formData.parentName,
        relation: 'Father',
        phone: formData.parentPhone,
        email: formData.parentEmail || `${formData.parentName.toLowerCase().replace(/\s/g, '')}@example.com`,
        occupation: 'Senior Engineer',
      },
      address: {
        street: formData.address,
        city: 'Bangalore',
        state: 'Karnataka',
        zipCode: '560038',
      },
      attendancePercentage: 96.0,
      feeStatus: 'pending',
      status: 'active',
      emergencyContact: formData.parentPhone,
      transportOpted: true,
      busRoute: 'Route 4 (Indiranagar Line)',
      hostelResident: false,
    });

    setStudents([created, ...students]);
    setShowAddModal(false);
    addToast('Student Enrolled', `${created.fullName} has been added to the master roster.`, 'success');
  };

  const columns: Column<Student>[] = [
    {
      key: 'student',
      header: 'Student',
      accessor: (s) => s.fullName,
      render: (s) => (
        <div className="flex items-center gap-3">
          <img
            src={s.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
            alt={s.fullName}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div>
            <span className="font-bold text-slate-900 dark:text-white block hover:text-blue-600 transition-colors">
              {s.fullName}
            </span>
            <span className="text-[11px] text-slate-400 font-mono">
              Roll #{s.rollNumber}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: 'admissionId',
      header: 'Admission ID',
      accessor: (s) => s.admissionId,
      className: 'font-mono text-xs text-slate-600 dark:text-slate-300',
    },
    {
      key: 'class',
      header: 'Class & Section',
      accessor: (s) => `${s.className}-${s.section}`,
      render: (s) => (
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          {s.className}-{s.section}
        </span>
      ),
    },
    {
      key: 'parent',
      header: 'Parent Contact',
      accessor: (s) => s.parent.name,
      render: (s) => (
        <div>
          <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
            {s.parent.name}
          </p>
          <p className="text-[11px] text-slate-400 font-mono">
            {s.parent.phone}
          </p>
        </div>
      ),
    },
    {
      key: 'attendancePercentage',
      header: 'Attendance',
      accessor: (s) => s.attendancePercentage,
      render: (s) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                s.attendancePercentage >= 90
                  ? 'bg-emerald-500'
                  : s.attendancePercentage >= 80
                  ? 'bg-blue-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${s.attendancePercentage}%` }}
            />
          </div>
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            {s.attendancePercentage}%
          </span>
        </div>
      ),
    },
    {
      key: 'feeStatus',
      header: 'Fee Status',
      accessor: (s) => s.feeStatus,
      render: (s) => <StatusBadge status={s.feeStatus} />,
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (s) => s.status,
      render: (s) => <StatusBadge status={s.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Information System (SIS)"
        subtitle="Master student database, enrollment profiles, attendance tracking, and fee records."
        breadcrumbs={[
          { label: 'Students & Users', view: 'students' },
          { label: 'All Students' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <PermissionGuard permission="students:create">
              <button
                onClick={() => setShowBulkModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg shadow-2xs transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 rotate-180 text-blue-500" />
                <span>Bulk Import CSV</span>
              </button>
              <button
                onClick={() => {
                  setDocDefaultType('student_id');
                  setShowDocumentModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg shadow-2xs transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-emerald-500" />
                <span>Certificates & ID Cards</span>
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Enroll Student</span>
              </button>
            </PermissionGuard>
          </div>
        }
      />

      {/* Main Data Table */}
      <DataTable
        data={students}
        columns={columns}
        keyExtractor={(s) => s.id}
        searchPlaceholder="Search by student name, roll number, admission ID..."
        searchKeys={['fullName', 'admissionId', 'className']}
        onRowClick={handleViewStudent}
        bulkActions={[
          {
            label: 'Send Notice',
            onClick: (sel) => addToast('Notice Sent', `Dispatched broadcast to ${sel.length} parents.`, 'success'),
          },
          {
            label: 'Generate Hall Tickets',
            onClick: (sel) => addToast('Hall Tickets', `Generated exam hall passes for ${sel.length} students.`, 'info'),
          },
        ]}
        rowActions={[
          {
            label: 'View 360° Profile',
            icon: <Eye className="w-3.5 h-3.5" />,
            onClick: handleViewStudent,
          },
          {
            label: 'Issue Certificate / ID Card',
            icon: <Award className="w-3.5 h-3.5 text-amber-500" />,
            onClick: (s) => {
              setSelectedStudent(s);
              setDocDefaultType('bonafide');
              setShowDocumentModal(true);
            },
          },
          {
            label: 'Fee Ledger',
            icon: <CreditCard className="w-3.5 h-3.5" />,
            onClick: (s) => {
              setSelectedStudent(s);
              setShowDrawer(true);
            },
          },
          {
            label: 'Attendance History',
            icon: <CalendarCheck className="w-3.5 h-3.5" />,
            onClick: (s) => {
              setSelectedStudent(s);
              setShowDrawer(true);
            },
          },
        ]}
      />

      {/* Student 360° Comprehensive Dossier Drawer */}
      <Drawer
        isOpen={showDrawer}
        onClose={() => setShowDrawer(false)}
        title={selectedStudent ? selectedStudent.fullName : 'Student 360'}
        subtitle={selectedStudent ? `Admission ID: ${selectedStudent.admissionId} • ${selectedStudent.className}-${selectedStudent.section}` : ''}
        width="2xl"
      >
        {selectedStudent && (
          <div className="space-y-6 text-xs sm:text-sm">
            {/* Header Card */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <img
                src={selectedStudent.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={selectedStudent.fullName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border-2 border-blue-500 shadow-xs"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {selectedStudent.fullName}
                  </h3>
                  <StatusBadge status={selectedStudent.status} />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Roll #{selectedStudent.rollNumber} • {selectedStudent.className} Section {selectedStudent.section}
                </p>
                <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedStudent.parent.email}</span>
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Phone className="w-3.5 h-3.5 text-slate-400" />
                    <span>{selectedStudent.parent.phone}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Metrics Overview */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">Attendance</p>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {selectedStudent.attendancePercentage}%
                </p>
                <p className="text-[10px] text-emerald-600 font-medium">Eligible for Exams</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">Fee Status</p>
                <div className="mt-1">
                  <StatusBadge status={selectedStudent.feeStatus} />
                </div>
                <p className="text-[10px] text-slate-400 mt-1">Term 1 & 2 Cleared</p>
              </div>
              <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-center">
                <p className="text-[11px] font-semibold text-slate-500 uppercase">GPA Benchmark</p>
                <p className="text-xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">
                  92.4%
                </p>
                <p className="text-[10px] text-slate-400">Class Rank: #3</p>
              </div>
            </div>

            {/* Parent & Family Demographics */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider mb-3">
                Guardian & Demographics
              </h4>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Father / Guardian:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.parent.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Blood Group:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.bloodGroup}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Gender:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.gender}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Date of Birth:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">{selectedStudent.dob}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block">Residential Address:</span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedStudent.address.street}, {selectedStudent.address.city}, {selectedStudent.address.state} - {selectedStudent.address.zipCode}
                  </span>
                </div>
              </div>
            </div>

            {/* Transport & Route Info */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider mb-3">
                Transport Logistics
              </h4>
              <div className="flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedStudent.busRoute || 'Not Enrolled in Bus Service'}
                  </p>
                  <p className="text-slate-400 text-[11px]">
                    Status: {selectedStudent.transportOpted ? 'Bus Pass Active' : 'Private Transport'}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950 font-semibold text-[10px]">
                  Assigned
                </span>
              </div>
            </div>

            {/* Documents on File */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
              <h4 className="font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider mb-3">
                Verified Documents
              </h4>
              <div className="space-y-2 text-xs">
                {['Birth Certificate (Certified Copy)', 'Previous School Transfer Certificate (TC)', 'Medical Fitness Certificate', 'Aadhaar / National ID'].map((doc, idx) => (
                  <div key={idx} className="flex items-center justify-between py-1.5 border-b border-slate-100 dark:border-slate-800">
                    <span className="text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-blue-500" />
                      <span>{doc}</span>
                    </span>
                    <span className="text-[10px] font-semibold text-emerald-600">Verified</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => {
                  addToast('ID Card Generated', `Exported student ID badge for ${selectedStudent.fullName}.`, 'success');
                }}
                className="px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-lg hover:bg-slate-200 cursor-pointer"
              >
                Print Student ID
              </button>
              <PermissionGuard permission="students:update">
                <button
                  onClick={() => {
                    setShowDrawer(false);
                    addToast('Record Updated', `Changes to ${selectedStudent.fullName} saved.`, 'info');
                  }}
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
                >
                  Edit Dossier
                </button>
              </PermissionGuard>
              <PermissionGuard permission="students:delete">
                <button
                  onClick={async () => {
                    const confirmed = window.confirm(`Are you sure you want to delete ${selectedStudent.fullName}? This action is irreversible.`);
                    if (confirmed) {
                      await studentsService.deleteStudent(selectedStudent.id);
                      setStudents((prev) => prev.filter((s) => s.id !== selectedStudent.id));
                      setShowDrawer(false);
                      addToast('Student Removed', `${selectedStudent.fullName} deleted from master roster.`, 'info');
                    }
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg border border-rose-200 dark:border-rose-900 cursor-pointer"
                >
                  Delete Record
                </button>
              </PermissionGuard>
            </div>
          </div>
        )}
      </Drawer>

      {/* Add New Student Modal Form */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Enroll New Student"
        subtitle="Create an official student record in the ERP master directory."
        maxWidth="2xl"
      >
        <form onSubmit={handleCreateStudent} className="space-y-4 text-xs sm:text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                First Name *
              </label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                placeholder="e.g. Rohan"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Last Name *
              </label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                placeholder="e.g. Verma"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Roll Number
              </label>
              <input
                type="text"
                required
                value={formData.rollNumber}
                onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white font-mono"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Grade / Class
              </label>
              <select
                value={formData.className}
                onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="Class 10">Class 10</option>
                <option value="Class 9">Class 9</option>
                <option value="Class 8">Class 8</option>
                <option value="Class 7">Class 7</option>
                <option value="Class 11">Class 11</option>
                <option value="Class 12">Class 12</option>
              </select>
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Section
              </label>
              <select
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              >
                <option value="A">Section A</option>
                <option value="B">Section B</option>
                <option value="C">Section C</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Parent / Guardian Name *
              </label>
              <input
                type="text"
                required
                value={formData.parentName}
                onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                placeholder="e.g. Alok Verma"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Parent Mobile Phone *
              </label>
              <input
                type="tel"
                required
                value={formData.parentPhone}
                onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs"
            >
              Save & Enroll
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk CSV Import Modal */}
      <BulkImportModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        target="students"
        onSuccess={() => {
          loadData();
          addToast('Bulk Import Complete', 'Imported new student enrollments successfully.', 'success');
        }}
      />

      {/* Certificate & ID Card Generator Modal */}
      <DocumentGeneratorModal
        isOpen={showDocumentModal}
        onClose={() => setShowDocumentModal(false)}
        defaultType={docDefaultType}
      />
    </div>
  );
};
