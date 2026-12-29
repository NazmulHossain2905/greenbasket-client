import { Suspense } from 'react';
import PaymentResultView from '@/components/payment/PaymentResultView';

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-lg p-10 text-center text-sm text-gray-500">Loading payment status...</div>}>
      <PaymentResultView kind="fail" />
    </Suspense>
  );
}
