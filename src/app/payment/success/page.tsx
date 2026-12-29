import { Suspense } from 'react';
import PaymentResultView from '@/components/payment/PaymentResultView';

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-lg p-10 text-center text-sm text-gray-500">Verifying payment...</div>}>
      <PaymentResultView kind="success" />
    </Suspense>
  );
}
