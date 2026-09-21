import React from 'react';
import { AttendanceStatus, FeePaymentStatus, AdmissionStage } from '../../types';

interface StatusBadgeProps {
  status: string | AttendanceStatus | FeePaymentStatus | AdmissionStage;
  label?: string;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, label, size = 'sm' }) => {
  const norm = String(status).toLowerCase();

  let colorClasses = 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  let displayLabel = label || status;

  switch (norm) {
    // Attendance
    case 'present':
      colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      displayLabel = label || 'Present';
      break;
    case 'absent':
      colorClasses = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
      displayLabel = label || 'Absent';
      break;
    case 'late':
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
      displayLabel = label || 'Late';
      break;
    case 'leave':
      colorClasses = 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800';
      displayLabel = label || 'On Leave';
      break;
    case 'half_day':
      colorClasses = 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800';
      displayLabel = label || 'Half Day';
      break;

    // Fees
    case 'paid':
      colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      displayLabel = label || 'Paid';
      break;
    case 'pending':
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
      displayLabel = label || 'Pending';
      break;
    case 'overdue':
      colorClasses = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
      displayLabel = label || 'Overdue';
      break;
    case 'partially_paid':
      colorClasses = 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800';
      displayLabel = label || 'Partial';
      break;

    // Student/Staff Status
    case 'active':
      colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      displayLabel = label || 'Active';
      break;
    case 'inactive':
      colorClasses = 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700';
      displayLabel = label || 'Inactive';
      break;

    // Inventory & Library
    case 'in_stock':
    case 'available':
      colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      displayLabel = label || 'In Stock';
      break;
    case 'low_stock':
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
      displayLabel = label || 'Low Stock';
      break;
    case 'out_of_stock':
      colorClasses = 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';
      displayLabel = label || 'Out of Stock';
      break;

    // Transport
    case 'on_schedule':
      colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';
      displayLabel = label || 'On Schedule';
      break;
    case 'delayed':
      colorClasses = 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';
      displayLabel = label || 'Delayed';
      break;

    // Admission Stages
    case 'inquiry':
      colorClasses = 'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300';
      displayLabel = label || 'Inquiry';
      break;
    case 'application':
      colorClasses = 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400';
      displayLabel = label || 'Application';
      break;
    case 'verification':
      colorClasses = 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400';
      displayLabel = label || 'Verification';
      break;
    case 'interview_test':
      colorClasses = 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-400';
      displayLabel = label || 'Interview / Test';
      break;
    case 'approval':
      colorClasses = 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-400';
      displayLabel = label || 'Approved';
      break;
    case 'admission':
      colorClasses = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400';
      displayLabel = label || 'Admitted';
      break;
    case 'enrollment':
      colorClasses = 'bg-green-50 text-green-800 border-green-300 dark:bg-green-950/40 dark:text-green-300';
      displayLabel = label || 'Enrolled';
      break;
  }

  const sizeClasses = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-sm px-2.5 py-1';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-md border whitespace-nowrap tracking-tight ${sizeClasses} ${colorClasses}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-70" />
      {displayLabel}
    </span>
  );
};
