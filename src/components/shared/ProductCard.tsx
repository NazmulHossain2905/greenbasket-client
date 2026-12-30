'use client';

// Reusable product card used on Home (Featured/Offers) and Shop.
// Equal-sized cards with a uniform 4:3 image ratio (assignment UI rule).

import Link from 'next/link';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { formatBDT } from '@/lib/utils';
import { PriceTag } from '@/components/shared/UIComponents';
import { toast } from 'sonner';
import { Plus, Eye, BadgePercent } from 'lucide-react';

// Product images come from manager-supplied URLs; fall back to a branded
// placeholder when a URL is missing or the host fails to serve it.
export function ProductImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  const url = !failed && src ? src : 'https://placehold.co/600x450?text=GreenBasket';
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export default function ProductCard({ product, showStore = true }) {
  const { addItem } = useCart();
  const inStock = product.stock > 0;
  const hasDiscount = product.discountPrice != null && product.discountPrice < product.price;
  const discountPercent = hasDiscount
    ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
    : 0;

  const handleAdd = () => {
    if (!inStock) {
      toast.error('This product is out of stock');
      return;
    }
    addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <Link href={`/products/${product._id}`}>
          <ProductImage
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        </Link>
        {hasDiscount && (
          <span className="badge absolute left-2 top-2 gap-1 bg-red-500 text-white">
            <BadgePercent className="h-3 w-3" /> {discountPercent}% OFF
          </span>
        )}
        {!inStock && (
          <span className="absolute inset-0 flex items-center justify-center bg-gray-900/50 text-sm font-bold uppercase tracking-wide text-white">
            Out of Stock
          </span>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        {showStore && product.store?.name && (
          <p className="text-xs font-medium text-gray-500">{product.store.name}</p>
        )}
        <Link href={`/products/${product._id}`} className="line-clamp-1 font-bold text-gray-900 hover:text-brand">
          {product.name}
        </Link>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
          <span className="badge bg-brand-light text-brand">{product.category?.name || 'Grocery'}</span>
          <span>per {product.unit}</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-3">
          <div>
            <PriceTag product={product} />
            {hasDiscount && (
              <p className="text-xs text-gray-400 line-through">{formatBDT(product.price)}</p>
            )}
          </div>
          <span className={`badge ${inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
            {inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <div className="mt-3 flex gap-2">
          <button onClick={handleAdd} disabled={!inStock} className="btn-primary flex-1 !px-3 !py-2">
            <Plus className="h-4 w-4" /> Add
          </button>
          <Link href={`/products/${product._id}`} className="btn-outline !px-3 !py-2" aria-label="View details">
            <Eye className="h-4 w-4" /> Details
          </Link>
        </div>
      </div>
    </div>
  );
}
