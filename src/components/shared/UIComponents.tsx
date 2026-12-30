'use client';

// Shared small components used across pages.

import Link from 'next/link';
import { formatBDT } from '@/lib/utils';
import { Home, SearchX, ShoppingBasket, ClipboardList, CreditCard, Package } from 'lucide-react';

// Page loading spinner
export function Spinner({ className = 'h-5 w-5' }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      role="status"
      aria-label="loading"
    />
  );
}

// Full-page professional loading screen (initial website loading)
export function LoadingScreen({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="relative">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-brand-light border-t-brand" />
      </div>
      <p className="text-sm font-medium text-gray-500">{label}</p>
    </div>
  );
}

// Product card skeleton loader
export function ProductSkeleton() {
  return (
    <div className="card overflow-hidden">
      <div className="skeleton h-44 w-full rounded-none" />
      <div className="space-y-3 p-4">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton h-3 w-1/2" />
        <div className="skeleton h-3 w-2/3" />
        <div className="flex items-center justify-between pt-2">
          <div className="skeleton h-6 w-16" />
          <div className="skeleton h-9 w-24" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <ProductSkeleton key={i} />
      ))}
    </div>
  );
}

// Dashboard stat card skeleton
export function StatCardSkeleton() {
  return (
    <div className="stat-card">
      <div className="skeleton h-12 w-12 !rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-3 w-20" />
        <div className="skeleton h-6 w-14" />
      </div>
    </div>
  );
}

// Generic empty state with icon, message and optional action
export function EmptyState({ icon: Icon = Package, title, message, actionLabel, actionHref, onAction }: {
  icon?: any;
  title: string;
  message: string;
  actionLabel?: string;
  actionHref?: string;
  onAction?: () => void;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-light text-brand">
        <Icon className="h-8 w-8" />
      </span>
      <h3 className="text-lg font-bold text-gray-900">{title}</h3>
      <p className="max-w-md text-sm leading-6 text-gray-500">{message}</p>
      {actionHref && actionLabel && (
        <Link href={actionHref} className="btn-primary mt-2">
          {actionLabel}
        </Link>
      )}
      {onAction && actionLabel && (
        <button onClick={onAction} className="btn-primary mt-2">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

// Specific empty states required by the assignment.
// NoProductsState doubles as the home-page load-failure state: pass `retry`
// (plus an optional errorMessage) to offer an in-page Try Again.
export const NoProductsState = ({ retry, errorMessage }: { retry?: () => void; errorMessage?: string } = {}) =>
  retry ? (
    <EmptyState
      icon={Package}
      title="Could not load products"
      message={errorMessage || 'We could not load the GreenBasket catalogue right now. Please check your connection and try again.'}
      onAction={retry}
      actionLabel="Try Again"
    />
  ) : (
    <EmptyState icon={Package} title="No products found" message="No grocery products are available right now. Please check back soon." actionHref="/shop" actionLabel="Browse Shop" />
  );
export const NoSearchResultsState = ({ onReset }) => (
  <EmptyState icon={SearchX} title="No search results" message="We could not find any products matching your search or filters. Try different keywords or reset the filters." onAction={onReset} actionLabel="Reset Filters" />
);
export const EmptyCartState = () => (
  <EmptyState icon={ShoppingBasket} title="Your cart is empty" message="Looks like you have not added any groceries yet. Explore fresh products and start shopping." actionHref="/shop" actionLabel="Start Shopping" />
);
export const NoOrdersState = () => (
  <EmptyState icon={ClipboardList} title="No orders yet" message="You have not placed any orders yet. Place your first grocery order and track it here." actionHref="/shop" actionLabel="Order Now" />
);
export const NoTransactionsState = () => (
  <EmptyState icon={CreditCard} title="No payment transactions" message="There are no payment transactions to display yet. Transactions appear here once customers pay for their orders." />
);
export const NotFoundHomeAction = ({ children }) => (
  <Link href="/" className="btn-primary">
    <Home className="h-4 w-4" /> {children}
  </Link>
);

// Price display with optional discount
export function PriceTag({ product, size = 'md' }) {
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
  const cls = size === 'lg' ? 'text-2xl' : 'text-lg';
  return (
    <div className="flex items-center gap-2">
      <span className={`${cls} font-extrabold text-brand`}>
        {formatBDT(hasDiscount ? product.discountPrice : product.price)}
      </span>
      {hasDiscount && (
        <span className="text-sm font-medium text-gray-400 line-through">{formatBDT(product.price)}</span>
      )}
    </div>
  );
}
