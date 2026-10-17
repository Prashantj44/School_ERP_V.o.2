import React, { useState, useEffect } from 'react';
import {
  DollarSign,
  Download,
  Play,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  Printer,
  X,
  CreditCard,
  Building,
  RefreshCw,
  TrendingUp,
  Receipt,
} from 'lucide-react';
import { SalaryStructure, PayslipRecord } from '../../types';
import { INITIAL_SALARY_STRUCTURES, INITIAL_PAYSLIPS, INITIAL_EMPLOYEES } from '../../services/mockData';

export const PayrollModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'run' | 'structures'>('run');
  const [selectedMonth, setSelectedMonth] = useState('October 2026');
  const [structures, setStructures] = useState<SalaryStructure[]>(INITIAL_SALARY_STRUCTURES as any);
  const [payslips, setPayslips] = useState<PayslipRecord[]>(INITIAL_PAYSLIPS as any);
  const [loading, setLoading] = useState(false);
  const [runningPayroll, setRunningPayroll] = useState(false);
  const [activeSlip, setActiveSlip] = useState<PayslipRecord | null>(null);

  const fetchPayroll = async () => {
    setLoading(true);
    try {
      const [strRes, slpRes] = await Promise.all([
        fetch('/api/payroll/structures'),
        fetch(`/api/payroll/payslips?month=${encodeURIComponent(selectedMonth)}`),
      ]);
      if (strRes.ok) setStructures(await strRes.json());
      if (slpRes.ok) {
        const data = await slpRes.json();
        if (data && data.length > 0) setPayslips(data);
      }
    } catch {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayroll();
  }, [selectedMonth]);

  const handleRunPayroll = async () => {
    setRunningPayroll(true);
    try {
      const res = await fetch('/api/payroll/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ month: selectedMonth }),
      });
      if (res.ok) {
        fetchPayroll();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRunningPayroll(false);
    }
  };

  const handleDownloadBankFile = () => {
    window.location.href = `/api/payroll/export-bank-file?month=${encodeURIComponent(selectedMonth)}`;
  };

  const filteredSlips = payslips.filter((p) => p.month === selectedMonth);
  const totalNet = filteredSlips.reduce((acc, p) => acc + (p.netPayable || 0), 0);
  const totalGross = filteredSlips.reduce((acc, p) => acc + (p.grossEarnings || 0), 0);
  const totalDeductions = filteredSlips.reduce((acc, p) => acc + (p.totalDeductions || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <CreditCard className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            Payroll Engine & Staff Compensation
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Automated statutory tax deduction, monthly disbursement runs, and bank payment batch files
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="text-xs font-semibold p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
          >
            <option value="October 2026">October 2026</option>
            <option value="September 2026">September 2026</option>
            <option value="August 2026">August 2026</option>
          </select>

          <button
            onClick={handleDownloadBankFile}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center gap-2 transition"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            Bank Batch (NACH/NEFT)
          </button>

          <button
            onClick={handleRunPayroll}
            disabled={runningPayroll}
            className="px-4 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 flex items-center gap-2 transition disabled:opacity-50"
          >
            {runningPayroll ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            Run Payroll Cycle
          </button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Disbursed Net Pay</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            ₹{totalNet.toLocaleString()}
          </p>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">
            {filteredSlips.length} employees compensated
          </span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Gross Salary Baseline</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            ₹{totalGross.toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">Basic + Allowances</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Statutory Deductions</p>
          <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1">
            ₹{totalDeductions.toLocaleString()}
          </p>
          <span className="text-[10px] text-slate-400 mt-1 block">PF + Professional Tax + TDS</span>
        </div>
        <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 font-medium">Bank Batch Status</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">Verified</p>
          <span className="text-[10px] text-emerald-600 font-semibold mt-1 block">
            NEFT / RTGS Ready
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6">
        <button
          onClick={() => setActiveTab('run')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition relative ${
            activeTab === 'run'
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Disbursement Register ({selectedMonth})
          {activeTab === 'run' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('structures')}
          className={`pb-3 text-xs font-bold uppercase tracking-wider transition relative ${
            activeTab === 'structures'
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Institutional Salary Structures ({structures.length})
          {activeTab === 'structures' && (
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-600 dark:bg-emerald-400 rounded-full" />
          )}
        </button>
      </div>

      {/* TAB 1: RUNNING REGISTER */}
      {activeTab === 'run' && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-sm overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Payslip Ref</th>
                <th className="p-4">Employee</th>
                <th className="p-4">Designation</th>
                <th className="p-4">Gross Earnings</th>
                <th className="p-4">Deductions</th>
                <th className="p-4">Net Payable</th>
                <th className="p-4">Disbursement Status</th>
                <th className="p-4 text-right">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredSlips.map((slip) => (
                <tr key={slip.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <td className="p-4 font-mono font-bold text-slate-700 dark:text-slate-300">
                    {slip.payslipNumber}
                  </td>
                  <td className="p-4">
                    <p className="font-bold text-slate-900 dark:text-white">{slip.employeeName}</p>
                    <p className="text-[11px] text-slate-500">{slip.department}</p>
                  </td>
                  <td className="p-4 text-slate-600 dark:text-slate-400">{slip.designation}</td>
                  <td className="p-4 font-semibold text-slate-800 dark:text-slate-200">
                    ₹{slip.grossEarnings?.toLocaleString()}
                  </td>
                  <td className="p-4 text-rose-600 dark:text-rose-400">
                    -₹{slip.totalDeductions?.toLocaleString()}
                  </td>
                  <td className="p-4 font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                    ₹{slip.netPayable?.toLocaleString()}
                  </td>
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 flex items-center gap-1 w-max">
                      <CheckCircle2 className="w-3 h-3" /> Transferred
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => setActiveSlip(slip)}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5 ml-auto transition"
                    >
                      <Receipt className="w-3.5 h-3.5" />
                      View Slip
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 2: SALARY STRUCTURES */}
      {activeTab === 'structures' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {structures.map((st) => (
            <div
              key={st.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4"
            >
              <div className="flex justify-between items-start border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{st.name}</h3>
                  <p className="text-xs text-slate-500">{st.designation}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Net Pay</p>
                  <p className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    ₹{st.netPay?.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Earnings</p>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Basic Pay:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      ₹{st.basicPay?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">HRA (30%):</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      ₹{st.hra?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Transport:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      ₹{st.transportAllowance?.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1">
                    <span className="font-bold">Gross Salary:</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      ₹{st.grossPay?.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Statutory Deductions</p>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Provident Fund (PF):</span>
                    <span className="font-semibold text-rose-600">₹{st.providentFund?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">TDS Tax:</span>
                    <span className="font-semibold text-rose-600">₹{st.tdsTax?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Prof. Tax (PT):</span>
                    <span className="font-semibold text-rose-600">₹{st.professionalTax}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1">
                    <span className="font-bold">Total Deductions:</span>
                    <span className="font-bold text-rose-600">
                      ₹{(st.providentFund + st.tdsTax + st.professionalTax)?.toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Individual Payslip Modal */}
      {activeSlip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-xl p-6 shadow-2xl relative font-sans">
            <button
              onClick={() => setActiveSlip(null)}
              className="absolute right-4 top-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 print:hidden"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Payslip Voucher Header */}
            <div className="border-b border-slate-200 dark:border-slate-800 pb-4 text-center">
              <h2 className="text-lg font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                TattvaTech Global Academy
              </h2>
              <p className="text-xs text-slate-500">Official Monthly Salary Voucher & Slip</p>
              <div className="inline-block mt-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-bold text-xs rounded-full">
                For Month: {activeSlip.month}
              </div>
            </div>

            {/* Employee Meta Details */}
            <div className="grid grid-cols-2 gap-3 text-xs my-4 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
              <div>
                <p className="text-slate-500">Employee Name:</p>
                <p className="font-bold text-slate-900 dark:text-white">{activeSlip.employeeName}</p>
              </div>
              <div>
                <p className="text-slate-500">Employee ID:</p>
                <p className="font-mono font-bold text-slate-900 dark:text-white">{activeSlip.employeeId}</p>
              </div>
              <div>
                <p className="text-slate-500">Department:</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{activeSlip.department}</p>
              </div>
              <div>
                <p className="text-slate-500">Designation:</p>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{activeSlip.designation}</p>
              </div>
            </div>

            {/* Earnings vs Deductions Table */}
            <div className="grid grid-cols-2 gap-4 text-xs border-y border-slate-200 dark:border-slate-800 py-3">
              <div className="space-y-1.5">
                <p className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">
                  Earnings
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Basic Pay:</span>
                  <span>₹{activeSlip.basicPay?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">HRA Allowance:</span>
                  <span>₹{activeSlip.hra?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Special Allowances:</span>
                  <span>₹{activeSlip.allowances?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-slate-200 dark:border-slate-700">
                  <span>Gross Pay:</span>
                  <span>₹{activeSlip.grossEarnings?.toLocaleString()}</span>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">
                  Deductions
                </p>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Provident Fund (PF):</span>
                  <span>₹{activeSlip.pfDeduction?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">TDS Income Tax:</span>
                  <span>₹{activeSlip.taxDeduction?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">Unpaid Leaves:</span>
                  <span>₹{activeSlip.unpaidLeaveDeduction || 0}</span>
                </div>
                <div className="flex justify-between font-bold pt-1 border-t border-slate-200 dark:border-slate-700 text-rose-600">
                  <span>Total Deductions:</span>
                  <span>₹{activeSlip.totalDeductions?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Net Amount Banner */}
            <div className="mt-4 p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 flex justify-between items-center">
              <div>
                <p className="text-[10px] uppercase font-bold text-emerald-800 dark:text-emerald-300">
                  Net Amount Transferred
                </p>
                <p className="text-xs text-slate-500 font-mono">Ref: {activeSlip.transferRef || 'NEFT-AUTO'}</p>
              </div>
              <p className="text-2xl font-black text-emerald-700 dark:text-emerald-300">
                ₹{activeSlip.netPayable?.toLocaleString()}
              </p>
            </div>

            {/* Print action */}
            <div className="flex justify-end gap-3 mt-4 print:hidden">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Voucher
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
