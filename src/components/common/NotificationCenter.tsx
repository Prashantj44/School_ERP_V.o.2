import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  Bell,
  CheckCheck,
  CreditCard,
  BookOpen,
  Bus,
  ShieldAlert,
  Clock,
  Trash2,
} from 'lucide-react';
import { Modal } from './Modal';
import { BottomSheet } from './BottomSheet';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'academic' | 'fee' | 'transport' | 'system';
  timestamp: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Mid-Term Grade Submission',
    message: 'Class 10-A mathematics grading matrix deadline is approaching in 48 hours.',
    type: 'academic',
    timestamp: '10 mins ago',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Term 2 Fee Installment Cleared',
    message: 'Online Stripe gateway verified receipt #RCT-2026-904 for Sarah Jenkins ($1,250.00).',
    type: 'fee',
    timestamp: '42 mins ago',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Bus Route 4 Geo-Fence Alert',
    message: 'Vehicle ERP-BUS-04 entered school campus gate ahead of schedule by 4 minutes.',
    type: 'transport',
    timestamp: '1 hour ago',
    read: true,
  },
  {
    id: 'notif-4',
    title: 'Biometric Attendance Sync Completed',
    message: 'All 710 morning turnstile swipe events synchronized into MySQL Prisma replica.',
    type: 'system',
    timestamp: '2 hours ago',
    read: true,
  },
  {
    id: 'notif-5',
    title: 'New Admission Application',
    message: 'Candidate Alex Wong submitted documents for Grade 9 STEM track.',
    type: 'academic',
    timestamp: '3 hours ago',
    read: true,
  },
];

interface NotificationCenterProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationCenter: React.FC<NotificationCenterProps> = ({ isOpen, onClose }) => {
  const { addToast } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [filterType, setFilterType] = useState<'all' | 'unread' | 'fee' | 'academic' | 'transport'>('all');

  const filtered = notifications.filter((n) => {
    if (filterType === 'unread') return !n.read;
    if (filterType === 'all') return true;
    return n.type === filterType;
  });

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('Notifications Cleared', 'All notifications marked as read', 'info');
  };

  const clearAll = () => {
    setNotifications([]);
    addToast('Inbox Cleared', 'All notifications removed', 'info');
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'academic':
        return <BookOpen className="w-4 h-4 text-blue-600" />;
      case 'fee':
        return <CreditCard className="w-4 h-4 text-emerald-600" />;
      case 'transport':
        return <Bus className="w-4 h-4 text-amber-600" />;
      case 'system':
      default:
        return <ShieldAlert className="w-4 h-4 text-purple-600" />;
    }
  };

  const content = (
    <div className="space-y-4">
      {/* Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'unread', label: 'Unread' },
            { id: 'academic', label: 'Academics' },
            { id: 'fee', label: 'Fees' },
            { id: 'transport', label: 'Transport' },
          ] as const
        ).map((chip) => (
          <button
            key={chip.id}
            onClick={() => setFilterType(chip.id)}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-colors ${
              filterType === chip.id
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Notifications list */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[60vh] overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            No notifications in this category.
          </div>
        ) : (
          filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => {
                setNotifications((prev) =>
                  prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
                );
              }}
              className={`py-3 px-2 flex items-start gap-3 rounded-lg cursor-pointer transition-colors ${
                !item.read
                  ? 'bg-blue-50/50 dark:bg-blue-950/20'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
              }`}
            >
              <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                {getIcon(item.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                    {item.title}
                  </span>
                  {!item.read && (
                    <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                  {item.message}
                </p>
                <div className="flex items-center gap-1 mt-1 text-[10px] text-slate-400">
                  <Clock className="w-3 h-3" />
                  <span>{item.timestamp}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <button
          onClick={markAllAsRead}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 min-h-[44px]"
        >
          <CheckCheck className="w-4 h-4" />
          <span>Mark all as read</span>
        </button>
        <button
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-rose-600 min-h-[44px]"
        >
          <Trash2 className="w-4 h-4" />
          <span>Clear all</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="sm:hidden">
        <BottomSheet
          isOpen={isOpen}
          onClose={onClose}
          title="Notification Center"
          subtitle="System alerts & real-time updates"
        >
          {content}
        </BottomSheet>
      </div>
      <div className="hidden sm:block">
        <Modal
          isOpen={isOpen}
          onClose={onClose}
          title="Notification Center"
          subtitle="System alerts & real-time updates"
          maxWidth="lg"
        >
          {content}
        </Modal>
      </div>
    </>
  );
};
