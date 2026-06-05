import { create } from 'zustand';
import type { PaymentRecord } from '@/types';
import { api, type ApiPayment } from '@/api';

function mapApiPayment(p: ApiPayment): PaymentRecord {
  return {
    id: p.id,
    caseId: p.caseId,
    caseNumber: p.caseNumber,
    amount: p.amount,
    payeeName: p.payeeName,
    bankAccount: p.bankAccount,
    bankName: p.bankName,
    status: p.status as PaymentRecord['status'],
    transactionId: p.transactionId || undefined,
    paidAt: p.paidAt || undefined,
    createdAt: p.createdAt,
  };
}

interface PaymentState {
  payments: PaymentRecord[];
  loading: boolean;
  fetchPayments: (params?: Record<string, string>) => Promise<void>;
  fetchPendingPayments: () => Promise<void>;
  getPendingPayments: () => PaymentRecord[];
  getPaymentHistory: () => PaymentRecord[];
  processPayment: (paymentId: string) => Promise<void>;
  batchProcessPayments: (paymentIds: string[]) => Promise<void>;
}

export const usePaymentStore = create<PaymentState>((set, get) => ({
  payments: [],
  loading: false,

  fetchPayments: async (params) => {
    set({ loading: true });
    try {
      const data = await api.payments.list(params);
      set({ payments: data.map(mapApiPayment), loading: false });
    } catch {
      set({ loading: false });
    }
  },

  fetchPendingPayments: async () => {
    set({ loading: true });
    try {
      const data = await api.payments.getPending();
      set((state) => {
        const others = state.payments.filter((p) => p.status !== 'pending');
        return { payments: [...others, ...data.map(mapApiPayment)], loading: false };
      });
    } catch {
      set({ loading: false });
    }
  },

  getPendingPayments: () => get().payments.filter((p) => p.status === 'pending'),

  getPaymentHistory: () =>
    get()
      .payments.filter((p) => p.status !== 'pending')
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),

  processPayment: async (paymentId) => {
    try {
      await api.payments.process([paymentId]);
      set((state) => ({
        payments: state.payments.map((p) =>
          p.id === paymentId
            ? {
                ...p,
                status: 'paid',
                transactionId: `TXN${Date.now()}`,
                paidAt: new Date().toISOString(),
              }
            : p
        ),
      }));
      await get().fetchPayments();
    } catch { /* ignore */ }
  },

  batchProcessPayments: async (paymentIds) => {
    try {
      await api.payments.process(paymentIds);
      set((state) => ({
        payments: state.payments.map((p) =>
          paymentIds.includes(p.id)
            ? {
                ...p,
                status: 'paid',
                transactionId: `TXN${Date.now()}`,
                paidAt: new Date().toISOString(),
              }
            : p
        ),
      }));
      await get().fetchPayments();
    } catch { /* ignore */ }
  },
}));