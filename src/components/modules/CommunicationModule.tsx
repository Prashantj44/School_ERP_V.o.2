import React, { useState } from 'react';
import { PageHeader } from '../common/PageHeader';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import {
  Megaphone,
  Plus,
  Send,
  Mail,
  MessageSquare,
  Bell,
  Smartphone,
  CheckCircle2,
  Users,
} from 'lucide-react';

interface CircularNotice {
  id: string;
  title: string;
  category: 'Notice' | 'Urgent' | 'Academic' | 'Holiday';
  targetAudience: string;
  date: string;
  content: string;
  channels: ('SMS' | 'Email' | 'Push')[];
}

const NOTICES: CircularNotice[] = [
  {
    id: 'NOT-01',
    title: 'Revised Examination Timetable: Mid-Year Term 1 (Grades 9-12)',
    category: 'Academic',
    targetAudience: 'High School Students & Parents',
    date: '2026-09-18',
    content: 'The revised examination dates for physics and chemistry laboratory evaluations have been certified. Please check the student portal.',
    channels: ['Email', 'Push'],
  },
  {
    id: 'NOT-02',
    title: 'Parent-Teacher Conference: Saturday 26th September Slot Booking Open',
    category: 'Notice',
    targetAudience: 'All Campus Parents',
    date: '2026-09-15',
    content: 'Registration for one-on-one 15-minute educator consultations is now accessible via the mobile application.',
    channels: ['Email', 'SMS', 'Push'],
  },
  {
    id: 'NOT-03',
    title: 'Severe Weather Advisory: Early Dismissal & Bus Departures at 01:30 PM',
    category: 'Urgent',
    targetAudience: 'All Students, Faculty & Transport Riders',
    date: '2026-09-10',
    content: 'In accordance with local civil advisories regarding heavy rainfall, all buses will depart campus promptly at 01:30 PM.',
    channels: ['SMS', 'Push'],
  },
];

export const CommunicationModule: React.FC = () => {
  const { addToast } = useAuth();
  const [notices, setNotices] = useState<CircularNotice[]>(NOTICES);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newAudience, setNewAudience] = useState('All Parents');
  const [sendSms, setSendSms] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [sendPush, setSendPush] = useState(true);

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    const channels: ('SMS' | 'Email' | 'Push')[] = [];
    if (sendSms) channels.push('SMS');
    if (sendEmail) channels.push('Email');
    if (sendPush) channels.push('Push');

    const created: CircularNotice = {
      id: `NOT-0${notices.length + 1}`,
      title: newTitle,
      category: 'Notice',
      targetAudience: newAudience,
      date: new Date().toISOString().split('T')[0],
      content: newContent,
      channels,
    };

    setNotices([created, ...notices]);
    setShowBroadcastModal(false);
    setNewTitle('');
    setNewContent('');
    addToast('Broadcast Dispatched', `Transmitted via ${channels.join(', ')} to ${newAudience}.`, 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Communications & Notification Engine"
        subtitle="Institutional circulars, multi-channel automated parent alerts, and push broadcasts."
        breadcrumbs={[
          { label: 'Communications', view: 'communication' },
          { label: 'Circulars & Alerts' },
        ]}
        actions={
          <button
            onClick={() => setShowBroadcastModal(true)}
            className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>Publish Broadcast</span>
          </button>
        }
      />

      {/* Broadcast Cards */}
      <div className="space-y-3.5 sm:space-y-4">
        {notices.map((n) => (
          <div
            key={n.id}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs"
          >
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                      n.category === 'Urgent'
                        ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                        : n.category === 'Academic'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                        : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {n.category}
                  </span>
                  <span className="text-xs text-slate-400 font-mono">{n.date}</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  {n.title}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                {n.channels.map((ch) => (
                  <span
                    key={ch}
                    className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 flex items-center gap-1"
                  >
                    {ch === 'SMS' && <Smartphone className="w-3 h-3 text-emerald-500" />}
                    {ch === 'Email' && <Mail className="w-3 h-3 text-blue-500" />}
                    {ch === 'Push' && <Bell className="w-3 h-3 text-amber-500" />}
                    <span>{ch}</span>
                  </span>
                ))}
              </div>
            </div>

            <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {n.content}
            </p>

            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>Audience: <strong>{n.targetAudience}</strong></span>
              </span>
              <button
                onClick={() => addToast('Resent Notice', `Resent alert to ${n.targetAudience}.`, 'info')}
                className="text-blue-600 dark:text-blue-400 font-semibold hover:underline min-h-[36px] flex items-center"
              >
                Resend Notice
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Broadcast Composer Modal */}
      <Modal
        isOpen={showBroadcastModal}
        onClose={() => setShowBroadcastModal(false)}
        title="Compose & Dispatch Circular Broadcast"
        subtitle="Transmit priority notifications via instant SMS, Email and Mobile Push."
        maxWidth="lg"
      >
        <form onSubmit={handleBroadcast} className="space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Notice Subject / Title *
            </label>
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Annual Sports Meet Schedule Announcement"
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Target Audience
            </label>
            <select
              value={newAudience}
              onChange={(e) => setNewAudience(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white cursor-pointer"
            >
              <option value="All Parents">All Enrolled Student Parents</option>
              <option value="Class 10 Parents">Class 10 Parents Only</option>
              <option value="All Faculty">Teaching & Support Faculty</option>
              <option value="Transport Bus Riders">Registered Transit Riders</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Message Content *
            </label>
            <textarea
              required
              rows={4}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="Write the official circular body here..."
              className="w-full px-3 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
            />
          </div>

          {/* Delivery Channels */}
          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-2">
              Select Distribution Channels
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <label className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2.5 cursor-pointer bg-slate-50/50 dark:bg-slate-800/50">
                <input
                  type="checkbox"
                  checked={sendEmail}
                  onChange={(e) => setSendEmail(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-slate-800 dark:text-slate-200 font-medium">Email Broadcast</span>
              </label>
              <label className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2.5 cursor-pointer bg-slate-50/50 dark:bg-slate-800/50">
                <input
                  type="checkbox"
                  checked={sendSms}
                  onChange={(e) => setSendSms(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-slate-800 dark:text-slate-200 font-medium">Instant SMS</span>
              </label>
              <label className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center gap-2.5 cursor-pointer bg-slate-50/50 dark:bg-slate-800/50">
                <input
                  type="checkbox"
                  checked={sendPush}
                  onChange={(e) => setSendPush(e.target.checked)}
                  className="rounded text-blue-600 focus:ring-blue-500 w-4 h-4 cursor-pointer"
                />
                <span className="text-slate-800 dark:text-slate-200 font-medium">Mobile Push</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setShowBroadcastModal(false)}
              className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs"
            >
              Dispatch Broadcast
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
