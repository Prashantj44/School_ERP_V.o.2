import { Invoice, PaymentReceipt } from '../types';
import { INITIAL_INVOICES, INITIAL_RECEIPTS } from './mockData';
import { getAuthHeaders } from './apiClient';

let invoicesStore = [...INITIAL_INVOICES];
let receiptsStore = [...INITIAL_RECEIPTS];

export const financeService = {
  async getInvoices(filters?: { status?: string; search?: string }): Promise<Invoice[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.status) params.append('status', filters.status);
      if (filters?.search) params.append('search', filters.search);
      const res = await fetch(`/api/fees/invoices?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      if (res.status === 403) {
        console.warn('[RBAC Security] Invoices access denied');
        return [];
      }
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const role = (typeof localStorage !== 'undefined' && localStorage.getItem('erp_current_role')) || 'admin';
    let list = [...invoicesStore];

    if (role === 'student') {
      list = list.filter((i) => i.studentId === 'stu-001' || i.studentName.toLowerCase().includes('rahul'));
    } else if (role === 'parent') {
      list = list.filter((i) => ['stu-001', 'stu-006'].includes(i.studentId || '') || i.studentName.toLowerCase().includes('rahul') || i.studentName.toLowerCase().includes('priya'));
    }

    if (filters?.status && filters.status !== 'All') {
      list = list.filter((i) => i.status === filters.status);
    }
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      list = list.filter((i) => i.studentName.toLowerCase().includes(q) || i.invoiceNumber.toLowerCase().includes(q));
    }
    return list;
  },

  async getReceipts(): Promise<PaymentReceipt[]> {
    try {
      const res = await fetch('/api/fees/receipts', {
        headers: getAuthHeaders(),
      });
      if (res.status === 403) {
        return [];
      }
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const role = (typeof localStorage !== 'undefined' && localStorage.getItem('erp_current_role')) || 'admin';
    let list = [...receiptsStore];
    if (role === 'student') {
      list = list.filter((r) => r.studentName.toLowerCase().includes('rahul'));
    } else if (role === 'parent') {
      list = list.filter((r) => r.studentName.toLowerCase().includes('rahul') || r.studentName.toLowerCase().includes('priya'));
    }
    return list;
  },

  async createPayment(
    invoiceId: string,
    amount: number,
    paymentMethod: 'UPI' | 'Credit Card' | 'Net Banking' | 'Cash' | 'Cheque',
    collectedBy = 'Finance Desk'
  ): Promise<PaymentReceipt> {
    try {
      const res = await fetch('/api/fees/pay', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ invoiceId, amount, paymentMethod, collectedBy }),
      });
      if (res.status === 403) {
        throw new Error('Access Denied: You are not authorized to pay for this invoice.');
      }
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      if ((err as Error).message.includes('Access Denied')) {
        throw err;
      }
    }

    const inv = invoicesStore.find((i) => i.id === invoiceId);
    if (!inv) throw new Error('Invoice not found');

    const receiptNumber = `RCP-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReceipt: PaymentReceipt = {
      id: `rec-${Date.now()}`,
      receiptNumber,
      invoiceNumber: inv.invoiceNumber,
      studentName: inv.studentName,
      admissionId: inv.admissionId,
      className: inv.className,
      paymentDate: new Date().toLocaleString(),
      paymentMethod,
      transactionReference: `${paymentMethod.toUpperCase().replace(/\s/g, '')}-TX-${Date.now()}`,
      amountPaid: amount,
      collectedBy,
    };

    inv.paidAmount += amount;
    inv.balanceAmount = Math.max(0, inv.totalAmount - inv.paidAmount);
    inv.status = inv.balanceAmount === 0 ? 'paid' : 'partially_paid';

    receiptsStore = [newReceipt, ...receiptsStore];
    return newReceipt;
  },

  async getFinancialMetrics() {
    try {
      const res = await fetch('/api/fees/metrics', {
        headers: getAuthHeaders(),
      });
      if (res.status === 403) {
        console.warn('[RBAC Security] Financial institutional metrics restricted');
        return null;
      }
      if (res.ok) {
        return await res.json();
      }
    } catch {
      // Fallback
    }

    const role = (typeof localStorage !== 'undefined' && localStorage.getItem('erp_current_role')) || 'admin';
    if (!['super_admin', 'admin', 'principal', 'finance'].includes(role)) {
      return null;
    }

    const totalCollected = receiptsStore.reduce((sum, r) => sum + r.amountPaid, 0) + 1845000;
    const todayCollected = 142500;
    const monthlyCollection = 3280000;
    const outstandingFees = invoicesStore.reduce((sum, i) => sum + i.balanceAmount, 0) + 685000;
    const collectionRate = 82.7;

    return {
      todayCollected,
      monthlyCollection,
      totalCollected,
      outstandingFees,
      collectionRate,
      overdueInvoicesCount: invoicesStore.filter((i) => i.status === 'overdue').length,
    };
  },
};
