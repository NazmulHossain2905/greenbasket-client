'use client';

// My Store: products of the assigned store with Edit / Delete (store-scoped on
// the backend) and automatic list refresh after every operation.

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { managerAPI, catalogAPI } from '@/services/api';
import { formatBDT } from '@/lib/utils';
import { toast } from 'sonner';
import { LoadingScreen, EmptyState } from '@/components/shared/UIComponents';
import { Boxes, Pencil, Trash2, PackagePlus, Store, X, Save } from 'lucide-react';

export default function MyStorePage() {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState(null);
  const [categories, setCategories] = useState([]);
  const [editing, setEditing] = useState(null); // product being edited
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const load = useCallback(() => {
    managerAPI
      .myStore()
      .then((res) => {
        setStore(res.data.store);
        setProducts(res.data.products);
      })
      .catch((err) => {
        toast.error(err.message || 'Could not load your store');
        setProducts([]);
      });
  }, []);

  useEffect(() => {
    load();
    catalogAPI.categories().then((r) => setCategories(r.data)).catch(() => {});
  }, [load]);

  const onDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setDeleting(id);
    try {
      await managerAPI.deleteProduct(id);
      toast.success('Product deleted successfully');
      load(); // refresh list
    } catch (err) {
      toast.error(err.message || 'Could not delete the product');
    } finally {
      setDeleting(null);
    }
  };

  const startEdit = (p) =>
    setEditing({
      _id: p._id,
      name: p.name,
      description: p.description || '',
      image: p.image || '',
      category: p.category?._id || p.category,
      price: p.price,
      discountPrice: p.discountPrice ?? '',
      unit: p.unit,
      stock: p.stock,
      featured: p.featured,
    });

  const saveEdit = async (e) => {
    e.preventDefault();
    setSavingEdit(true);
    try {
      await managerAPI.updateProduct(editing._id, editing);
      toast.success('Product updated successfully');
      setEditing(null);
      load(); // refresh list
    } catch (err) {
      toast.error(err.message || 'Could not update the product');
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <DashboardLayout role="storeManager" title="My Store">
      {products === null ? (
        <LoadingScreen label="Loading store products..." />
      ) : (
        <>
          {/* store header */}
          {store && (
            <div className="card mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand">
                  <Store className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-lg font-extrabold text-gray-900">{store.name}</p>
                  <p className="text-xs text-gray-500">{store.address || 'No address set'}</p>
                </div>
              </div>
              <Link href="/dashboard/manager/add-product" className="btn-primary">
                <PackagePlus className="h-4 w-4" /> Add Product
              </Link>
            </div>
          )}

          {/* edit modal */}
          {editing && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/50 p-4">
              <form onSubmit={saveEdit} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-base font-bold text-gray-900">Edit Product</h3>
                  <button type="button" onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600" aria-label="Close">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="label-text">Product Name</label>
                    <input className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label-text">Price (৳)</label>
                      <input type="number" min="0" step="0.01" className="input-field" value={editing.price} onChange={(e) => setEditing({ ...editing, price: e.target.value })} required />
                    </div>
                    <div>
                      <label className="label-text">Discounted Price (optional)</label>
                      <input type="number" min="0" step="0.01" className="input-field" value={editing.discountPrice} onChange={(e) => setEditing({ ...editing, discountPrice: e.target.value })} placeholder="Leave empty for no discount" />
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="label-text">Unit</label>
                      <input className="input-field" value={editing.unit} onChange={(e) => setEditing({ ...editing, unit: e.target.value })} required placeholder="kg / piece / litre" />
                    </div>
                    <div>
                      <label className="label-text">Stock Quantity</label>
                      <input type="number" min="0" className="input-field" value={editing.stock} onChange={(e) => setEditing({ ...editing, stock: e.target.value })} required />
                    </div>
                  </div>
                  <div>
                    <label className="label-text">Category</label>
                    <select className="input-field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} required>
                      <option value="">Select category</option>
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label-text">Image URL</label>
                    <input className="input-field" value={editing.image} onChange={(e) => setEditing({ ...editing, image: e.target.value })} placeholder="https://..." />
                  </div>
                  <div>
                    <label className="label-text">Description</label>
                    <textarea className="input-field min-h-20" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                  </div>
                  <label className="flex items-center gap-2 text-sm text-gray-600">
                    <input type="checkbox" checked={!!editing.featured} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="h-4 w-4 accent-green-600" />
                    Show in Featured Products on the home page
                  </label>
                </div>
                <div className="mt-5 flex gap-3">
                  <button type="button" onClick={() => setEditing(null)} className="btn-outline flex-1">Cancel</button>
                  <button type="submit" disabled={savingEdit} className="btn-primary flex-1">
                    {savingEdit ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Save className="h-4 w-4" />}
                    {savingEdit ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* products table */}
          {products.length === 0 ? (
            <EmptyState
              icon={Boxes}
              title="No products in your store"
              message="You have not added any products yet. Add your first grocery product to start selling."
              actionHref="/dashboard/manager/add-product"
              actionLabel="Add Product"
            />
          ) : (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[52rem] text-sm">
                  <thead className="bg-gray-50 text-left text-xs uppercase text-gray-400">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Product</th>
                      <th className="px-5 py-3 font-semibold">Category</th>
                      <th className="px-5 py-3 font-semibold">Price</th>
                      <th className="px-5 py-3 font-semibold">Discount</th>
                      <th className="px-5 py-3 font-semibold">Stock</th>
                      <th className="px-5 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {products.map((p) => {
                      const hasDiscount = p.discountPrice != null && p.discountPrice < p.price;
                      return (
                        <tr key={p._id} className="hover:bg-brand-light/40">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img src={p.image} alt={p.name} className="h-12 w-12 rounded-xl object-cover" />
                              <div className="min-w-0">
                                <p className="line-clamp-1 font-semibold text-gray-900">{p.name}</p>
                                <p className="text-xs text-gray-400">per {p.unit}{p.featured ? ' · Featured' : ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="badge bg-brand-light text-brand">{p.category?.name || '—'}</span>
                          </td>
                          <td className="px-5 py-3.5 font-bold text-gray-900">{formatBDT(p.price)}</td>
                          <td className="px-5 py-3.5">
                            {hasDiscount ? (
                              <span className="badge bg-red-50 text-red-600">{formatBDT(p.discountPrice)}</span>
                            ) : (
                              <span className="text-xs text-gray-400">—</span>
                            )}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`badge ${p.stock > 10 ? 'bg-green-100 text-green-700' : p.stock > 0 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'}`}>
                              {p.stock} {p.unit}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex justify-end gap-2">
                              <button onClick={() => startEdit(p)} className="btn-outline !px-3 !py-1.5 !text-xs">
                                <Pencil className="h-3.5 w-3.5" /> Edit
                              </button>
                              <button
                                onClick={() => onDelete(p._id, p.name)}
                                disabled={deleting === p._id}
                                className="btn-danger !px-3 !py-1.5 !text-xs"
                              >
                                {deleting === p._id ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Trash2 className="h-3.5 w-3.5" />}
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
