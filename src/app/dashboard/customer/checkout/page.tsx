'use client';

// Checkout: Step 1 delivery address form, Step 2 order review + payment method
// (Cash on Delivery / Stripe Checkout). Online payments are handled on Stripe's
// hosted page and confirmed only by the backend webhook.

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { orderAPI, stripeAPI } from '@/services/api';
import { formatBDT } from '@/lib/utils';
import { toast } from 'sonner';
import { EmptyCartState } from '@/components/shared/UIComponents';
import { MapPin, CreditCard, Banknote, ShieldCheck, ArrowRight, ArrowLeft, CheckCircle2 } from 'lucide-react';

const STEPS = [
  { n: 1, label: 'Delivery Address' },
  { n: 2, label: 'Payment' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, totalQty, totalPrice, clearCart, hydrated } = useCart();
  const [step, setStep] = useState(1); // 1 = delivery info, 2 = payment
  const [form, setForm] = useState<any>({ name: user?.name || '', phone: user?.phone || '', address: '' });
  const [errors, setErrors] = useState<any>({});
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);

  const set = (k: string) => (e: any) => setForm((f: any) => ({ ...f, [k]: e.target.value }));

  const validateDelivery = () => {
    const errs: any = {};
    if (!form.name.trim()) errs.name = 'Customer name is required';
    if (!form.phone.trim()) errs.phone = 'Contact number is required';
    else if (!/^[0-9+\-\s]{6,}$/.test(form.phone)) errs.phone = 'Enter a valid contact number';
    if (!form.address.trim()) errs.address = 'Delivery address is required';
    else if (form.address.trim().length < 10) errs.address = 'Please enter your full address';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onDeliverySubmit = (e: any) => {
    e.preventDefault();
    if (validateDelivery()) setStep(2);
  };

  const placeOrder = async () => {
    if (!items.length) return;
    setSubmitting(true);
    try {
      const res = await orderAPI.create({
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        deliveryInfo: { name: form.name, phone: form.phone, address: form.address },
        paymentMethod,
      });
      const data = res.data;

      if (paymentMethod === 'stripe') {
        const orderIds = (data.orders || []).map((o: any) => o._id);
        if (orderIds.length === 0) throw new Error('No orders were created for payment');
        const checkout = await stripeAPI.createCheckout(orderIds);
        if (!checkout.data?.url) throw new Error('Stripe Checkout URL was not returned');
        // Keep the cart until Stripe confirms the payment on /payment/success.
        toast.success('Redirecting to Stripe Checkout...');
        window.location.href = checkout.data.url;
        return;
      }

      // COD: order is placed and payment stays Unpaid until cash collection.
      clearCart();
      toast.success('Order placed successfully!');
      router.push('/dashboard/customer/orders');
    } catch (err: any) {
      toast.error(err.message || 'Could not place the order');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="customer" title="Checkout">
      {!hydrated ? (
        <div className="card p-10 text-center text-sm text-gray-500">Loading your cart...</div>
      ) : items.length === 0 ? (
        <EmptyCartState />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Step indicator */}
            <div className="flex items-center gap-3">
              {STEPS.map((s, i) => (
                <div key={s.n} className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                      step >= s.n ? 'bg-brand text-white' : 'bg-gray-100 text-gray-400'
                    }`}
                  >
                    {step > s.n ? <CheckCircle2 className="h-4 w-4" /> : s.n}
                  </span>
                  <span className={`text-sm font-semibold ${step >= s.n ? 'text-gray-900' : 'text-gray-400'}`}>
                    {s.label}
                  </span>
                  {i === 0 && <span className="h-px w-10 bg-gray-200 sm:w-16" />}
                </div>
              ))}
            </div>

            {/* STEP 1: delivery info */}
            {step === 1 && (
              <form onSubmit={onDeliverySubmit} className="card space-y-4 p-6">
                <h3 className="flex items-center gap-2 text-base font-bold text-gray-900">
                  <MapPin className="h-5 w-5 text-brand" /> Delivery Information
                </h3>
                <div>
                  <label className="label-text" htmlFor="cname">Customer Name</label>
                  <input id="cname" value={form.name} onChange={set('name')} className="input-field" placeholder="Full name" />
                  {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                </div>
                <div>
                  <label className="label-text" htmlFor="cphone">Contact Number</label>
                  <input id="cphone" value={form.phone} onChange={set('phone')} className="input-field" placeholder="01XXXXXXXXX" />
                  {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                </div>
                <div>
                  <label className="label-text" htmlFor="caddress">Delivery Address</label>
                  <textarea
                    id="caddress"
                    value={form.address}
                    onChange={set('address')}
                    className="input-field min-h-24 resize-y"
                    placeholder="House / Road / Area, City"
                  />
                  {errors.address && <p className="mt-1 text-xs text-red-500">{errors.address}</p>}
                </div>
                <button type="submit" className="btn-primary !py-3">
                  Continue to Payment <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {/* STEP 2: payment */}
            {step === 2 && (
              <div className="space-y-5">
                <div className="card p-6">
                  <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-gray-900">
                    <CreditCard className="h-5 w-5 text-brand" /> Payment Method
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cod')}
                      className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
                        paymentMethod === 'cod' ? 'border-brand bg-brand-light' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Banknote className="mt-0.5 h-6 w-6 text-brand" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">Cash on Delivery</p>
                        <p className="mt-0.5 text-xs leading-5 text-gray-500">Pay in cash when your groceries arrive at your door.</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('stripe')}
                      className={`flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
                        paymentMethod === 'stripe' ? 'border-brand bg-brand-light' : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <ShieldCheck className="mt-0.5 h-6 w-6 text-brand" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">Online Payment</p>
                        <p className="mt-0.5 text-xs leading-5 text-gray-500">Pay securely by card on Stripe Checkout.</p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="card flex items-center justify-between gap-3 p-5">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <MapPin className="h-4 w-4 shrink-0 text-brand" />
                    <span className="line-clamp-1">
                      <span className="font-semibold text-gray-700">{form.name}</span> · {form.phone} · {form.address}
                    </span>
                  </div>
                  <button onClick={() => setStep(1)} className="shrink-0 text-xs font-bold text-brand hover:underline">
                    Edit
                  </button>
                </div>

                <div className="flex gap-3">
                  <button onClick={() => setStep(1)} className="btn-outline">
                    <ArrowLeft className="h-4 w-4" /> Back
                  </button>
                  <button onClick={placeOrder} disabled={submitting} className="btn-primary flex-1 !py-3">
                    {submitting && <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />}
                    {submitting ? 'Placing order...' : `Place Order (${formatBDT(totalPrice)}+)`}
                  </button>
                </div>
                <p className="text-xs leading-5 text-gray-400">
                  The final payable amount (with delivery charge and discounts) is calculated
                  securely on the backend at order time.
                </p>
              </div>
            )}
          </div>

          {/* Order summary */}
          <div className="card h-fit p-6 lg:sticky lg:top-24">
            <h3 className="text-base font-bold text-gray-900">Order Summary</h3>
            <div className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((i) => (
                <div key={i.productId} className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={i.image} alt={i.name} className="h-12 w-12 rounded-lg object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-sm font-semibold text-gray-800">{i.name}</p>
                    <p className="text-xs text-gray-400">{i.quantity} × {formatBDT(i.price)}</p>
                  </div>
                  <p className="text-sm font-bold text-gray-900">{formatBDT(i.price * i.quantity)}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <div className="flex justify-between text-gray-500">
                <span>Items ({totalQty})</span>
                <span>{formatBDT(totalPrice)}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Delivery charge</span>
                <span>Calculated at order</span>
              </div>
              <div className="flex justify-between font-extrabold text-gray-900">
                <span>Estimated total</span>
                <span className="text-brand">{formatBDT(totalPrice)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
