'use client';

// Shop page: all products with search, category filter, availability filter,
// combined filtering and pagination (Challenge 2 & 4).

import { useEffect, useState, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { catalogAPI } from '@/services/api';
import ProductCard from '@/components/shared/ProductCard';
import { ProductGridSkeleton, NoProductsState, NoSearchResultsState } from '@/components/shared/UIComponents';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, PackageSearch } from 'lucide-react';

export default function ShopPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [products, setProducts] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // The URL is the single source of truth for every filter, so shareable links,
  // back/forward navigation and reloads all reproduce the same result set.
  // Only the search input keeps a local draft while typing.
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'all';
  const availability = searchParams.get('availability') || 'all';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));

  const fetchProducts = useCallback(() => {
    catalogAPI
      .products({ search, category, availability, sort, page, limit: 12 })
      .then((res) => {
        setProducts(res.data.products);
        setPagination(res.data.pagination);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [search, category, availability, sort, page]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    catalogAPI.categories().then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  // update URL when filters change (keeps pagination consistent)
  const updateQuery = (changes) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(changes).forEach(([k, v]) => {
      if (!v || v === 'all' || v === 'newest' || (k === 'page' && (v === 1 || v === null))) params.delete(k);
      else params.set(k, String(v));
    });
    router.push(`/shop?${params.toString()}`);
  };

  const onSearchSubmit = (e) => {
    e.preventDefault();
    updateQuery({ search: searchInput, page: 1 });
  };

  const resetFilters = () => {
    setSearchInput('');
    updateQuery({ search: '', category: 'all', availability: 'all', page: 1 });
  };

  const hasFilters = search || category !== 'all' || availability !== 'all';

  const goToPage = (p) => {
    if (p < 1 || p > pagination.totalPages) return;
    updateQuery({ page: p === 1 ? null : p });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Shop Groceries</h1>
        <p className="mt-2 text-sm text-gray-500">
          Browse fresh products from trusted stores. Filter by category and availability.
        </p>
      </div>

      {/* Filter bar */}
      <div className="card mb-8 flex-col gap-3 p-4 sm:flex-row sm:items-center">
        <form onSubmit={onSearchSubmit} className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search products by name..."
            className="input-field pl-10"
          />
        </form>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <SlidersHorizontal className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <select
              value={category}
              onChange={(e) => updateQuery({ category: e.target.value, page: 1 })}
              className="input-field w-44 pl-9"
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <select
            value={availability}
            onChange={(e) => updateQuery({ availability: e.target.value, page: 1 })}
            className="input-field w-40"
            aria-label="Filter by availability"
          >
            <option value="all">All Availability</option>
            <option value="in-stock">In Stock</option>
            <option value="out-of-stock">Out of Stock</option>
          </select>

          <select
            value={sort}
            onChange={(e) => updateQuery({ sort: e.target.value, page: 1 })}
            className="input-field w-40"
            aria-label="Sort products"
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name A-Z</option>
          </select>
        </div>
      </div>

      {/* Result count */}
      {!loading && products && (
        <p className="mb-4 text-sm text-gray-500">
          Showing <span className="font-bold text-gray-900">{products.length}</span> of{' '}
          <span className="font-bold text-gray-900">{pagination.total}</span> products
          {pagination.totalPages > 1 && <> — page {pagination.page} of {pagination.totalPages}</>}
        </p>
      )}

      {/* Product grid */}
      {loading ? (
        <ProductGridSkeleton count={12} />
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : hasFilters ? (
        <NoSearchResultsState onReset={resetFilters} />
      ) : (
        <NoProductsState />
      )}

      {/* Pagination controls */}
      {!loading && pagination.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            onClick={() => goToPage(pagination.page - 1)}
            disabled={pagination.page <= 1}
            className="btn-outline !px-3"
            aria-label="Previous page"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
            .filter((p) => p === 1 || p === pagination.totalPages || Math.abs(p - pagination.page) <= 1)
            .reduce((acc, p, i, arr) => {
              if (i > 0 && p - arr[i - 1] > 1) acc.push('...');
              acc.push(p);
              return acc;
            }, [])
            .map((p, i) =>
              p === '...' ? (
                <span key={`gap-${i}`} className="px-2 text-gray-400">…</span>
              ) : (
                <button
                  key={p}
                  onClick={() => goToPage(p)}
                  className={`h-10 w-10 rounded-xl text-sm font-semibold transition-colors ${
                    p === pagination.page
                      ? 'bg-brand text-white shadow-sm'
                      : 'border border-gray-200 text-gray-700 hover:border-brand hover:text-brand'
                  }`}
                >
                  {p}
                </button>
              )
            )}

          <button
            onClick={() => goToPage(pagination.page + 1)}
            disabled={pagination.page >= pagination.totalPages}
            className="btn-outline !px-3"
            aria-label="Next page"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
