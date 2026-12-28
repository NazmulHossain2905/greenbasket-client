'use client';

// Payment result landing page: SSLCommerz redirects the customer back here
// after the backend /success, /fail or /cancel callbacks complete.

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { CheckCircle2, XCircle, AlertCircle } from 'lucide-react';

function PaymentResult() {
  const params = useSearchParams();
  const status = params.get('status') || '';
  const tran = params.get('tran') || '';
  const order = params.get('order') || '';

  // status: paid (success), failed, cancelled, invalid, unknown
  const isSuccess = status === 'paid';
  const isCancelled = status === 'cancelled';
  const isFailed = status === 'failed' || status === 'invalid';

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-7xl items-center justify-center px-4">
      <div className="card w-full max-w-lg p-10 text-center">
        <span
          className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
            isSuccess ? 'bg-green-100 text-green-600' : isCancelled ? 'bg-amber-100 text-amber-600' : 'bg-red-100 text-red-600'
          }`}
        >
          {isSuccess ? <CheckCircle2 className="h-10 w-10" /> : isCancelled ? <AlertCircle className="h-10 w-10" /> : <XCircle className="h-10 w-10" />}
        </span>

        <h1 className="mt-6 text-2xl font-extrabold text-gray-900">
          {isSuccess ? 'Payment Successful!' : isCancelled ? 'Payment Cancelled' : 'Payment Failed'}
        </h1>

        <p className="mt-3 text-sm leading-6 text-gray-500">
          {isSuccess
            ? 'Thank you! Your payment has been verified and your order is confirmed. The store is preparing your groceries.'
            : isCancelled
              ? 'You cancelled the payment. Your order remains in the orders list as Unpaid — you can try paying again or choose Cash on Delivery next time.'
              : 'The payment could not be completed or verified. Your order remains in the orders list as Unpaid.'}
        </p>

        {(tran || order) && (
          <div className="mt-6 space-y-1 rounded-xl bg-gray-50 p-4 text-xs text-gray-500">
            {order && <p>Order: <span className="font-mono font-bold text-gray-800">{order}</span></p>}
            {tran && <p>Transaction ID: <span className="font-mono font-bold text-gray-800">{tran}</span></p>}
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

export default function PaymentResultPage() {
  return (
    <Suspense>
      <PaymentResult />
    </Suspense>
  );
}
