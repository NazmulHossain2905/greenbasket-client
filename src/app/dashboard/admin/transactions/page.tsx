'use client';

// Manage Transactions (Admin): all payment transactions with status filter.

import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { adminAPI } from '@/services/api';
import { formatBDT, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';
import { LoadingScreen, NoTransactionsState } from '@/components/shared/UIComponents';
import { CreditCard } from 'lucide-react';

const STATUS_STYLE = {
  Paid: 'bg-green-100 text-green-700',
  Pending: 'bg-amber-100 text-amber-700',
  Failed: 'bg-red-100 text-red-600',
  Cancelled: 'bg-gray-100 text-gray-500',
  Refunded: 'bg-purple-100 text-purple-700',
};

export default function ManageTransactionsPage() {
  const [transactions, setTransactions] = useState(null);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback((status) => {
    adminAPI
      .transactions(status)
      .then((res) => setTransactions(res.data))
      .catch((err) => {
        toast.error(err.message || 'Could not load transactions');
        setTransactions([]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  return (
    <DashboardLayout role="admin" title="Manage Transactions">
      {/* payment status filter */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-500">Payment status:</span>
        {['all', 'Paid', 'Pending', 'Failed', 'Cancelled', 'Refunded'].map((s) => (
          <button
            key={s}
            onClick={() => {
              if (s !== filter) setLoading(true);
              setFilter(s);
            }}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              filter === s ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand'
            }`}
          >
            {s === 'all' ? 'All' : s}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingScreen label="Loading transactions..." />
      ) : !transactions || transactions.length === 0 ? (
        <NoTransactionsState />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Transaction ID</th>
                  <th className="px-5 py-3 font-semibold">Order Number</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Method</th>
                  <th className="px-5 py-3 font-semibold">Payment Status</th>
                  <th className="px-5 py-3 font-semibold">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {transactions.map((t) => (
                  <tr key={t._id} className="hover:bg-brand-light/40">
                    <td className="px-5 py-4 font-mono text-xs font-bold text-gray-900">
                      <span className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 shrink-0 text-brand" />
                        {t.transactionId}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-gray-600">{t.orderNumber}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">{t.customerName || t.customer?.name || '—'}</p>
                      <p className="text-xs text-gray-400">{t.customerEmail || t.customer?.email || ''}</p>
                    </td>
                    <td className="px-5 py-4 font-extrabold text-gray-900">{formatBDT(t.amount)}</td>
                    <td className="px-5 py-4">
                      <span className="badge bg-gray-100 text-gray-600 uppercase">{t.method}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`badge ${STATUS_STYLE[t.status] || 'bg-gray-100'}`}>{t.status}</span>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500">
                      {t.paymentTime ? formatDateTime(t.paymentTime) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
