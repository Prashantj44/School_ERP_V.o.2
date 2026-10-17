import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertCircle,
  CheckCircle2,
  X,
  RefreshCw,
  FileText,
  Users,
} from 'lucide-react';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  target: 'students' | 'staff';
  onSuccess?: () => void;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
  target,
  onSuccess,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [parsedRows, setParsedRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [importResult, setImportResult] = useState<{
    success: boolean;
    importedCount?: number;
    skippedCount?: number;
    errors?: string[];
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const sampleCsvHeader =
    target === 'students'
      ? 'First Name,Last Name,Admission No,Class,Parent Name,Parent Phone,Email,Gender\nAarav,Sharma,ADM-2026-101,10-A,Rajesh Sharma,9876543210,aarav.s@school.edu,Male\nDiya,Patel,ADM-2026-102,9-B,Kiran Patel,9876543211,diya.p@school.edu,Female\nIshaan,Verma,ADM-2026-103,11-Science,Amit Verma,9876543212,ishaan.v@school.edu,Male'
      : 'Employee ID,Name,Email,Phone,Role,Department,Designation,Salary,Qualification\nEMP-801,Dr. Ananya Roy,ananya.r@school.edu,9876543220,Teacher,Academics,Senior Physics Lecturer,58000,Ph.D. Physics\nEMP-802,Vikram Mehra,vikram.m@school.edu,9876543221,Teacher,Mathematics,Head of Mathematics,62000,M.Sc, B.Ed';

  const downloadSampleCsv = () => {
    const blob = new Blob([sampleCsvHeader], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${target}_sample_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const parseCsvText = (text: string) => {
    const lines = text
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length < 2) {
      setParsedRows([]);
      return;
    }
    const headers = lines[0].split(',').map((h) => h.replace(/^["']|["']$/g, '').trim());
    const rows = lines.slice(1).map((line) => {
      const values = line.split(',').map((v) => v.replace(/^["']|["']$/g, '').trim());
      const obj: any = {};
      headers.forEach((h, idx) => {
        obj[h] = values[idx] || '';
      });
      return obj;
    });
    setParsedRows(rows);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0];
    if (uploadedFile) {
      setFile(uploadedFile);
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        setRawText(text);
        parseCsvText(text);
      };
      reader.readAsText(uploadedFile);
    }
  };

  const handleManualTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setRawText(text);
    parseCsvText(text);
  };

  const handleImport = async () => {
    if (parsedRows.length === 0) return;
    setLoading(true);
    setImportResult(null);

    try {
      const endpoint =
        target === 'students' ? '/api/bulk/import/students' : '/api/bulk/import/staff';
      const body =
        target === 'students' ? { students: parsedRows } : { staff: parsedRows };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();

      if (res.ok) {
        setImportResult({
          success: true,
          importedCount: data.importedCount,
          skippedCount: data.skippedCount || 0,
          errors: data.errors || [],
        });
        if (onSuccess) onSuccess();
      } else {
        setImportResult({
          success: false,
          errors: [data.error || 'Failed to complete bulk ingestion'],
        });
      }
    } catch (err: any) {
      setImportResult({
        success: false,
        errors: [err.message || 'Network error occurred during import'],
      });
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setRawText('');
    setParsedRows([]);
    setImportResult(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Bulk Onboarding: {target === 'students' ? 'Students Directory' : 'Staff & Faculty'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload CSV or Excel text to ingest multi-record rosters in seconds
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Download Sample & Upload Zone */}
          <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between p-4 rounded-xl bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="w-8 h-8 text-blue-600 dark:text-blue-400 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-blue-950 dark:text-blue-200">
                  Standard Data Schema
                </h4>
                <p className="text-xs text-blue-700/80 dark:text-blue-300/80">
                  Download the official CSV format to avoid column mapping discrepancies.
                </p>
              </div>
            </div>
            <button
              onClick={downloadSampleCsv}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-white dark:bg-slate-800 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-slate-700 shadow-sm hover:bg-blue-50 dark:hover:bg-slate-700 flex items-center justify-center gap-2 transition"
            >
              <Download className="w-4 h-4" />
              Download Template
            </button>
          </div>

          {/* Drag & Drop Upload Container */}
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl p-6 text-center cursor-pointer transition bg-slate-50/50 dark:bg-slate-900/50 group"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".csv,.txt"
              className="hidden"
            />
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 group-hover:bg-blue-50 dark:group-hover:bg-blue-900/30 group-hover:text-blue-600 flex items-center justify-center transition">
              <UploadCloud className="w-6 h-6" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-800 dark:text-slate-200">
              {file ? file.name : 'Click or drag & drop CSV file here'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Supports .csv up to 10MB (UTF-8 encoded)
            </p>
          </div>

          {/* Or Paste Raw Text */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Or Paste CSV Data Directly:
              </label>
              {rawText && (
                <button
                  onClick={resetForm}
                  className="text-xs text-slate-400 hover:text-rose-500 transition"
                >
                  Clear All
                </button>
              )}
            </div>
            <textarea
              rows={4}
              value={rawText}
              onChange={handleManualTextChange}
              placeholder="First Name,Last Name,Admission No,Class..."
              className="w-full text-xs font-mono p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* Validation & Preview Roster */}
          {parsedRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Parsed {parsedRows.length} Records for Ingestion Preview:
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  Showing first {Math.min(parsedRows.length, 5)} rows
                </span>
              </div>

              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto max-h-48">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800/80 sticky top-0 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      {Object.keys(parsedRows[0]).slice(0, 6).map((key) => (
                        <th key={key} className="p-2.5 whitespace-nowrap">
                          {key}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {parsedRows.slice(0, 5).map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                        {Object.keys(row).slice(0, 6).map((key) => (
                          <td key={key} className="p-2.5 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                            {row[key] || '-'}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Result Alert */}
          {importResult && (
            <div
              className={`p-4 rounded-xl border flex items-start gap-3 ${
                importResult.success
                  ? 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
              }`}
            >
              {importResult.success ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-500" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />
              )}
              <div className="text-xs space-y-1">
                <p className="font-bold">
                  {importResult.success
                    ? `Successfully onboarded ${importResult.importedCount} records into the active database!`
                    : 'Ingestion encountered an error.'}
                </p>
                {importResult.skippedCount ? (
                  <p>Skipped {importResult.skippedCount} rows with missing mandatory fields.</p>
                ) : null}
                {importResult.errors && importResult.errors.length > 0 && (
                  <ul className="list-disc list-inside space-y-0.5 text-rose-700 dark:text-rose-400">
                    {importResult.errors.slice(0, 3).map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
          <button
            type="button"
            onClick={resetForm}
            disabled={loading}
            className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition"
          >
            Reset
          </button>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleImport}
              disabled={loading || parsedRows.length === 0}
              className="px-5 py-2 text-xs font-bold rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-500/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Ingesting Data...
                </>
              ) : (
                <>
                  <UploadCloud className="w-3.5 h-3.5" />
                  Ingest {parsedRows.length > 0 ? `${parsedRows.length} Records` : 'Now'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
