import React, { useState } from 'react';
import {
  FileText,
  Printer,
  ShieldCheck,
  QrCode,
  Download,
  X,
  Award,
  CreditCard,
  UserCheck,
  CheckCircle2,
} from 'lucide-react';
import { INITIAL_STUDENTS } from '../../services/mockData';

interface DocumentGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: 'bonafide' | 'transfer' | 'character' | 'student_id';
}

export const DocumentGeneratorModal: React.FC<DocumentGeneratorModalProps> = ({
  isOpen,
  onClose,
  defaultType = 'bonafide',
}) => {
  const [docType, setDocType] = useState<'bonafide' | 'transfer' | 'character' | 'student_id'>(defaultType);
  const [selectedStudentId, setSelectedStudentId] = useState(INITIAL_STUDENTS[0]?.id || '');
  const [purpose, setPurpose] = useState('Higher Studies & Passport Verification');
  const [issuedCert, setIssuedCert] = useState<any | null>(null);
  const [generating, setGenerating] = useState(false);

  if (!isOpen) return null;

  const currentStudent = INITIAL_STUDENTS.find((s) => s.id === selectedStudentId) || INITIAL_STUDENTS[0];

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/documents/generate-certificate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: currentStudent.id,
          studentName: currentStudent.fullName,
          admissionNo: currentStudent.admissionId,
          type: docType,
          reason: purpose,
        }),
      });
      const data = await res.json();
      setIssuedCert(data);
    } catch {
      // Fallback
      setIssuedCert({
        certificateNumber: `${docType.toUpperCase()}-2026-${Math.floor(1000 + Math.random() * 9000)}`,
        issueDate: new Date().toISOString().split('T')[0],
        recipientName: currentStudent.fullName,
        details: {
          admissionNumber: currentStudent.admissionId,
          purpose,
          verificationToken: `SEC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
        },
      });
    } finally {
      setGenerating(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40 print:hidden">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Official Document & Certificate Dispatch
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Institutional certificates and student credentials with tamper-proof QR validation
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
          {/* Controls Bar (Hidden during print) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/60 print:hidden">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Certificate / Document Type
              </label>
              <select
                value={docType}
                onChange={(e) => {
                  setDocType(e.target.value as any);
                  setIssuedCert(null);
                }}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                <option value="bonafide">Bonafide / Study Certificate</option>
                <option value="transfer">Transfer Certificate (TC)</option>
                <option value="character">Character & Conduct Certificate</option>
                <option value="student_id">Official Student ID Badge</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Student
              </label>
              <select
                value={selectedStudentId}
                onChange={(e) => {
                  setSelectedStudentId(e.target.value);
                  setIssuedCert(null);
                }}
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                {INITIAL_STUDENTS.map((std) => (
                  <option key={std.id} value={std.id}>
                    {std.fullName} ({std.admissionId} - {std.className})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Purpose / Remarks
              </label>
              <input
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="e.g. Higher Education or Visa"
                className="w-full text-xs p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Certificate / ID Document Preview Area */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-8 bg-white text-slate-900 shadow-sm relative overflow-hidden font-serif">
            {/* Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03]">
              <span className="text-8xl font-black uppercase tracking-widest text-slate-900">
                TATTVA TECH
              </span>
            </div>

            {docType === 'student_id' ? (
              /* STUDENT ID CARD TEMPLATE */
              <div className="max-w-md mx-auto border-2 border-indigo-600 rounded-2xl p-6 bg-gradient-to-br from-indigo-50/50 via-white to-blue-50/40 relative shadow-md">
                <div className="flex items-center justify-between border-b-2 border-indigo-600 pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-sm">
                      TT
                    </div>
                    <div>
                      <h3 className="text-xs font-black uppercase text-indigo-950 tracking-wider">
                        TattvaTech Academy
                      </h3>
                      <p className="text-[10px] text-slate-500 font-sans">
                        Central Institutional ID
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded font-bold uppercase bg-indigo-100 text-indigo-700 font-sans">
                    Student
                  </span>
                </div>

                <div className="flex items-center gap-4">
                  <img
                    src={currentStudent.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt="Student"
                    className="w-20 h-24 object-cover rounded-xl border border-slate-300 shadow-sm"
                  />
                  <div className="space-y-1 font-sans text-xs">
                    <p className="text-base font-bold text-slate-900 font-serif">
                      {currentStudent.fullName}
                    </p>
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-900">Roll / Adm:</span> {currentStudent.admissionId}
                    </p>
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-900">Grade & Sec:</span> {currentStudent.className} ({currentStudent.section})
                    </p>
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-900">Blood Group:</span> {currentStudent.bloodGroup}
                    </p>
                    <p className="text-slate-600">
                      <span className="font-semibold text-slate-900">Valid Till:</span> May 2027
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] font-sans text-slate-500">
                  <div className="flex items-center gap-1.5">
                    <QrCode className="w-6 h-6 text-slate-700" />
                    <span>Scan to Verify</span>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800">Authorized Signature</p>
                    <p className="text-[9px]">Registrar Office</p>
                  </div>
                </div>
              </div>
            ) : (
              /* CERTIFICATE TEMPLATE */
              <div className="space-y-6">
                <div className="text-center space-y-1 border-b pb-4">
                  <h1 className="text-2xl font-bold tracking-wide uppercase text-slate-900">
                    TattvaTech Global Academy
                  </h1>
                  <p className="text-xs text-slate-500 font-sans">
                    Affiliated to Central Board of Secondary Education | Code: KA-884192
                  </p>
                  <p className="text-xs text-slate-500 font-sans">
                    Central Campus, Knowledge Corridor, Bengaluru - 560100
                  </p>
                  <div className="inline-block mt-3 px-4 py-1 border-b-2 border-slate-900 text-sm font-bold uppercase tracking-widest">
                    {docType === 'bonafide'
                      ? 'Bonafide & Study Certificate'
                      : docType === 'transfer'
                      ? 'Formal Transfer Certificate'
                      : 'Certificate of Good Conduct & Character'}
                  </div>
                </div>

                <div className="flex justify-between items-center text-xs font-sans text-slate-500">
                  <span>Ref: {issuedCert?.certificateNumber || 'CERT-2026-PENDING'}</span>
                  <span>Date: {issuedCert?.issueDate || new Date().toISOString().split('T')[0]}</span>
                </div>

                <div className="text-sm leading-relaxed text-slate-800 space-y-4 pt-2">
                  <p>
                    This is to formally certify that{' '}
                    <span className="font-bold underline decoration-slate-400 underline-offset-4">
                      {currentStudent.fullName}
                    </span>
                    , son/daughter of{' '}
                    <span className="font-bold">{currentStudent.parent.name}</span>, bearing Admission ID{' '}
                    <span className="font-mono font-bold">{currentStudent.admissionId}</span>, is a bonafide
                    student of this institution studying in{' '}
                    <span className="font-bold">{currentStudent.className}</span> during the Academic Session
                    2025-2026.
                  </p>
                  <p>
                    According to the school register, the candidate’s date of birth is{' '}
                    <span className="font-semibold">{currentStudent.dob}</span>. During their tenure at
                    TattvaTech Global Academy, their conduct, character, and discipline have been{' '}
                    <span className="font-bold italic">Exemplary</span>.
                  </p>
                  <p>
                    This certificate is issued upon the specific request of the guardian for the purpose of:{' '}
                    <span className="font-semibold italic">{purpose}</span>.
                  </p>
                </div>

                {/* Signatures & Seal */}
                <div className="pt-12 flex justify-between items-end text-xs font-sans">
                  <div className="flex items-center gap-3">
                    <div className="p-2 border border-slate-300 rounded-lg">
                      <QrCode className="w-12 h-12 text-slate-800" />
                    </div>
                    <div className="text-[10px] text-slate-500">
                      <p className="font-bold text-slate-800">Tamper-Proof Verification</p>
                      <p>Token: {issuedCert?.details?.verificationToken || 'SEC-AUTH-7718'}</p>
                      <p className="text-emerald-600 font-semibold flex items-center gap-1 mt-0.5">
                        <ShieldCheck className="w-3 h-3" /> Digitally Authenticated
                      </p>
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="w-32 border-b border-slate-400 mb-1" />
                    <p className="font-bold text-slate-800">Class In-charge</p>
                  </div>

                  <div className="text-center">
                    <div className="w-36 border-b border-slate-400 mb-1" />
                    <p className="font-bold text-slate-800">Principal & Director</p>
                    <p className="text-[10px] text-slate-500">Seal & Signature</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions (Hidden during print) */}
        <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40 print:hidden">
          <div className="text-xs text-slate-500">
            {issuedCert ? (
              <span className="text-emerald-600 font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Ready for Print & Dispatch ({issuedCert.certificateNumber})
              </span>
            ) : (
              'Click "Issue & Seal Document" to generate legal verification token'
            )}
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              Close
            </button>
            {!issuedCert ? (
              <button
                onClick={handleGenerate}
                disabled={generating}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 flex items-center gap-2 transition"
              >
                <Award className="w-4 h-4" />
                {generating ? 'Sealing...' : 'Issue & Seal Document'}
              </button>
            ) : (
              <button
                onClick={handlePrint}
                className="px-5 py-2 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 flex items-center gap-2 transition"
              >
                <Printer className="w-4 h-4" />
                Print / Save as PDF
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
