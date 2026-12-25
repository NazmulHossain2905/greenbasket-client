'use client';

// My Cart: quantity +/- , remove, live totals, Proceed to Checkout.

import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { EmptyCartState, LoadingScreen } from '@/components/shared/UIComponents';
import { formatBDT } from '@/lib/utils';
import { toast } from 'sonner';
import Link from 'next/link';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBasket } from 'lucide-react';

export default function CartPage() {
  const { user, loading: authLoading } = useAuth();
  const { items, hydrated, updateQuantity, removeItem, totalQty, totalPrice } = useCart();

  return (
    <DashboardLayout role="customer" title="My Cart">
      {!hydrated || authLoading ? (
        <LoadingScreen label="Loading cart..." />
      ) : items.length === 0 ? (
        <EmptyCartState />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Items list */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div key={item.productId} className="card flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image || 'https://placehold.co/200x200?text=GB'}
                  alt={item.name}
                  className="h-24 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${item.productId}`} className="line-clamp-1 font-bold text-gray-900 hover:text-brand">
                    {item.name}
                  </Link>
                  <p className="mt-0.5 text-xs text-gray-500">{item.storeName || 'GreenBasket Store'}</p>
                  <p className="mt-1 text-sm font-bold text-brand">
                    {formatBDT(item.price)} <span className="text-xs font-normal text-gray-400">per {item.unit}</span>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  {/* quantity controls */}
                  <div className="flex items-center rounded-xl border border-gray-200">
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="flex h-9 w-9 items-center justify-center text-gray-600 hover:text-brand disabled:opacity-30"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-9 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      disabled={item.quantity >= (item.stock || 999)}
                      className="flex h-9 w-9 items-center justify-center text-gray-600 hover:text-brand disabled:opacity-30"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="w-20 text-right">
                    <p className="text-sm font-extrabold text-gray-900">{formatBDT(item.price * item.quantity)}</p>
                  </div>

                  <button
                    onClick={() => {
                      removeItem(item.productId);
                      toast.success(`${item.name} removed from cart`);
                    }}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-red-500 transition-colors hover:bg-red-50"
                    aria-label={`Remove ${item.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="card h-fit p-6 lg:sticky lg:top-24">
            <h3 className="flex items-center gap-2 text-base font-bold text-gray-900">
              <ShoppingBasket className="h-5 w-5 text-brand" /> Cart Summary
            </h3>
            <div className="mt-5 space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Total Items</span>
                <span className="font-bold text-gray-900">{items.length}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Total Quantity</span>
                <span className="font-bold text-gray-900">{totalQty}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Total Price</span>
                <span className="font-extrabold text-brand">{formatBDT(totalPrice)}</span>
              </div>
              <p className="rounded-xl bg-brand-light px-3 py-2 text-xs leading-5 text-gray-500">
                Delivery charge and discounts are calculated at checkout. Free delivery on orders
                over ৳1000 per store.
              </p>
            </div>
            <Link
              href="/dashboard/customer/checkout"
              className="btn-primary mt-6 w-full !py-3"
            >
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/shop" className="btn-outline mt-3 w-full">
              Continue Shopping
            </Link>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
