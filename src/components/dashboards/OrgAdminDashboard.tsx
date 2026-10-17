import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  GraduationCap,
  TrendingUp,
  MapPin,
  Plus,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Award,
  CalendarCheck,
  CheckCircle2,
  X,
  CreditCard,
} from 'lucide-react';
import { INITIAL_CAMPUSES } from '../../services/mockData';

export const OrgAdminDashboard: React.FC = () => {
  const [campuses, setCampuses] = useState<any[]>(INITIAL_CAMPUSES);
  const [loading, setLoading] = useState(false);
  const [addCampusOpen, setAddCampusOpen] = useState(false);
  const [newCampus, setNewCampus] = useState({
    name: '',
    code: '',
    city: 'Bengaluru',
    state: 'Karnataka',
  });

  const fetchMetrics = async () => {
    try {
      const res = await fetch('/api/org/metrics');
      if (res.ok) {
        const data = await res.json();
        if (data.campuses) setCampuses(data.campuses);
      }
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, []);

  const handleCreateCampus = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/org/campuses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCampus),
      });
      if (res.ok) {
        setAddCampusOpen(false);
        fetchMetrics();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalStudents = campuses.reduce((acc, c) => acc + (c.studentCount || 0), 0);
  const totalStaff = campuses.reduce((acc, c) => acc + (c.staffCount || 0), 0);
  const avgAttendance = (
    campuses.reduce((acc, c) => acc + (c.attendanceAvg || 95), 0) / (campuses.length || 1)
  ).toFixed(1);
  const avgCollection = (
    campuses.reduce((acc, c) => acc + (c.feeCollectionRate || 85), 0) / (campuses.length || 1)
  ).toFixed(1);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300">
              Trustee Board & Super Admin View
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            Global Knowledge Academy Trust
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Multi-Campus Executive Governance, Infrastructure Utilization & Financial Consolidation
          </p>
        </div>

        <button
          onClick={() => setAddCampusOpen(true)}
          className="px-4 py-2 text-xs font-bold rounded-xl bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-500/20 flex items-center gap-2 transition"
        >
          <Plus className="w-4 h-4" />
          Add Branch Campus
        </button>
      </div>

      {/* Network KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Affiliated Campuses</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {campuses.length} Branches
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">
            Karnataka & Regional Zones
          </span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Network Student Population</p>
          <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">
            {totalStudents.toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Across all academic tiers</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Total Faculty & Staff</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            {totalStaff.toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Educators & Admin Personnel</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Consolidated Fee Realization</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {avgCollection}%
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">
            Avg Attendance: {avgAttendance}%
          </span>
        </div>
      </div>

      {/* Multi-Campus Comparative Matrix */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Institutional Branch Directory & Health Index
            </h2>
            <p className="text-xs text-slate-500">Live synchronization with campus node databases</p>
          </div>
          <span className="text-xs text-slate-400">All Campuses Active</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Campus / Branch Name</th>
                <th className="p-4">Code</th>
                <th className="p-4">Location</th>
                <th className="p-4">Enrolled Students</th>
                <th className="p-4">Faculty Count</th>
                <th className="p-4">Fee Collection</th>
                <th className="p-4">Avg Attendance</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {campuses.map((camp) => (
                <tr key={camp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition">
                  <td className="p-4 font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-purple-600" />
                    {camp.name}
                  </td>
                  <td className="p-4 font-mono font-bold text-slate-600 dark:text-slate-400">
                    {camp.code}
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-400">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      {camp.city}, {camp.state || 'Karnataka'}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-purple-700 dark:text-purple-300">
                    {camp.studentCount || 0} Students
                  </td>
                  <td className="p-4 text-slate-700 dark:text-slate-300">
                    {camp.staffCount || 0} Staff
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${camp.feeCollectionRate || 85}%` }}
                        />
                      </div>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {camp.feeCollectionRate || 85}%
                      </span>
                    </div>
                  </td>
                  <td className="p-4 font-bold text-emerald-600 dark:text-emerald-400">
                    {camp.attendanceAvg || 95}%
                  </td>
                  <td className="p-4 text-right">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300">
                      Active Node
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Campus Modal */}
      {addCampusOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">
              Register New Branch Campus
            </h3>
            <form onSubmit={handleCreateCampus} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Campus Full Name</label>
                <input
                  type="text"
                  required
                  value={newCampus.name}
                  onChange={(e) => setNewCampus({ ...newCampus, name: e.target.value })}
                  placeholder="e.g. South Horizon International Campus"
                  className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Branch Code</label>
                  <input
                    type="text"
                    required
                    value={newCampus.code}
                    onChange={(e) => setNewCampus({ ...newCampus, code: e.target.value })}
                    placeholder="e.g. SOUTH-04"
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={newCampus.city}
                    onChange={(e) => setNewCampus({ ...newCampus, city: e.target.value })}
                    className="w-full p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setAddCampusOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold"
                >
                  Register Campus
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
