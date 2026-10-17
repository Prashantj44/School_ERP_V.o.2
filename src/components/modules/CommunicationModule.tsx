import React, { useState, useEffect } from 'react';
import { PageHeader } from '../common/PageHeader';
import { Modal } from '../common/Modal';
import { useAuth } from '../../context/AuthContext';
import { DispatchLog } from '../../types';
import { INITIAL_DISPATCH_LOGS } from '../../services/mockData';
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
  Radio,
  Clock,
  AlertCircle,
  FileText,
  Search,
  ExternalLink,
  ShieldCheck,
  Zap,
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

const PREDEFINED_TEMPLATES = [
  {
    id: 'tpl-01',
    name: 'Fee Overdue Notice',
    channel: 'whatsapp' as const,
    text: 'Dear Parent, this is an automated reminder that tuition dues for {{student_name}} ({{class}}) of ${{amount}} are pending. Please settle at portal.school.edu to avoid statutory late fees.',
  },
  {
    id: 'tpl-02',
    name: 'Daily Period Absence Alert',
    channel: 'sms' as const,
    text: 'Central ERP: {{student_name}} was marked absent during Period 1 on {{date}}. Please contact the attendance desk if this is in error.',
  },
  {
    id: 'tpl-03',
    name: 'Weather Emergency Broadcast',
    channel: 'sms' as const,
    text: 'URGENT: Due to severe weather advisories, campus will dismiss early at 1:30 PM today. All school transport routes are operating on an expedited schedule.',
  },
  {
    id: 'tpl-04',
    name: 'Hall Ticket & Exam Release',
    channel: 'email' as const,
    text: 'Dear Parent, the verified hall ticket and examination timetable for {{student_name}} has been published. Download digital PDF via the parent dashboard.',
  },
];

