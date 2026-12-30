'use client';

// Shared result view for /payment/success, /payment/fail and /payment/cancel.
// Payment state is read from the backend (read-only status endpoint), never
// inferred from the browser URL alone.

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { stripeAPI } from '@/services/api';
import { formatBDT, formatDateTime } from '@/lib/utils';
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';

type ResultKind = 'success' | 'fail' | 'cancel';

interface PaymentStatusData {
  status: 'paid' | 'processing' | 'pending' | 'cancelled' | 'failed';
  amount: number;
  currency: string;
  transactionIds: string[];
  paymentIntentId: string;
  paymentTime: string | null;
  orders: Array<{
    orderNumber: string;
    totalAmount: number;
    paymentStatus: string;
    orderStatus: string;
  }>;
}

export default function PaymentResultView({ kind }: { kind: ResultKind }) {
  const params = useSearchParams();
  const sessionId = params.get('session_id') || '';
  const { clearCart } = useCart();
  const clearedRef = useRef(false);
  const [status, setStatus] = useState<PaymentStatusData | null>(null);
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [error, setError] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    let active = true;
    stripeAPI
      .status(sessionId)
      .then((res) => {
        if (!active) return;
        setStatus(res.data);
        if (res.data?.status === 'paid' && !clearedRef.current) {
          clearedRef.current = true;
          clearCart();
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not verify your payment');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionId, clearCart]);

  const effectiveStatus = status?.status 
  ? status?.status 
  : loading 
    ? 'pending' 
    : kind === 'success' 
      ? 'paid' 
      : kind === 'cancel' 
        ? 'cancelled' 
        : 'failed';
  const isPaid = effectiveStatus === 'paid';
  const isCancelled = effectiveStatus === 'cancelled';
  const isProcessing = effectiveStatus === 'processing' || (kind === 'success' && loading && !sessionId);

  const heading = loading
    ? 'Verifying Payment...'
    : isPaid
      ? 'Payment Successful!'
      : isCancelled
        ? 'Payment Cancelled'
        : 'Payment Failed';

  const description = loading
    ? 'Your payment is being verified by our server. This page will update once Stripe confirms the transaction.'
    : isPaid
      ? 'Your payment has been verified by Stripe and your orders are confirmed. The store is preparing your groceries.'
      : isCancelled
        ? 'You cancelled the checkout. No charge was made, and your orders remain unpaid. You can retry online payment or choose Cash on Delivery.'
        : 'The payment could not be completed. Your orders remain unpaid and no money was collected.';

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4">
      <div className="card w-full max-w-lg p-10 text-center">
        <span
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
            isPaid
              ? 'bg-green-100 text-green-600'
              : isProcessing
                ? 'bg-blue-100 text-blue-600'
                : isCancelled
                  ? 'bg-amber-100 text-amber-600'
                  : 'bg-red-100 text-red-600'
          }`}
        >
          {loading ? (
            <Loader2 className="h-10 w-10 animate-spin" />
          ) : isPaid ? (
            <CheckCircle2 className="h-10 w-10" />
          ) : isCancelled ? (
            <AlertCircle className="h-10 w-10" />
          ) : (
            <XCircle className="h-10 w-10" />
          )}
        </span>

        <h1 className="mt-6 text-2xl font-extrabold text-gray-900">{heading}</h1>
        <p className="mt-3 text-sm leading-6 text-gray-500">{description}</p>

        {error && (
          <p className="mt-4 rounded-xl bg-red-50 p-3 text-xs text-red-600">
            {error}. Check My Orders for the latest status or contact support.
          </p>
        )}

        {status && (
          <div className="mt-6 space-y-2 rounded-xl bg-gray-50 p-4 text-xs text-gray-500">
            {status.orders?.length > 0 && (
              <p>
                Orders:{' '}
                <span className="font-mono font-bold text-gray-800">
                  {status.orders.map((o) => o.orderNumber).join(', ')}
                </span>
              </p>
            )}
            <p>
              Amount: <span className="font-bold text-gray-800">{formatBDT(status.amount)} {status.currency}</span>
            </p>
            {status.paymentIntentId && (
              <p>
                Stripe Payment ID: <span className="font-mono font-bold text-gray-800">{status.paymentIntentId}</span>
              </p>
            )}
            {status.paymentTime && <p>Verified at: {formatDateTime(status.paymentTime)}</p>}
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/customer/orders" className="btn-primary">
            View My Orders
          </Link>
          <Link href="/shop" className="btn-outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
