import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import { MobileTabs } from '../common/MobileTabs';
import { ChartCard } from '../common/ChartCard';
import { DashboardHero } from '../common/DashboardHero';
import {
  CreditCard,
  TrendingUp,
  DollarSign,
  AlertCircle,
  FileText,
  Download,
  PlusCircle,
  ArrowUpRight,
  CheckCircle2,
  Receipt,
  Send,
  ShieldCheck,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

const COLLECTION_MONTHS = [
  { month: 'Apr', amount: 520000 },
  { month: 'May', amount: 480000 },
  { month: 'Jun', amount: 610000 },
  { month: 'Jul', amount: 580000 },
  { month: 'Aug', amount: 720000 },
  { month: 'Sep', amount: 370000 },
];

const PAYMENT_METHODS = [
  { name: 'Online / UPI', value: 58, color: '#2563eb' },
  { name: 'Net Banking / NEFT', value: 24, color: '#0ea5e9' },
  { name: 'Credit / Debit Card', value: 12, color: '#10b981' },
  { name: 'Demand Draft / Cash', value: 6, color: '#f59e0b' },
];

export const FinanceDashboard: React.FC = () => {
  const { setActiveView, addToast } = useAuth();
  const [mobileTab, setMobileTab] = useState<'overview' | 'inflow' | 'channels'>('overview');

  return (
    <div className="space-y-6">
      {/* Finance Dashboard Hero */}
      <DashboardHero
        illustrationType="finance"
        badgeText="Treasury & Bursar Desk"
        title="Institutional Financial Health"
        subtitle="Real-time accounts receivable, transaction reconciliations, and fee invoicing."
        quickStats={[
          { label: 'Annual Target', value: '$3.28M Realized' },
          { label: 'Collection Rate', value: '88.4%' },
          { label: 'Overdue Dues', value: '$685K (38 Accounts)' },
        ]}
        actionButton={{
          label: 'Generate Batch Invoices',
          icon: PlusCircle,
          onClick: () => setActiveView('fees'),
        }}
      />

      {/* Action Row */}
      <div className="hidden sm:flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveView('fees')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Generate Invoices</span>
          </button>
          <button
            onClick={() => {
              addToast('Export Generated', 'Audit-compliant balance sheet exported to CSV.', 'success');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export Statement</span>
          </button>
        </div>
        <div className="text-xs text-slate-500 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Automated Bank Feeds Synced 5 mins ago</span>
        </div>
      </div>

      {/* MOBILE QUICK ACTIONS */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Collect Payment"
          subtitle="Cash / POS receipt"
          icon={Receipt}
          color="emerald"
          onClick={() => setActiveView('fees')}
        />
        <QuickAction
          title="Fee Invoices"
          subtitle="Generate batch"
          icon={CreditCard}
          color="blue"
          onClick={() => setActiveView('fees')}
        />
        <QuickAction
          title="Defaulter Alert"
          subtitle="38 overdue accounts"
          icon={Send}
          badge="Overdue"
          color="amber"
          onClick={() => {
            addToast('SMS Dispatch', 'Dispatched reminder notices to 38 overdue accounts.', 'info');
          }}
        />
        <QuickAction
          title="Audit Trail"
          subtitle="Reconciliation logs"
          icon={ShieldCheck}
          color="purple"
          onClick={() => setActiveView('audit_logs')}
        />
      </div>

      {/* MOBILE TABS */}
      <div className="sm:hidden">
        <MobileTabs
          activeTab={mobileTab}
          onChange={(tab) => setMobileTab(tab as any)}
          tabs={[
            { id: 'overview', label: 'Overview' },
            { id: 'inflow', label: 'Monthly Inflow' },
            { id: 'channels', label: 'Payment Channels' },
          ]}
        />
      </div>

      {/* KPI Cards */}
      <div className={`${mobileTab === 'overview' ? 'block' : 'hidden sm:block'}`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Today's Collections"
            value="$48,500"
            category="finance"
            subtitle="18 transactions settled"
            trend={{ value: '+12% vs avg', isPositive: true }}
            icon={CreditCard}
          />
          <StatCard
            title="September Inflow"
            value="$370,000"
            category="finance"
            subtitle="92% of budget target"
            trend={{ value: 'On schedule', isPositive: true }}
            icon={DollarSign}
            progress={92}
          />
          <StatCard
            title="Outstanding Dues"
            value="$685,000"
            category="alerts"
            subtitle="112 uncollected accounts"
            trend={{ value: '38 overdue notices', isPositive: false }}
            icon={AlertCircle}
            progress={32}
            onClick={() => setActiveView('fees')}
          />
          <StatCard
            title="Collection Rate"
            value="88.4%"
            category="attendance"
            subtitle="Fiscal Year 2025-2026"
            trend={{ value: '+4.2% YoY', isPositive: true }}
            icon={TrendingUp}
            progress={88.4}
          />
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Collection Trend */}
        <div className={`lg:col-span-2 ${mobileTab === 'inflow' ? 'block' : 'hidden sm:block'}`}>
          <ChartCard
            title="Monthly Inflow Realization ($)"
            subtitle="Tuition, transport, laboratory, and library revenue streams"
            actionLabel="Total: $3.28M"
          >
            <div className="h-64 sm:h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={COLLECTION_MONTHS} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#64748b' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `$${v / 1000}k`}
                  />
                  <Tooltip
                    formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Collections']}
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.9)',
                      borderRadius: '12px',
                      border: 'none',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="amount" fill="#2563eb" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>

        {/* Payment Methods */}
        <div className={`bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-5 shadow-xs ${mobileTab === 'channels' ? 'block' : 'hidden sm:block'}`}>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
            Payment Gateway Mix
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Settlement channels breakdown
          </p>

          <div className="space-y-3.5">
            {PAYMENT_METHODS.map((pm, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-xs font-semibold mb-1.5">
                  <span className="text-slate-700 dark:text-slate-300">{pm.name}</span>
                  <span className="text-slate-900 dark:text-white font-mono font-bold">{pm.value}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${pm.value}%`, backgroundColor: pm.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs">
            <p className="font-bold text-blue-900 dark:text-blue-200">Gateway Reconciliation</p>
            <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80 mt-1 leading-relaxed">
              Online settlement webhooks 100% synchronized. Zero transaction disputes pending.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
