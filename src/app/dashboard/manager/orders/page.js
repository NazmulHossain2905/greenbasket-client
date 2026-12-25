'use client';

// Manage Orders (Store Manager): incoming orders of the assigned store with
// status updates: pending -> confirm -> Ready for Delivery -> Out for Delivery
// (or cancel / delivered).

import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { managerAPI } from '@/services/api';
import { formatBDT, formatDateTime, ORDER_STATUS_LABEL, ORDER_STATUS_STYLE } from '@/lib/utils';
import { toast } from 'sonner';
import { LoadingScreen, EmptyState } from '@/components/shared/UIComponents';
import { ClipboardList, ChevronDown, ChevronUp } from 'lucide-react';

// allowed next statuses (assignment statuses)
const NEXT_STATUS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['ready', 'cancelled'],
  ready: ['out-for-delivery', 'cancelled'],
  'out-for-delivery': ['delivered'],
  delivered: [],
  cancelled: [],
};

export default function ManagerOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const load = useCallback(async () => {
    try {
      const res = await managerAPI.storeOrders();
      setOrders(res.data);
    } catch (err) {
      toast.error(err.message || 'Could not load store orders');
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, status) => {
    setUpdating(id + status);
    try {
      await managerAPI.updateOrderStatus(id, status);
      toast.success(`Order status updated to "${ORDER_STATUS_LABEL[status]}"`);
      load(); // refresh list
    } catch (err) {
      toast.error(err.message || 'Could not update the order status');
    } finally {
      setUpdating(null);
    }
  };

  const filtered = orders?.filter((o) => statusFilter === 'all' || o.orderStatus === statusFilter) || [];

  return (
    <DashboardLayout role="storeManager" title="Manage Orders">
      {/* status filter */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-gray-500">Filter:</span>
        {['all', 'pending', 'confirmed', 'ready', 'out-for-delivery', 'delivered', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              statusFilter === s ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600 hover:bg-brand-light hover:text-brand'
            }`}
          >
            {s === 'all' ? 'All' : ORDER_STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {orders === null ? (
        <LoadingScreen label="Loading orders..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders found"
          message={statusFilter === 'all' ? 'No customer orders have been placed for your store yet.' : `No orders with status "${ORDER_STATUS_LABEL[statusFilter]}".`}
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((o) => (
            <div key={o._id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                  <div>
                    <p className="text-xs text-gray-400">Order Number</p>
                    <p className="font-mono text-sm font-bold text-gray-900">{o.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Customer</p>
                    <p className="text-sm font-semibold text-gray-700">{o.customer?.name || o.deliveryInfo?.name || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Order Date</p>
                    <p className="text-sm text-gray-600">{formatDateTime(o.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Total Amount</p>
                    <p className="text-sm font-extrabold text-brand">{formatBDT(o.totalAmount)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${o.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {o.paymentStatus} {o.paymentMethod === 'cod' ? '(COD)' : ''}
                  </span>
                  <span className={`badge ${ORDER_STATUS_STYLE[o.orderStatus]}`}>{ORDER_STATUS_LABEL[o.orderStatus]}</span>
                </div>
              </div>

              {/* status update row */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-50 bg-gray-50/60 px-5 py-3">
                <button
                  onClick={() => setExpanded(expanded === o._id ? null : o._id)}
                  className="flex items-center gap-1.5 text-xs font-bold text-gray-500 hover:text-brand"
                >
                  {expanded === o._id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  Items & delivery info
                </button>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-gray-400">Update status:</span>
                  {(NEXT_STATUS[o.orderStatus] || []).map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(o._id, s)}
                      disabled={updating === o._id + s}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                        s === 'cancelled'
                          ? 'bg-red-50 text-red-600 hover:bg-red-100'
                          : 'bg-brand-light text-brand hover:bg-brand hover:text-white'
                      }`}
                    >
                      {updating === o._id + s ? '...' : ORDER_STATUS_LABEL[s]}
                    </button>
                  ))}
                  {(NEXT_STATUS[o.orderStatus] || []).length === 0 && (
                    <span className="text-xs text-gray-400">No further status changes</span>
                  )}
                </div>
              </div>

              {expanded === o._id && (
                <div className="border-t border-gray-50 px-5 py-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-400">Items</p>
                      {o.items.map((it, idx) => (
                        <div key={idx} className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={it.image} alt={it.name} className="h-10 w-10 rounded-lg object-cover" />
                          <p className="flex-1 text-sm text-gray-700">
                            {it.name} <span className="text-xs text-gray-400">({it.quantity} × {formatBDT(it.price)})</span>
                          </p>
                          <p className="text-sm font-bold">{formatBDT(it.lineTotal)}</p>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-1 text-sm text-gray-600">
                      <p className="text-xs font-bold uppercase tracking-wide text-gray-400">Delivery To</p>
                      <p className="font-semibold text-gray-800">{o.deliveryInfo?.name}</p>
                      <p>{o.deliveryInfo?.phone}</p>
                      <p>{o.deliveryInfo?.address}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
