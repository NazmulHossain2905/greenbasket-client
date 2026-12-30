'use client';

// My Orders: all customer orders with cancel action (only while cancellable).

import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { orderAPI } from '@/services/api';
import { formatBDT, formatDate, ORDER_STATUS_LABEL, ORDER_STATUS_STYLE } from '@/lib/utils';
import { NoOrdersState, LoadingScreen } from '@/components/shared/UIComponents';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { toast } from 'sonner';
import { ClipboardList, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [confirmOrderId, setConfirmOrderId] = useState<string | null>(null);

  const load = useCallback(() => {
    orderAPI
      .myOrders()
      .then((res) => setOrders(res.data))
      .catch(() => {
        setOrders([]);
        toast.error('Could not load your orders');
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openConfirm = (id: string) => setConfirmOrderId(id);
  const closeConfirm = () => setConfirmOrderId(null);

  const doCancel = async () => {
    if (!confirmOrderId) return;
    try {
      setCancelling(confirmOrderId);
      await orderAPI.cancel(confirmOrderId);
      load();
      toast.success('Order cancelled successfully');
    } catch {
      toast.error('Could not cancel the order');
    } finally {
      setCancelling(null);
      setConfirmOrderId(null);
    }
  };

  const canCancel = (o) => ['pending', 'confirmed'].includes(o.orderStatus);

  return (
    <DashboardLayout role="customer" title="My Orders">
      {loading ? (
        <LoadingScreen label="Loading orders..." />
      ) : !orders || orders.length === 0 ? (
        <NoOrdersState />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="card overflow-hidden">
              {/* order header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-50 p-5">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                  <div>
                    <p className="text-xs text-gray-400">Order Number</p>
                    <p className="font-mono text-sm font-bold text-gray-900">{o.orderNumber}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Store</p>
                    <p className="text-sm font-semibold text-gray-700">{o.store?.name || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Order Date</p>
                    <p className="text-sm text-gray-600">{formatDate(o.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Total Amount</p>
                    <p className="text-sm font-extrabold text-brand">{formatBDT(o.totalAmount)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`badge ${
                      o.paymentStatus === 'paid'
                        ? 'bg-green-100 text-green-700'
                        : o.paymentStatus === 'refunded'
                          ? 'bg-purple-100 text-purple-700'
                          : ['failed', 'cancelled'].includes(o.paymentStatus)
                            ? 'bg-red-100 text-red-600'
                            : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {o.paymentStatus}
                  </span>
                  <span className={`badge ${ORDER_STATUS_STYLE[o.orderStatus]}`}>
                    {ORDER_STATUS_LABEL[o.orderStatus]}
                  </span>
                </div>
              </div>

              {/* items preview */}
              <button
                onClick={() => setExpanded(expanded === o._id ? null : o._id)}
                className="flex w-full items-center justify-between px-5 py-3 text-left text-xs font-bold text-gray-500 hover:bg-brand-light/50"
              >
                <span className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4" />
                  {o.items.length} item{o.items.length > 1 ? 's' : ''} — view details
                </span>
                {expanded === o._id ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>

              {expanded === o._id && (
                <div className="border-t border-gray-50 bg-gray-50/60 px-5 py-4">
                  <div className="space-y-2">
                    {o.items.map((it, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={it.image} alt={it.name} className="h-10 w-10 rounded-lg object-cover" />
                        <p className="flex-1 text-sm text-gray-700">
                          {it.name} <span className="text-xs text-gray-400">({it.quantity} × {formatBDT(it.price)} / {it.unit})</span>
                        </p>
                        <p className="text-sm font-bold text-gray-800">{formatBDT(it.lineTotal)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid gap-1 border-t border-gray-200 pt-3 text-xs text-gray-500">
                    <p className="flex justify-between"><span>Subtotal</span><span>{formatBDT(o.subtotal)}</span></p>
                    <p className="flex justify-between"><span>Discount</span><span>-{formatBDT(o.discount)}</span></p>
                    <p className="flex justify-between"><span>Delivery Charge</span><span>{o.deliveryCharge === 0 ? 'Free' : formatBDT(o.deliveryCharge)}</span></p>
                    <p className="flex justify-between font-bold text-gray-800"><span>Total</span><span>{formatBDT(o.totalAmount)}</span></p>
                    <p className="mt-2 text-gray-400">Deliver to: {o.deliveryInfo?.name}, {o.deliveryInfo?.phone}, {o.deliveryInfo?.address}</p>
                  </div>
                </div>
              )}

              {/* actions */}
              {canCancel(o) && (
                <div className="flex justify-end border-t border-gray-50 p-4">
                  <button
                    onClick={() => openConfirm(o._id)}
                    disabled={cancelling === o._id}
                    className="btn-danger !px-4 !py-2 !text-xs"
                  >
                    {cancelling === o._id ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    {cancelling === o._id ? 'Cancelling...' : 'Cancel Order'}
                  </button>
                </div>
              )}
            </div>
          ))}
          {/* Confirmation modal */}
          {confirmOrderId && (
            <ConfirmDialog
              title="Cancel this order?"
              message="This will cancel your order and restore the reserved stock. This action cannot be undone."
              confirmLabel="Yes, cancel order"
              cancelLabel="Keep order"
              danger
              busy={cancelling === confirmOrderId}
              onConfirm={doCancel}
              onClose={closeConfirm}
            />
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
