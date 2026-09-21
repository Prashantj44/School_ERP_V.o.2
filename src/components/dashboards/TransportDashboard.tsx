import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { StatCard } from '../common/StatCard';
import { QuickAction } from '../common/QuickAction';
import {
  Bus,
  MapPin,
  Users,
  ShieldCheck,
  PhoneCall,
  Clock,
  CheckCircle2,
  Radio,
  AlertTriangle,
  FileSpreadsheet,
} from 'lucide-react';

export const TransportDashboard: React.FC = () => {
  const { setActiveView, addToast } = useAuth();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Fleet Operations & GPS Telematics
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Real-time bus tracking, driver assignments, route safety, and student manifests.
          </p>
        </div>

        <button
          onClick={() => setActiveView('transport')}
          className="min-h-[42px] sm:min-h-0 w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors"
        >
          <Bus className="w-4 h-4" />
          <span>View Fleet Map & Routes</span>
        </button>
      </div>

      {/* MOBILE QUICK ACTIONS */}
      <div className="sm:hidden grid grid-cols-2 gap-2.5">
        <QuickAction
          title="Poll Fleet GPS"
          subtitle="18 nodes active"
          icon={Radio}
          color="emerald"
          badge="Live"
          onClick={() => {
            addToast('GPS Ping', 'Polled live coordinates from 18 IoT bus nodes.', 'info');
          }}
        />
        <QuickAction
          title="Bus Manifest"
          subtitle="420 student riders"
          icon={FileSpreadsheet}
          color="blue"
          onClick={() => setActiveView('transport')}
        />
        <QuickAction
          title="Dispatch Hotline"
          subtitle="Contact supervisor"
          icon={PhoneCall}
          color="purple"
          onClick={() => {
            addToast('Fleet Dispatch', 'Connecting to Head of Transit Transport Desk...', 'info');
          }}
        />
        <QuickAction
          title="Report Incident"
          subtitle="Traffic / Breakdown"
          icon={AlertTriangle}
          color="rose"
          onClick={() => {
            addToast('Emergency Incident', 'Opened transport alert broadcasting prompt.', 'warning');
          }}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <StatCard
          title="Active Vehicles"
          value="18 / 18"
          subtitle="All buses operational"
          trend={{ value: '100% readiness', isPositive: true }}
          icon={Bus}
          onClick={() => setActiveView('transport')}
        />
        <StatCard
          title="Transit Students"
          value="420"
          subtitle="Registered bus riders"
          icon={Users}
          onClick={() => setActiveView('transport')}
        />
        <StatCard
          title="Morning Trips"
          value="100% Done"
          subtitle="Zero incidents recorded"
          trend={{ value: 'Avg delay: 0m', isPositive: true }}
          icon={CheckCircle2}
        />
        <StatCard
          title="GPS Health"
          value="Optimal"
          subtitle="All telemetry pings active"
          icon={ShieldCheck}
        />
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">
          Live Route Status & Telemetry
        </h3>
        <div className="space-y-2.5 text-xs">
          {[
            { route: 'Route 1 - Whitefield Express', bus: 'KA-01-EA-9020', driver: 'Suresh Kumar', phone: '+91 98765 11220', students: '38/40', status: 'On Schedule' },
            { route: 'Route 4 - Indiranagar Line', bus: 'KA-01-EA-9021', driver: 'Ramesh Gowda', phone: '+91 98765 11223', students: '42/45', status: 'On Schedule' },
            { route: 'Route 7 - Koramangala Ring', bus: 'KA-01-EA-9022', driver: 'Manjunath P', phone: '+91 98765 11225', students: '34/40', status: 'On Schedule' },
          ].map((r, idx) => (
            <div
              key={idx}
              className="p-3 sm:p-3.5 rounded-xl border border-slate-200/70 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50 dark:bg-slate-800/30"
            >
              <div>
                <p className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">{r.route}</p>
                <p className="text-slate-500 dark:text-slate-400 text-[11px] mt-0.5">
                  Bus {r.bus} • Driver: {r.driver} ({r.phone}) • Riders: {r.students}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 self-start sm:self-center">
                {r.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
