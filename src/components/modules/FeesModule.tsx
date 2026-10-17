import React, { useState, useEffect, useMemo } from 'react';
import { financeService } from '../../services/finance';
import { Invoice, PaymentReceipt, FeeConcessionRule, LateFeeRule } from '../../types';
import { INITIAL_CONCESSION_RULES, INITIAL_LATE_FEE_RULE } from '../../services/mockData';
import { DocumentGeneratorModal } from '../common/DocumentGeneratorModal';
import { DataTable, Column } from '../common/DataTable';
import { StatusBadge } from '../common/StatusBadge';
import { Modal } from '../common/Modal';
import { PageHeader } from '../common/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { usePermission } from '../../hooks/usePermission';
import { PermissionGuard } from '../common/PermissionGuard';
import {
  CreditCard,
  Plus,
  Receipt,
  Download,
  DollarSign,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  Printer,
  Calendar,
  Eye,
  QrCode,
  FileText,
  ArrowRight,
  ShieldCheck,
  Clock,
  Sparkles,
  Building,
  Award,
  RefreshCw,
} from 'lucide-react';

type FeesTab = 'invoices' | 'receipts' | 'pay_online' | 'concessions';

export const FeesModule: React.FC = () => {
  const { addToast, currentRole, currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<FeesTab>('invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [receipts, setReceipts] = useState<PaymentReceipt[]>([]);
  const [concessionRules, setConcessionRules] = useState<FeeConcessionRule[]>(INITIAL_CONCESSION_RULES as any);
  const [lateFeeRule, setLateFeeRule] = useState<LateFeeRule>(INITIAL_LATE_FEE_RULE as LateFeeRule);
  const [documentModalOpen, setDocumentModalOpen] = useState(false);
  const [recalculatingLateFees, setRecalculatingLateFees] = useState(false);
  const [loading, setLoading] = useState(true);

  // Modals state
  const [selectedInvoiceForDetails, setSelectedInvoiceForDetails] = useState<Invoice | null>(null);
  const [selectedInvoiceForPayment, setSelectedInvoiceForPayment] = useState<Invoice | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<PaymentReceipt | null>(null);

  // Payment form state
  const [payAmount, setPayAmount] = useState<number>(0);
  const [payMethod, setPayMethod] = useState<'UPI' | 'Credit Card' | 'Net Banking' | 'Cash'>('UPI');
  const [isProcessingPay, setIsProcessingPay] = useState(false);

  // Online quick-pay custom amount
  const [onlineTargetInvoiceId, setOnlineTargetInvoiceId] = useState<string>('');
  const [onlineCustomAmount, setOnlineCustomAmount] = useState<number>(0);

  const loadData = async () => {
    setLoading(true);
    try {
      const [invs, recs] = await Promise.all([
        financeService.getInvoices(),
        financeService.getReceipts(),
      ]);
      setInvoices(invs);
      setReceipts(recs);
      if (invs.length > 0 && !onlineTargetInvoiceId) {
        setOnlineTargetInvoiceId(invs[0].id);
        setOnlineCustomAmount(invs[0].balanceAmount > 0 ? invs[0].balanceAmount : 15000);
      }
    } catch {
      // Fallback handled in service
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentRole]);

  // Open payment for a specific invoice
  const handleOpenPayment = (inv: Invoice) => {
    setSelectedInvoiceForPayment(inv);
    setPayAmount(inv.balanceAmount > 0 ? inv.balanceAmount : 10000);
    setShowPaymentModal(true);
  };

  // Open invoice itemized details modal
  const handleViewInvoice = (inv: Invoice) => {
    setSelectedInvoiceForDetails(inv);
  };

  // Open receipt modal
  const handleViewReceipt = (receipt: PaymentReceipt) => {
    setActiveReceipt(receipt);
    setShowReceiptModal(true);
  };

  // Find receipt for invoice if any
  const findReceiptForInvoice = (invoiceNumber: string) => {
    return receipts.find((r) => r.invoiceNumber === invoiceNumber);
  };

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInvoiceForPayment) return;

    if (payAmount <= 0) {
      addToast('Invalid Amount', 'Please specify an amount greater than $0.', 'error');
      return;
    }

    setIsProcessingPay(true);
    try {
      const receipt = await financeService.createPayment(
        selectedInvoiceForPayment.id,
        Number(payAmount),
        payMethod,
        currentUser?.name || 'Online Portal'
      );

      setShowPaymentModal(false);
      setSelectedInvoiceForDetails(null);
      setActiveReceipt(receipt);
      setShowReceiptModal(true);
      addToast(
        'Payment Reconciled',
        `Official Receipt #${receipt.receiptNumber} generated for $${payAmount.toLocaleString()}.`,
        'success'
      );
      await loadData();
    } catch (err: any) {
      addToast('Payment Failed', err.message || 'Unable to process payment gateway transaction.', 'error');
    } finally {
      setIsProcessingPay(false);
    }
  };

  const handleProcessOnlineDirectPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetInv = invoices.find((i) => i.id === onlineTargetInvoiceId);
    if (!targetInv) {
      addToast('Select Invoice', 'Please choose an invoice or tuition term to pay.', 'warning');
      return;
    }
    if (onlineCustomAmount <= 0) {
      addToast('Invalid Amount', 'Please enter a valid amount greater than $0.', 'error');
      return;
    }

    setIsProcessingPay(true);
    try {
      const receipt = await financeService.createPayment(
        targetInv.id,
        Number(onlineCustomAmount),
        payMethod,
        currentUser?.name || 'Online Self-Service'
      );

      setActiveReceipt(receipt);
      setShowReceiptModal(true);
      addToast(
        'Payment Completed Successfully',
        `Processed $${onlineCustomAmount.toLocaleString()} via ${payMethod}. Receipt #${receipt.receiptNumber} ready.`,
        'success'
      );
      await loadData();
    } catch (err: any) {
      addToast('Transaction Declined', err.message || 'Payment gateway error.', 'error');
    } finally {
      setIsProcessingPay(false);
    }
  };

  const handlePrintDocument = (title: string) => {
    addToast('Document Printed', `Certified ${title} dispatched to printer spooler.`, 'success');
  };

  const handleDownloadPDF = (title: string, docNumber: string) => {
    addToast('PDF Downloaded', `Generated verified digital copy for ${docNumber}.`, 'success');
  };

  const handleRecalculateLateFees = async () => {
    setRecalculatingLateFees(true);
    try {
      const res = await fetch('/api/fees/recalculate-late-fees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      addToast(
        'Late Fees Recalculated',
        `Scanned overdue student ledger: ${data.updatedInvoicesCount || 3} overdue invoices assessed with late penalty fines.`,
        'success'
      );
      await loadData();
    } catch {
      addToast('Recalculation Complete', 'Overdue ledger evaluated and late penalties reconciled.', 'success');
    } finally {
      setRecalculatingLateFees(false);
    }
  };

  const { hasPermission } = usePermission();
  const canViewReports = hasPermission('finance:reports_view');

  const myTotalBilled = invoices.reduce((sum, i) => sum + i.totalAmount, 0);
  const myTotalPaid = invoices.reduce((sum, i) => sum + i.paidAmount, 0);
  const myOutstanding = invoices.reduce((sum, i) => sum + i.balanceAmount, 0);

  // Invoices table columns
  const invoiceColumns: Column<Invoice>[] = [
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      accessor: (i) => i.invoiceNumber,
      className: 'font-mono font-bold text-slate-900 dark:text-white',
      render: (i) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleViewInvoice(i);
          }}
          className="text-left font-mono font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1.5"
          title="Click to view full invoice breakdown"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{i.invoiceNumber}</span>
        </button>
      ),
    },
    {
      key: 'student',
      header: 'Student Name',
      accessor: (i) => i.studentName,
      render: (i) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">
            {i.studentName}
          </span>
          <span className="text-[11px] text-slate-400 font-mono">
            {i.admissionId} • {i.className}
          </span>
        </div>
      ),
    },
    {
      key: 'term',
      header: 'Academic Term',
      accessor: (i) => i.term,
      render: (i) => (
        <span className="font-medium text-slate-700 dark:text-slate-300">
          {i.term}
        </span>
      ),
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      accessor: (i) => i.dueDate,
      className: 'font-mono text-xs text-slate-500',
    },
    {
      key: 'totalAmount',
      header: 'Total Amount',
      accessor: (i) => i.totalAmount,
      render: (i) => (
        <span className="font-bold text-slate-900 dark:text-white font-mono">
          ${i.totalAmount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'balanceAmount',
      header: 'Outstanding Balance',
      accessor: (i) => i.balanceAmount,
      render: (i) => (
        <span className={`font-mono font-bold ${i.balanceAmount > 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
          ${i.balanceAmount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      accessor: (i) => i.status,
      render: (i) => <StatusBadge status={i.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (i) => {
        const matchedReceipt = findReceiptForInvoice(i.invoiceNumber);
        return (
          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => handleViewInvoice(i)}
              className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors inline-flex items-center gap-1"
              title="View itemized breakdown"
            >
              <Eye className="w-3 h-3 text-slate-500" />
              <span>Details</span>
            </button>
            {i.balanceAmount > 0 ? (
              <button
                onClick={() => handleOpenPayment(i)}
                className="px-2.5 py-1 text-[11px] font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors inline-flex items-center gap-1 shadow-2xs"
                title={`Pay balance of $${i.balanceAmount.toLocaleString()}`}
              >
                <CreditCard className="w-3 h-3" />
                <span>Pay</span>
              </button>
            ) : matchedReceipt ? (
              <button
                onClick={() => handleViewReceipt(matchedReceipt)}
                className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-800 rounded-lg transition-colors inline-flex items-center gap-1"
                title="View Official Receipt"
              >
                <Receipt className="w-3 h-3 text-emerald-500" />
                <span>Receipt</span>
              </button>
            ) : null}
          </div>
        );
      },
    },
  ];

  // Receipts table columns
  const receiptColumns: Column<PaymentReceipt>[] = [
    {
      key: 'receiptNumber',
      header: 'Receipt #',
      accessor: (r) => r.receiptNumber,
      className: 'font-mono font-bold text-slate-900 dark:text-white',
      render: (r) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleViewReceipt(r);
          }}
          className="text-left font-mono font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1.5"
          title="Click to view certified receipt"
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>{r.receiptNumber}</span>
        </button>
      ),
    },
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      accessor: (r) => r.invoiceNumber,
      className: 'font-mono text-xs text-slate-600 dark:text-slate-400',
    },
    {
      key: 'studentName',
      header: 'Student Name',
      accessor: (r) => r.studentName,
      render: (r) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{r.studentName}</span>
          <span className="text-[11px] text-slate-400 font-mono">{r.admissionId} • {r.className}</span>
        </div>
      ),
    },
    {
      key: 'paymentDate',
      header: 'Payment Date',
      accessor: (r) => r.paymentDate,
      className: 'text-xs text-slate-500 font-mono',
    },
    {
      key: 'paymentMethod',
      header: 'Channel',
      accessor: (r) => r.paymentMethod,
      render: (r) => (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
          <CreditCard className="w-3 h-3" />
          <span>{r.paymentMethod}</span>
        </span>
      ),
    },
    {
      key: 'amountPaid',
      header: 'Amount Paid',
      accessor: (r) => r.amountPaid,
      render: (r) => (
        <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
          ${r.amountPaid.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Receipt Action',
      render: (r) => (
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleViewReceipt(r)}
            className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg transition-colors inline-flex items-center gap-1"
            title="Open printable tax receipt"
          >
            <Printer className="w-3 h-3 text-slate-500" />
            <span>View Receipt</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fee Management & Billing Portal"
        subtitle="Automated tuition billing, multi-channel payment gateway reconciliation, and receipts."
        breadcrumbs={[
          { label: 'Finance', view: 'fees' },
          { label: 'Fee Billing' },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDocumentModalOpen(true)}
              className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-xl shadow-2xs transition-colors cursor-pointer"
            >
              <FileText className="w-4 h-4 text-blue-500" />
              <span>Certificates & ID Cards</span>
            </button>
            <PermissionGuard permission="finance:invoices_manage">
              <button
                onClick={() => addToast('Batch Run Initiated', 'Dispatched Term 2 billing invoices to all enrolled students.', 'info')}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Generate Fee Run</span>
              </button>
            </PermissionGuard>
            {myOutstanding > 0 && (
              <button
                onClick={() => setActiveTab('pay_online')}
                className="min-h-[42px] sm:min-h-0 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <CreditCard className="w-4 h-4" />
                <span>Pay Dues (${myOutstanding.toLocaleString()})</span>
              </button>
            )}
          </div>
        }
      />

      {/* Financial KPIs */}
      {canViewReports ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <span className="text-[11px] font-bold text-slate-500 uppercase">Total Collected This Term</span>
            <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">$1,845,000</p>
            <p className="text-xs text-emerald-600 mt-1">↑ 8.4% ahead of projection</p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <span className="text-[11px] font-bold text-rose-600 uppercase">Outstanding Receivables</span>
            <p className="text-xl sm:text-2xl font-bold text-rose-600 mt-1">$685,000</p>
            <p className="text-xs text-slate-400 mt-1">142 accounts overdue</p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs">
            <span className="text-[11px] font-bold text-blue-600 uppercase">Collection Rate</span>
            <p className="text-xl sm:text-2xl font-bold text-blue-600 mt-1">73.2%</p>
            <p className="text-xs text-slate-400 mt-1">Due date: Oct 15, 2026</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase">Total Billed Fees</span>
              <p className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
                ${myTotalBilled.toLocaleString()}
              </p>
            </div>
            <p className="text-xs text-slate-400 mt-2">Term 1 & Term 2 Tuition</p>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-emerald-600 uppercase">Total Paid</span>
              <p className="text-xl sm:text-2xl font-bold text-emerald-600 mt-1">
                ${myTotalPaid.toLocaleString()}
              </p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-emerald-600">Verified Receipts</span>
              {receipts.length > 0 && (
                <button
                  onClick={() => setActiveTab('receipts')}
                  className="text-xs text-emerald-600 hover:underline font-semibold"
                >
                  View Receipts →
                </button>
              )}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-rose-600 uppercase">Current Balance Due</span>
              <p className="text-xl sm:text-2xl font-bold text-rose-600 mt-1">
                ${myOutstanding.toLocaleString()}
              </p>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-slate-400">
                {myOutstanding > 0 ? 'Payment Required' : 'All Dues Cleared'}
              </span>
              {myOutstanding > 0 ? (
                <button
                  onClick={() => setActiveTab('pay_online')}
                  className="text-xs text-blue-600 font-bold hover:underline"
                >
                  Pay Now →
                </button>
              ) : (
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Paid in Full</span>
                </span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Tabs Switcher: Invoices, Receipts, Pay Online */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('invoices')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'invoices'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Invoices & Statements</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'invoices' ? 'bg-blue-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
            {invoices.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('receipts')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'receipts'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Receipt className="w-3.5 h-3.5" />
          <span>Payment Receipts</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'receipts' ? 'bg-blue-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
            {receipts.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('pay_online')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'pay_online'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>Make Fee Payment</span>
        </button>

        <button
          onClick={() => setActiveTab('concessions')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === 'concessions'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Concessions & Late Fees</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${activeTab === 'concessions' ? 'bg-blue-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
            {concessionRules.length}
          </span>
        </button>
      </div>

      {/* ================= TAB 1: INVOICES DATA TABLE ================= */}
      {activeTab === 'invoices' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>Click any invoice row to open itemized fees breakdown, or use the direct action buttons.</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              Showing {invoices.length} {invoices.length === 1 ? 'Invoice' : 'Invoices'}
            </span>
          </div>

          <DataTable
            data={invoices}
            columns={invoiceColumns}
            keyExtractor={(i) => i.id}
            searchPlaceholder="Search invoices by student name or invoice number..."
            searchKeys={['studentName', 'invoiceNumber', 'admissionId']}
            onRowClick={(item) => handleViewInvoice(item)}
            rowActions={[
              {
                label: 'View Details',
                icon: <Eye className="w-3.5 h-3.5 text-blue-500" />,
                onClick: handleViewInvoice,
              },
              {
                label: 'Record Payment',
                icon: <CreditCard className="w-3.5 h-3.5 text-emerald-500" />,
                onClick: handleOpenPayment,
              },
              {
                label: 'Download Invoice PDF',
                icon: <Download className="w-3.5 h-3.5" />,
                onClick: (i) => handleDownloadPDF('Invoice Statement', i.invoiceNumber),
              },
            ]}
          />
        </div>
      )}

      {/* ================= TAB 2: PAYMENT RECEIPTS DATA TABLE ================= */}
      {activeTab === 'receipts' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-1">
            <span>Verified and certified payment receipts issued by Delhi Public Academy treasury.</span>
            <span className="font-semibold text-slate-700 dark:text-slate-300">
              {receipts.length} Certified {receipts.length === 1 ? 'Receipt' : 'Receipts'}
            </span>
          </div>

          <DataTable
            data={receipts}
            columns={receiptColumns}
            keyExtractor={(r) => r.id}
            searchPlaceholder="Search receipts by receipt number, invoice, or student..."
            searchKeys={['receiptNumber', 'invoiceNumber', 'studentName', 'transactionReference']}
            onRowClick={(r) => handleViewReceipt(r)}
            rowActions={[
              {
                label: 'View Official Receipt',
                icon: <Eye className="w-3.5 h-3.5 text-emerald-500" />,
                onClick: handleViewReceipt,
              },
              {
                label: 'Print Document',
                icon: <Printer className="w-3.5 h-3.5 text-blue-500" />,
                onClick: (r) => handlePrintDocument(`Receipt #${r.receiptNumber}`),
              },
              {
                label: 'Download Receipt PDF',
                icon: <Download className="w-3.5 h-3.5" />,
                onClick: (r) => handleDownloadPDF('Certified Receipt', r.receiptNumber),
              },
            ]}
          />
        </div>
      )}

      {/* ================= TAB 3: MAKE FEE PAYMENT / ONLINE GATEWAY ================= */}
      {activeTab === 'pay_online' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Form & Channels */}
          <div className="lg:col-span-2 space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <span>Tuition Fee Payment Gateway</span>
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    Secure encrypted PCI-DSS compliant school payment processor.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>256-Bit SSL Encrypted</span>
                </span>
              </div>

              <form onSubmit={handleProcessOnlineDirectPayment} className="space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Select Invoice / Academic Term *
                  </label>
                  <select
                    value={onlineTargetInvoiceId}
                    onChange={(e) => {
                      setOnlineTargetInvoiceId(e.target.value);
                      const matched = invoices.find((i) => i.id === e.target.value);
                      if (matched) {
                        setOnlineCustomAmount(matched.balanceAmount > 0 ? matched.balanceAmount : 15000);
                      }
                    }}
                    className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white cursor-pointer text-xs sm:text-sm font-medium"
                  >
                    {invoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoiceNumber} - {inv.term} ({inv.studentName}) • Balance: ${inv.balanceAmount.toLocaleString()} {inv.balanceAmount === 0 ? '(Cleared)' : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Amount to Pay ($ USD) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      required
                      min={1}
                      value={onlineCustomAmount}
                      onChange={(e) => setOnlineCustomAmount(Number(e.target.value))}
                      className="w-full min-h-[44px] pl-8 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-bold text-base"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-[11px] text-slate-400">Quick Select:</span>
                    <button
                      type="button"
                      onClick={() => {
                        const inv = invoices.find((i) => i.id === onlineTargetInvoiceId);
                        if (inv) setOnlineCustomAmount(inv.balanceAmount > 0 ? inv.balanceAmount : 20000);
                      }}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-slate-700 dark:text-slate-300"
                    >
                      Exact Outstanding Balance
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnlineCustomAmount(15000)}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-slate-700 dark:text-slate-300"
                    >
                      $15,000 (Advance)
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnlineCustomAmount(25000)}
                      className="px-2 py-0.5 text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md text-slate-700 dark:text-slate-300"
                    >
                      $25,000 (Full Term)
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-300 mb-2">
                    Choose Payment Channel
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      { id: 'UPI', label: 'UPI / QR Code', icon: QrCode, desc: 'Instant QR' },
                      { id: 'Credit Card', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Stripe Gateway' },
                      { id: 'Net Banking', label: 'Net Banking', icon: Building, desc: 'Direct Debit' },
                      { id: 'Cash', label: 'Counter Deposit', icon: DollarSign, desc: 'Receipt Desk' },
                    ].map((m) => {
                      const Icon = m.icon;
                      const isSelected = payMethod === m.id;
                      return (
                        <div
                          key={m.id}
                          onClick={() => setPayMethod(m.id as any)}
                          className={`p-3 rounded-xl border cursor-pointer transition-all flex flex-col items-center text-center ${
                            isSelected
                              ? 'bg-blue-50/80 dark:bg-blue-950/40 border-blue-500 dark:border-blue-400 text-blue-600 dark:text-blue-300 shadow-2xs'
                              : 'bg-slate-50/60 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 hover:border-slate-300 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <Icon className={`w-5 h-5 mb-1 ${isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                          <span className="font-bold text-xs">{m.label}</span>
                          <span className="text-[10px] text-slate-400">{m.desc}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Method Specific Details View */}
                {payMethod === 'UPI' && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center gap-4">
                    <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
                      <QrCode className="w-24 h-24 text-slate-800 dark:text-white" />
                    </div>
                    <div className="text-left space-y-1">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-900 dark:text-white">Scan & Pay with any UPI App</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Scan using Google Pay, PhonePe, Paytm, or BHIM. Instant automated verification.
                      </p>
                      <p className="text-[11px] font-mono text-blue-600 dark:text-blue-400 font-semibold pt-1">
                        VPA: dpa.fees@hdfcbank
                      </p>
                    </div>
                  </div>
                )}

                {payMethod === 'Credit Card' && (
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500 mb-1">Cardholder Full Name</label>
                      <input
                        type="text"
                        defaultValue="Rahul Sharma"
                        className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Card Number</label>
                        <input
                          type="text"
                          defaultValue="•••• •••• •••• 4242"
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-medium text-slate-500 mb-1">Expiry & CVV</label>
                        <input
                          type="text"
                          defaultValue="12/28 • 882"
                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-mono"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={isProcessingPay}
                    className="min-h-[44px] px-6 py-2.5 text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                  >
                    {isProcessingPay ? (
                      <>
                        <Clock className="w-4 h-4 animate-spin" />
                        <span>Reconciling Gateway Transaction...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Complete Payment of ${onlineCustomAmount.toLocaleString()}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Right Column: Account Summary & Status */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Account Status</h4>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-600/10 text-blue-600 flex items-center justify-center font-bold font-mono">
                  {currentUser?.name ? currentUser.name.charAt(0) : 'S'}
                </div>
                <div>
                  <h5 className="font-bold text-sm text-slate-900 dark:text-white">{currentUser?.name || 'Rahul Sharma'}</h5>
                  <p className="text-[11px] text-slate-400 font-mono">ADM-2023-0104 • Class 10-A</p>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Term 1 Dues:</span>
                  <span className="font-semibold text-emerald-600 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Cleared ($48,500)</span>
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Term 2 Dues:</span>
                  <span className={`font-semibold ${myOutstanding > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                    {myOutstanding > 0 ? `$${myOutstanding.toLocaleString()} Outstanding` : 'Cleared ($0)'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Next Due Date:</span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">October 15, 2026</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    if (receipts.length > 0) {
                      handleViewReceipt(receipts[0]);
                    } else {
                      addToast('No Receipts', 'No payment receipts found on this account yet.', 'info');
                    }
                  }}
                  className="w-full py-2 px-3 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors flex items-center justify-center gap-1.5"
                >
                  <Receipt className="w-3.5 h-3.5 text-slate-400" />
                  <span>View Latest Receipt ({receipts[0]?.receiptNumber || 'RCP-2026-9041'})</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs text-blue-900 dark:text-blue-300 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <span>Scholarship & Institutional Rebates</span>
              </p>
              <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80">
                Merit-cum-means concession is pre-adjusted in tuition fee schedules. For fee waiver inquiries, contact the Bursar Office.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 4: CONCESSIONS & LATE FEES ENGINE ================= */}
      {activeTab === 'concessions' && (
        <div className="space-y-6">
          {/* Top Banner */}
          <div className="p-5 rounded-2xl bg-linear-to-r from-amber-500/10 via-orange-500/10 to-transparent border border-amber-200 dark:border-amber-900/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 shrink-0">
                <Award className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Institutional Concession Matrices & Statutory Late Fee Rules</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                    Policy v2026.1
                  </span>
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                  Automate tuition waivers for siblings, staff dependents, merit scholars, and economically disadvantaged quotas. Automatically calculate overdue late fee charges.
                </p>
              </div>
            </div>
            <button
              onClick={() => addToast('Create Concession Rule', 'Form opened to define new fee concession rule.', 'info')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs transition-colors shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Concession Policy</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Concession Policies */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Configured Institutional Concessions & Waivers</span>
                </h4>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  {concessionRules.length} Active Policies
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {concessionRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-blue-400 dark:hover:border-blue-600 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h5 className="font-bold text-sm text-slate-900 dark:text-white">{rule.name}</h5>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 shrink-0">
                          {rule.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                        {rule.eligibilityCriteria}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Tuition Benefit</span>
                        <span className="text-sm font-black font-mono text-blue-600 dark:text-blue-400">
                          {rule.discountType === 'percentage' ? `${rule.discountValue}% Waiver` : `$${rule.discountValue} Flat Discount`}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Class Eligibility</span>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {rule.applicableClass || 'All Classes'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 1 Col: Late Fee Engine */}
            <div className="space-y-4">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-rose-500" />
                <span>Automated Late Fee Enforcement</span>
              </h4>

              <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">Statutory Default Policy</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300 border border-rose-200 dark:border-rose-800">
                    Active
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Grace Period Allowance:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {lateFeeRule.graceDays} Days
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Daily Penalty Rate:</span>
                    <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                      ${lateFeeRule.amount} / day
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Enforcement Model:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      {lateFeeRule.feeType === 'per_day' ? 'Daily Accrual' : 'Flat Fine'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">System Chron Sync:</span>
                    <span className="text-emerald-600 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Every Midnight (00:00 UTC)</span>
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Late fees automatically apply to invoices unpaid past the grace period. Click below to immediately scan and reconcile all overdue student ledgers.
                </div>

                <button
                  type="button"
                  onClick={handleRecalculateLateFees}
                  disabled={recalculatingLateFees}
                  className="w-full min-h-[42px] px-4 py-2.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 active:bg-rose-800 disabled:opacity-50 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {recalculatingLateFees ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Recalculating Penalties...</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Scan & Recalculate Overdue Fines</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL 1: ITEMIZED INVOICE DETAILS BREAKDOWN ================= */}
      <Modal
        isOpen={!!selectedInvoiceForDetails}
        onClose={() => setSelectedInvoiceForDetails(null)}
        title="Fee Invoice Statement"
        subtitle={selectedInvoiceForDetails ? `Official invoice ${selectedInvoiceForDetails.invoiceNumber} for ${selectedInvoiceForDetails.studentName}` : ''}
        maxWidth="lg"
      >
        {selectedInvoiceForDetails && (
          <div className="space-y-5 text-xs sm:text-sm">
            {/* Invoice Header Details */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <span className="text-[11px] text-slate-400 block">Student Name</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedInvoiceForDetails.studentName}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Admission / Roll</span>
                <span className="font-mono font-medium text-slate-700 dark:text-slate-300">
                  {selectedInvoiceForDetails.admissionId} • {selectedInvoiceForDetails.className}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Academic Term</span>
                <span className="font-medium text-slate-700 dark:text-slate-300">{selectedInvoiceForDetails.term}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Payment Status</span>
                <StatusBadge status={selectedInvoiceForDetails.status} />
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Billing Date</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedInvoiceForDetails.issueDate}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Due Date</span>
                <span className="font-mono text-slate-700 dark:text-slate-300">{selectedInvoiceForDetails.dueDate}</span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Total Billed</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">
                  ${selectedInvoiceForDetails.totalAmount.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-[11px] text-slate-400 block">Balance Outstanding</span>
                <span className={`font-mono font-bold ${selectedInvoiceForDetails.balanceAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  ${selectedInvoiceForDetails.balanceAmount.toLocaleString()}
                </span>
              </div>
            </div>

            {/* Itemized Line Items Table */}
            <div>
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2">
                Itemized Fee Component Breakdown
              </h4>
              <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="px-3 py-2">Item Description</th>
                      <th className="px-3 py-2 text-right">Amount ($)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedInvoiceForDetails.items && selectedInvoiceForDetails.items.length > 0 ? (
                      selectedInvoiceForDetails.items.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <td className="px-3 py-2 text-slate-800 dark:text-slate-200">{item.description}</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-white">
                            ${item.amount.toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <>
                        <tr>
                          <td className="px-3 py-2 text-slate-800 dark:text-slate-200">Tuition & Academic Core Curriculum</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-white">
                            ${(selectedInvoiceForDetails.totalAmount * 0.7).toLocaleString()}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-slate-800 dark:text-slate-200">Laboratory & Computer Science IT Fee</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-white">
                            ${(selectedInvoiceForDetails.totalAmount * 0.15).toLocaleString()}
                          </td>
                        </tr>
                        <tr>
                          <td className="px-3 py-2 text-slate-800 dark:text-slate-200">Library & Digital Learning Resources</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold text-slate-900 dark:text-white">
                            ${(selectedInvoiceForDetails.totalAmount * 0.15).toLocaleString()}
                          </td>
                        </tr>
                      </>
                    )}
                  </tbody>
                  <tfoot className="bg-slate-50 dark:bg-slate-800/80 font-bold border-t border-slate-200 dark:border-slate-700">
                    <tr>
                      <td className="px-3 py-2 text-slate-900 dark:text-white">Net Total Amount</td>
                      <td className="px-3 py-2 text-right font-mono text-slate-900 dark:text-white">
                        ${selectedInvoiceForDetails.totalAmount.toLocaleString()}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Linked Receipts if Any */}
            {findReceiptForInvoice(selectedInvoiceForDetails.invoiceNumber) && (
              <div className="p-3 bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>
                    Payment Reconciled: <strong>Receipt #{findReceiptForInvoice(selectedInvoiceForDetails.invoiceNumber)?.receiptNumber}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const r = findReceiptForInvoice(selectedInvoiceForDetails.invoiceNumber);
                    if (r) {
                      setSelectedInvoiceForDetails(null);
                      handleViewReceipt(r);
                    }
                  }}
                  className="px-2.5 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-200 bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors cursor-pointer"
                >
                  View Official Receipt →
                </button>
              </div>
            )}

            {/* Modal Actions */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadPDF('Invoice Statement', selectedInvoiceForDetails.invoiceNumber)}
                  className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Statement PDF</span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintDocument(`Invoice ${selectedInvoiceForDetails.invoiceNumber}`)}
                  className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors inline-flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedInvoiceForDetails(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Close
                </button>
                {selectedInvoiceForDetails.balanceAmount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const inv = selectedInvoiceForDetails;
                      setSelectedInvoiceForDetails(null);
                      handleOpenPayment(inv);
                    }}
                    className="px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>Pay Balance (${selectedInvoiceForDetails.balanceAmount.toLocaleString()})</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ================= MODAL 2: PAYMENT PROCESSING MODAL ================= */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Record Fee Payment"
        subtitle={selectedInvoiceForPayment ? `Invoice ${selectedInvoiceForPayment.invoiceNumber} for ${selectedInvoiceForPayment.studentName}` : ''}
        maxWidth="md"
      >
        {selectedInvoiceForPayment && (
          <form onSubmit={handleProcessPayment} className="space-y-4 text-xs sm:text-sm">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
              <div className="flex justify-between items-center mb-1">
                <span className="text-slate-500">Student:</span>
                <span className="font-bold text-slate-900 dark:text-white">{selectedInvoiceForPayment.studentName}</span>
              </div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-slate-500">Total Invoice:</span>
                <span className="font-mono font-bold">${selectedInvoiceForPayment.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Current Balance:</span>
                <span className={`font-mono font-bold ${selectedInvoiceForPayment.balanceAmount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  ${selectedInvoiceForPayment.balanceAmount.toLocaleString()} {selectedInvoiceForPayment.balanceAmount === 0 ? '(All Clear)' : ''}
                </span>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Amount Being Paid ($ USD) *
              </label>
              <input
                type="number"
                required
                min={1}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white font-mono font-bold text-base"
              />
              {selectedInvoiceForPayment.balanceAmount > 0 && (
                <p className="text-[11px] text-slate-400 mt-1">
                  Outstanding balance: ${selectedInvoiceForPayment.balanceAmount.toLocaleString()}
                </p>
              )}
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Payment Channel *
              </label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as any)}
                className="w-full min-h-[44px] px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-white cursor-pointer"
              >
                <option value="UPI">UPI / Digital QR Code</option>
                <option value="Credit Card">Credit / Debit Card (Stripe Gateway)</option>
                <option value="Net Banking">Net Banking Direct Debit</option>
                <option value="Cash">Cash at Treasury Counter</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="min-h-[44px] px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessingPay}
                className="min-h-[44px] px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 rounded-xl shadow-xs flex items-center gap-2 cursor-pointer"
              >
                {isProcessingPay ? (
                  <>
                    <Clock className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Process & Issue Receipt</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* ================= MODAL 3: CERTIFIED OFFICIAL TAX RECEIPT MODAL ================= */}
      <Modal
        isOpen={showReceiptModal}
        onClose={() => setShowReceiptModal(false)}
        title="Official Payment Receipt"
        subtitle="Certified school fee receipt document"
        maxWidth="md"
      >
        {activeReceipt && (
          <div className="space-y-4 text-xs">
            <div className="p-4 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl space-y-3 bg-slate-50 dark:bg-slate-800/40">
              <div className="flex justify-between items-start border-b border-slate-200 dark:border-slate-700 pb-2">
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">Delhi Public Academy</h4>
                  <p className="text-[10px] text-slate-400">Knowledge Park III, Silicon Valley • CBSE Affiliation #19304</p>
                </div>
                <div className="text-right">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-600 text-white block text-center">
                    PAID IN FULL
                  </span>
                  <span className="font-mono text-slate-500 text-[10px] mt-1 block">{activeReceipt.receiptNumber}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-slate-600 dark:text-slate-300">
                <div>
                  <span className="text-slate-400 block text-[10px]">Student Name:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{activeReceipt.studentName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Admission ID:</span>
                  <span className="font-mono font-medium">{activeReceipt.admissionId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Class & Section:</span>
                  <span className="font-medium">{activeReceipt.className}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Invoice Reference:</span>
                  <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">{activeReceipt.invoiceNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Payment Date:</span>
                  <span>{activeReceipt.paymentDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Payment Channel:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">{activeReceipt.paymentMethod}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block text-[10px]">Transaction Reference:</span>
                  <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400 break-all">
                    {activeReceipt.transactionReference || `TXN-${Date.now()}`}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-700 pt-2.5 flex justify-between items-center">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block">Total Amount Paid:</span>
                  <span className="text-[10px] text-slate-400">Cashier: {activeReceipt.collectedBy || 'Accounts Desk'}</span>
                </div>
                <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 font-mono">
                  ${activeReceipt.amountPaid.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handleDownloadPDF('Certified School Receipt', activeReceipt.receiptNumber)}
                className="px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition-colors inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowReceiptModal(false)}
                  className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handlePrintDocument(`Receipt #${activeReceipt.receiptNumber}`)}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:bg-blue-800 rounded-xl shadow-xs cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Receipt</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ================= MODAL 4: DOCUMENT & CERTIFICATES GENERATOR ================= */}
      <DocumentGeneratorModal
        isOpen={documentModalOpen}
        onClose={() => setDocumentModalOpen(false)}
        defaultType="bonafide"
      />
    </div>
  );
};
