import Link from 'next/link';
import { Home, ShoppingBasket, Leaf } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-4 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-light text-brand">
        <Leaf className="h-10 w-10" />
      </span>
      <h1 className="text-6xl font-extrabold text-brand">404</h1>
      <h2 className="text-2xl font-bold text-gray-900">Page not found</h2>
      <p className="max-w-md text-sm leading-6 text-gray-500">
        The page you are looking for does not exist or may have been moved. Let&apos;s get you back
        to fresh groceries.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="btn-primary">
          <Home className="h-4 w-4" /> Back to Home
        </Link>
        <Link href="/shop" className="btn-outline">
          <ShoppingBasket className="h-4 w-4" /> Browse Shop
        </Link>
      </div>
    </div>
  );
}
