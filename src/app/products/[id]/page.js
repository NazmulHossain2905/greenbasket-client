'use client';

// Product Details page: full product information with Add to Cart.
// PROTECTED: logged-out visitors are redirected to /login?redirect=/products/[id]
// and return here automatically after successful login.

import { useEffect, useState, Suspense } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { catalogAPI } from '@/services/api';
import { formatBDT } from '@/lib/utils';
import { toast } from 'sonner';
import { LoadingScreen, EmptyState } from '@/components/shared/UIComponents';
import { PackageSearch, Minus, Plus, ShoppingCart, Store, Package, BadgePercent, ArrowLeft, FileQuestion } from 'lucide-react';
import Link from 'next/link';

export default function ProductDetailsPage() {
  return (
    <Suspense>
      <ProductDetails />
    </Suspense>
  );
}

function ProductDetails() {
  const { id } = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();
  const { addItem } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);

  // redirect logged-out users to login, remembering this page
  useEffect(() => {
    if (!authLoading && !user) {
      router.replace(`/login?redirect=${encodeURIComponent(`/products/${id}`)}`);
    }
  }, [authLoading, user, id, router]);

  // load product
  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const res = await catalogAPI.product(id);
        setProduct(res.data);
      } catch (err) {
        if (err.status === 404 || err.status === 400) setNotFound(true);
        else toast.error(err.message || 'Failed to load product');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, user]);

  if (authLoading || (!user && !authLoading)) return <LoadingScreen label="Loading product..." />;

  if (notFound) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <EmptyState
          icon={FileQuestion}
          title="Product not found"
          message="This product does not exist or may have been removed from the store."
          actionHref="/shop"
          actionLabel="Back to Shop"
        />
      </div>
    );
  }

  if (loading || !product) return <LoadingScreen label="Loading product..." />;

  const inStock = product.stock > 0;
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
  const effectivePrice = hasDiscount ? product.discountPrice : product.price;
  const discountPercent = hasDiscount ? Math.round(((product.price - product.discountPrice) / product.price) * 100) : 0;

  const handleAddToCart = () => {
    if (!inStock) {
      toast.error('This product is out of stock');
      return;
    }
    addItem(product, qty);
    toast.success(`${qty} × ${product.name} added to cart`);
    // cart count in the navbar updates automatically via CartContext
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <button onClick={() => router.back()} className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-brand">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Image */}
        <div className="relative overflow-hidden rounded-3xl border border-gray-100 bg-gray-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={product.image || 'https://placehold.co/800x600?text=GreenBasket'}
            alt={product.name}
            className="aspect-[4/3] w-full object-cover"
          />
          {hasDiscount && (
            <span className="badge absolute left-4 top-4 gap-1 bg-red-500 px-3 py-1 text-sm text-white">
              <BadgePercent className="h-4 w-4" /> {discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge bg-brand-light text-brand">{product.category?.name || 'Grocery'}</span>
            <span className={`badge ${inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
              {inStock ? `In Stock (${product.stock})` : 'Out of Stock'}
            </span>
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900">{product.name}</h1>

          <p className="text-sm leading-7 text-gray-600">{product.description || 'No description available.'}</p>

          {/* Price */}
          <div className="flex items-end gap-3">
            <span className="text-4xl font-extrabold text-brand">{formatBDT(effectivePrice)}</span>
            {hasDiscount && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatBDT(product.price)}</span>
                <span className="badge bg-red-50 text-red-600">Save {formatBDT(product.price - product.discountPrice)}</span>
              </>
            )}
          </div>
          <p className="-mt-2 text-xs text-gray-400">Unit price per {product.unit}</p>

          {/* Store info */}
          <div className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                <Store className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-gray-400">Sold by</p>
                <p className="text-sm font-bold text-gray-900">{product.store?.name || 'GreenBasket Store'}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
                <Package className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs text-gray-400">Available stock</p>
                <p className="text-sm font-bold text-gray-900">{product.stock} {product.unit}</p>
              </div>
            </div>
          </div>

          {/* Quantity + Add to cart */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center rounded-xl border border-gray-200">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-11 w-11 items-center justify-center text-gray-600 hover:text-brand disabled:opacity-40"
                disabled={qty <= 1}
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-12 text-center text-sm font-bold">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                className="flex h-11 w-11 items-center justify-center text-gray-600 hover:text-brand disabled:opacity-40"
                disabled={qty >= product.stock}
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button onClick={handleAddToCart} disabled={!inStock} className="btn-primary !px-8 !py-3 !text-base">
              <ShoppingCart className="h-5 w-5" /> Add to Cart
            </button>

            <Link href="/dashboard/customer/cart" className="btn-outline">
              Go to Cart
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