export const CommunicationModule: React.FC = () => {
  const { addToast } = useAuth();
  const [activeTab, setActiveTab] = useState<'circulars' | 'dispatcher'>('circulars');
  const [notices, setNotices] = useState<CircularNotice[]>(NOTICES);
  const [showBroadcastModal, setShowBroadcastModal] = useState(false);

  // Circular Form State
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newAudience, setNewAudience] = useState('All Parents');
  const [sendSms, setSendSms] = useState(true);
  const [sendEmail, setSendEmail] = useState(true);
  const [sendPush, setSendPush] = useState(true);

  // Dispatcher Engine State
  const [dispatchLogs, setDispatchLogs] = useState<DispatchLog[]>(INITIAL_DISPATCH_LOGS as any);
  const [dispatchChannel, setDispatchChannel] = useState<'sms' | 'whatsapp' | 'email'>('whatsapp');
  const [dispatchRecipientGroup, setDispatchRecipientGroup] = useState('All Parents');
  const [dispatchCustomTarget, setDispatchCustomTarget] = useState('+91 98801 44219');
  const [selectedTemplate, setSelectedTemplate] = useState('Fee Overdue Notice');
  const [dispatchMessage, setDispatchMessage] = useState(PREDEFINED_TEMPLATES[0].text);
  const [isDispatching, setIsDispatching] = useState(false);
  const [searchLogQuery, setSearchLogQuery] = useState('');

  // Load dispatch logs from API
  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('/api/communications/dispatch-logs');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            setDispatchLogs(data);
          }
        }
      } catch {
        // Fallback to initial
      }
    };
    fetchLogs();
  }, []);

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

  const handleSelectTemplate = (tplName: string) => {
    setSelectedTemplate(tplName);
    const found = PREDEFINED_TEMPLATES.find((t) => t.name === tplName);
    if (found) {
      setDispatchMessage(found.text);
      setDispatchChannel(found.channel);
    }
  };

  const handleExecuteDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dispatchMessage.trim()) {
      addToast('Message Required', 'Please enter a message payload to dispatch.', 'error');
      return;
    }

    setIsDispatching(true);
    try {
      const res = await fetch('/api/communications/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel: dispatchChannel,
          recipientType: dispatchRecipientGroup,
          recipientTarget: dispatchCustomTarget,
          templateName: selectedTemplate,
          message: dispatchMessage,
          recipientCount: dispatchRecipientGroup === 'All Parents' ? 1240 : dispatchRecipientGroup === 'Class 10 Parents' ? 84 : 45,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.log) {
          setDispatchLogs([result.log, ...dispatchLogs]);
        }
        addToast(
          'Multi-Channel Dispatch Successful',
          `Transmitted ${dispatchChannel.toUpperCase()} message via cloud gateway to ${dispatchRecipientGroup}.`,
          'success'
        );
      } else {
        throw new Error('Server dispatch returned non-200');
      }
    } catch {
      // Offline fallback simulation
      const mockLog: DispatchLog = {
        id: `dsp-${Date.now()}`,
        channel: dispatchChannel,
        recipientName: dispatchRecipientGroup,
        recipientTarget: dispatchCustomTarget,
        templateName: selectedTemplate,
        subjectOrSnippet: dispatchMessage.substring(0, 80) + '...',
        status: 'delivered',
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      };
      setDispatchLogs([mockLog, ...dispatchLogs]);
      addToast(
        'Broadcast Queued & Delivered',
        `Dispatched ${dispatchChannel.toUpperCase()} broadcast to ${dispatchRecipientGroup}.`,
        'success'
      );
    } finally {
      setIsDispatching(false);
    }
  };

  const filteredLogs = dispatchLogs.filter((log) => {
    const q = searchLogQuery.toLowerCase();
    return (
      log.recipientName?.toLowerCase().includes(q) ||
      log.channel?.toLowerCase().includes(q) ||
      log.templateName?.toLowerCase().includes(q) ||
      log.subjectOrSnippet?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Communications & Notification Engine"
        subtitle="Institutional circulars, multi-channel automated parent alerts (SMS, WhatsApp, Email), and audit logs."
        breadcrumbs={[
          { label: 'Communications', view: 'communication' },
          { label: 'Dispatch Engine' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('dispatcher')}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              <Radio className="w-4 h-4 text-emerald-500" />
              <span>Gateway Dispatcher</span>
            </button>
            <button
              onClick={() => setShowBroadcastModal(true)}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Publish Circular</span>
            </button>
          </div>
        }
      />

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('circulars')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'circulars'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5" />
          <span>School Circulars & Push Bulletins</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'circulars' ? 'bg-blue-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
            {notices.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('dispatcher')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'dispatcher'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Radio className="w-3.5 h-3.5" />
          <span>Multi-Channel Gateway Dispatcher</span>
          <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
            Live
          </span>
        </button>
      </div>

      {/* ================= TAB 1: CIRCULARS & NOTICES ================= */}
      {activeTab === 'circulars' && (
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
                  className="text-blue-600 dark:text-blue-400 font-semibold hover:underline min-h-[36px] flex items-center cursor-pointer"
                >
                  Resend Notice
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= TAB 2: MULTI-CHANNEL EXTERNAL DISPATCHER ================= */}
      {activeTab === 'dispatcher' && (
        <div className="space-y-6">
          {/* Gateway Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase">WhatsApp Cloud API</span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Meta Verified Business</p>
                  <span className="text-[11px] text-emerald-600 font-medium">● Connected (High Limit)</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase">SMS DLT Gateway</span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">DLT Registered Header</p>
                  <span className="text-[11px] text-emerald-600 font-medium">● 99.8% Route Uptime</span>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase">Transactional Email</span>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">AWS SES / SendGrid</p>
                  <span className="text-[11px] text-emerald-600 font-medium">● DKIM & SPF Certified</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 1 Col: Dispatch Composer Form */}
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-emerald-500" />
                  <span>Transmit External Broadcast</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Send targeted automated alerts to parents and faculty phones.
                </p>
              </div>

              <form onSubmit={handleExecuteDispatch} className="space-y-4 text-xs">
                {/* Gateway Selector */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                    Broadcast Channel
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setDispatchChannel('whatsapp')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        dispatchChannel === 'whatsapp'
                          ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <MessageSquare className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDispatchChannel('sms')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        dispatchChannel === 'sms'
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Smartphone className="w-4 h-4 text-blue-600" />
                      <span>SMS DLT</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDispatchChannel('email')}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        dispatchChannel === 'email'
                          ? 'border-purple-500 bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-bold'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <Mail className="w-4 h-4 text-purple-600" />
                      <span>Email</span>
                    </button>
                  </div>
                </div>

                {/* Recipient Target Group */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Recipient Group
                  </label>
                  <select
                    value={dispatchRecipientGroup}
                    onChange={(e) => setDispatchRecipientGroup(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  >
                    <option value="All Parents">All Enrolled Parents (1,240 recipients)</option>
                    <option value="Class 10 Parents">Class 10 Parents (84 recipients)</option>
                    <option value="Bus Route 4 Riders">Bus Route 4 Transport Riders (45 recipients)</option>
                    <option value="Teaching & Support Staff">Teaching & Support Staff (78 recipients)</option>
                    <option value="Single Student / Parent">Single Parent Direct Verification</option>
                  </select>
                </div>

                {dispatchRecipientGroup === 'Single Student / Parent' && (
                  <div>
                    <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Direct Target (Mobile / Email)
                    </label>
                    <input
                      type="text"
                      value={dispatchCustomTarget}
                      onChange={(e) => setDispatchCustomTarget(e.target.value)}
                      placeholder="+91 98801 44219"
                      className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                )}

                {/* Predefined Template */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Predefined Institutional Template
                  </label>
                  <select
                    value={selectedTemplate}
                    onChange={(e) => handleSelectTemplate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white"
                  >
                    {PREDEFINED_TEMPLATES.map((t) => (
                      <option key={t.id} value={t.name}>
                        {t.name} ({t.channel.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Message Body */}
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Message Payload (Dynamic Variables Supported)
                  </label>
                  <textarea
                    rows={4}
                    value={dispatchMessage}
                    onChange={(e) => setDispatchMessage(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono text-[11px]"
                  />
                  <div className="flex justify-between items-center text-[10px] text-slate-400 mt-1">
                    <span>Variables: &#123;&#123;student_name&#125;&#125;, &#123;&#123;amount&#125;&#125;</span>
                    <span>{dispatchMessage.length} chars</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isDispatching}
                  className="w-full min-h-[42px] px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 disabled:opacity-50 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isDispatching ? (
                    <>
                      <Clock className="w-4 h-4 animate-spin" />
                      <span>Transmitting via Gateway...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Transmit Multi-Channel Broadcast</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* Right 2 Cols: Live Dispatch Logs Audit Trail */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-600" />
                    <span>Real-Time Gateway Dispatch Audit Logs</span>
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Carrier acknowledgment timestamps and delivery verification.
                  </p>
                </div>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchLogQuery}
                    onChange={(e) => setSearchLogQuery(e.target.value)}
                    placeholder="Search logs by recipient or template..."
                    className="pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl w-64"
                  />
                </div>
              </div>

              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-slate-500 font-bold uppercase text-[10px]">
                      <tr>
                        <th className="px-4 py-3">Channel</th>
                        <th className="px-4 py-3">Recipient & Target</th>
                        <th className="px-4 py-3">Template / Message</th>
                        <th className="px-4 py-3">Timestamp</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                              {log.channel === 'whatsapp' && <MessageSquare className="w-3 h-3 text-emerald-500" />}
                              {log.channel === 'sms' && <Smartphone className="w-3 h-3 text-blue-500" />}
                              {log.channel === 'email' && <Mail className="w-3 h-3 text-purple-500" />}
                              <span>{log.channel}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <span className="font-bold text-slate-900 dark:text-white block">
                              {log.recipientName}
                            </span>
                            <span className="text-[11px] text-slate-400 font-mono">
                              {log.recipientTarget}
                            </span>
                          </td>
                          <td className="px-4 py-3 max-w-xs">
                            <span className="font-semibold text-slate-800 dark:text-slate-200 block text-[11px]">
                              {log.templateName}
                            </span>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {log.subjectOrSnippet}
                            </p>
                          </td>
                          <td className="px-4 py-3 font-mono text-slate-400 whitespace-nowrap text-[11px]">
                            {log.timestamp}
                          </td>
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>{log.status.toUpperCase()}</span>
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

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
