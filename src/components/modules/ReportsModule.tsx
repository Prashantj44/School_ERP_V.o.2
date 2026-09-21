import React, { useState } from 'react';
import { PageHeader } from '../common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Filter,
  BarChart3,
  Users,
  CreditCard,
  Bus,
  CheckCircle2,
} from 'lucide-react';

interface ReportTemplate {
  id: string;
  name: string;
  category: string;
  description: string;
  frequency: string;
  icon: any;
}

const REPORT_TEMPLATES: ReportTemplate[] = [
  { id: 'RPT-1', name: 'Comprehensive Fee Realization & Ageing Ledger', category: 'Finance', description: 'Detailed account receivable by term, student ID, and outstanding bucket (>30, >60, >90 days).', frequency: 'Monthly', icon: CreditCard },
  { id: 'RPT-2', name: 'Institutional Attendance Compliance & Absence Audit', category: 'Academic', description: 'Daily, weekly, and chronic absenteeism logs with aggregate percentages across all campus sections.', frequency: 'Weekly', icon: Users },
  { id: 'RPT-3', name: 'Term Examination Grade Curve & Standard Deviation', category: 'Evaluation', description: 'Accreditation-compliant assessment metrics, subject averages, and grade distribution histograms.', frequency: 'Term End', icon: BarChart3 },
  { id: 'RPT-4', name: 'Fleet Telematics & Route Transit Capacity', category: 'Transport', description: 'Ridership utilization, route duration logs, boarding logs, and maintenance logs.', frequency: 'Daily', icon: Bus },
];

export const ReportsModule: React.FC = () => {
  const { addToast } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const handleExport = (repName: string, format: string) => {
    addToast('Report Export Initiated', `Generated ${repName} as ${format.toUpperCase()}. Download ready.`, 'success');
  };

  const filteredReports = selectedCategory === 'All'
    ? REPORT_TEMPLATES
    : REPORT_TEMPLATES.filter((r) => r.category === selectedCategory);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional Analytics & Reporting Desk"
        subtitle="Generate audit-ready statutory compliance, financial balances, and student performance datasets."
        breadcrumbs={[
          { label: 'Reports & Analytics', view: 'reports' },
          { label: 'Audit Center' },
        ]}
      />

      {/* Category filter pills */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        {['All', 'Finance', 'Academic', 'Evaluation', 'Transport'].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50'
            }`}
          >
            {cat} Reports
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {filteredReports.map((tpl) => {
          const IconComponent = tpl.icon;

          return (
            <div
              key={tpl.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-xl p-4 sm:p-5 shadow-2xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 shrink-0">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {tpl.category}
                      </span>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {tpl.name}
                      </h3>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 shrink-0">
                    {tpl.frequency}
                  </span>
                </div>

                <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {tpl.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span className="text-xs text-slate-400 font-medium">Certified exports: CSV, PDF, XLS</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleExport(tpl.name, 'CSV')}
                    className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 active:bg-slate-300 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>CSV</span>
                  </button>
                  <button
                    onClick={() => handleExport(tpl.name, 'PDF')}
                    className="min-h-[44px] flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl transition-colors shadow-2xs"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
