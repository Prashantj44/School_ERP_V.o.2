import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { notificationsService } from '../../services/communication';
import { NotificationItem } from '../../types';
import { Bell, Check, Trash2, Calendar, CreditCard, ShieldAlert, GraduationCap } from 'lucide-react';

interface NotificationsFlyoutProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationsFlyout: React.FC<NotificationsFlyoutProps> = ({ isOpen, onClose }) => {
  const { setActiveView } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [activeTab, setActiveTab] = useState<'All' | 'academic' | 'attendance' | 'finance' | 'system'>('All');

  useEffect(() => {
    if (isOpen) {
      notificationsService.getNotifications().then(setNotifications);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const filtered = notifications.filter((n) => {
    if (activeTab === 'All') return true;
    return n.category === activeTab;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleMarkAllRead = async () => {
    await notificationsService.markAllAsRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const handleItemClick = (item: NotificationItem) => {
    item.isRead = true;
    setNotifications([...notifications]);
    onClose();

    if (item.category === 'attendance') setActiveView('attendance');
    else if (item.category === 'finance') setActiveView('fees');
    else if (item.category === 'academic') setActiveView('exams');
    else if (item.category === 'system') setActiveView('transport');
    else setActiveView('communication');
  };

  const getIcon = (category: string) => {
    switch (category) {
      case 'academic':
        return <GraduationCap className="w-3.5 h-3.5 text-blue-500" />;
      case 'attendance':
        return <Calendar className="w-3.5 h-3.5 text-emerald-500" />;
      case 'finance':
        return <CreditCard className="w-3.5 h-3.5 text-indigo-500" />;
      default:
        return <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />;
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-50 overflow-hidden text-left animate-in fade-in zoom-in-95 duration-100">
        {/* Header */}
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Notifications
            </h4>
            {unreadCount > 0 && (
              <span className="text-[11px] font-bold px-1.5 py-0.2 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300">
                {unreadCount} new
              </span>
            )}
          </div>
          {unreadCount > 0 && (
            <button
              onClick={handleMarkAllRead}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1 font-medium"
            >
              <Check className="w-3 h-3" />
              <span>Mark all read</span>
            </button>
          )}
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1 px-3 py-2 bg-slate-50 dark:bg-slate-800/40 border-b border-slate-200/80 dark:border-slate-800 overflow-x-auto text-[11px]">
          {(['All', 'academic', 'attendance', 'finance', 'system'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-2 py-1 rounded-md font-medium whitespace-nowrap capitalize transition-colors ${
                activeTab === cat
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Notifications List */}
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/60">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No notifications in this category
            </div>
          ) : (
            filtered.map((n) => (
              <div
                key={n.id}
                onClick={() => handleItemClick(n)}
                className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors flex items-start gap-3 ${
                  !n.isRead ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                }`}
              >
                <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                  {getIcon(n.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-1">
                    <p className={`text-xs ${!n.isRead ? 'font-bold text-slate-900 dark:text-white' : 'font-medium text-slate-700 dark:text-slate-300'}`}>
                      {n.title}
                    </p>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {n.timestamp}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                    {n.message}
                  </p>
                </div>
                {!n.isRead && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-600 dark:bg-blue-400 shrink-0 mt-2" />
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-2.5 border-t border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-center">
          <button
            onClick={() => {
              onClose();
              setActiveView('communication');
            }}
            className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            View all announcements & bulletins
          </button>
        </div>
      </div>
    </>
  );
};
