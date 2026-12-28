'use client';

// Add Products: image upload (file or URL), category, store (read-only),
// name, description, price, unit, discounted price, stock.

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { managerAPI, catalogAPI } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { PackagePlus, Upload, Save, Store, Link as LinkIcon } from 'lucide-react';

export default function AddProductPage() {
  const router = useRouter();
  const { store } = useAuth();
  const [categories, setCategories] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<any>({
    name: '', description: '', image: '', category: '', price: '', discountPrice: '', unit: '', stock: '', featured: false,
  });
  const [errors, setErrors] = useState<any>({});

  useEffect(() => {
    catalogAPI.categories().then((r) => setCategories(r.data)).catch(() => {});
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const onFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB');
      return;
    }
    setUploading(true);
    try {
      const res = await managerAPI.uploadImage(file);
      setForm((f) => ({ ...f, image: res.data.url }));
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const validate = () => {
    const errs: any = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.category) errs.category = 'Please select a category';
    if (form.price === '' || Number(form.price) < 0) errs.price = 'Enter a valid price';
    if (!form.unit.trim()) errs.unit = 'Unit is required (e.g. kg, piece, litre)';
    if (form.stock === '' || Number(form.stock) < 0) errs.stock = 'Enter the available stock quantity';
    if (form.discountPrice !== '' && Number(form.discountPrice) >= Number(form.price)) {
      errs.discountPrice = 'Discounted price must be lower than the regular price';
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the highlighted fields');
      return;
    }
    setSubmitting(true);
    try {
      await managerAPI.createProduct({
        ...form,
        price: Number(form.price),
        discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
        stock: Number(form.stock),
      });
      toast.success('Product added successfully!');
      router.push('/dashboard/manager/my-store');
    } catch (err) {
      toast.error(err.message || 'Could not add the product');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout role="storeManager" title="Add Products">
      <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-3">
        <div className="card space-y-4 p-6 lg:col-span-2">
          <h3 className="flex items-center gap-2 text-base font-bold text-gray-900">
            <PackagePlus className="h-5 w-5 text-brand" /> New Grocery Product
          </h3>

          {/* Store (read-only: assigned store, enforced by the backend) */}
          <div>
            <label className="label-text">Store Name</label>
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5">
              <Store className="h-4 w-4 text-brand" />
              <span className="text-sm font-semibold text-gray-700">{store?.name || 'Your assigned store'}</span>
            </div>
            <p className="mt-1 text-xs text-gray-400">Products are always saved to your assigned store.</p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="p-name">Product Name</label>
              <input id="p-name" value={form.name} onChange={set('name')} className="input-field" placeholder="e.g. Fresh Tomato" />
              {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>
            <div>
              <label className="label-text" htmlFor="p-cat">Grocery Category</label>
              <select id="p-cat" value={form.category} onChange={set('category')} className="input-field">
                <option value="">Select a category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
              {errors.category && <p className="mt-1 text-xs text-red-500">{errors.category}</p>}
            </div>
          </div>

          <div>
            <label className="label-text" htmlFor="p-desc">Description</label>
            <textarea id="p-desc" value={form.description} onChange={set('description')} className="input-field min-h-24 resize-y" placeholder="Short description of the product" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="p-price">Product Price (৳)</label>
              <input id="p-price" type="number" min="0" step="0.01" value={form.price} onChange={set('price')} className="input-field" placeholder="e.g. 60" />
              {errors.price && <p className="mt-1 text-xs text-red-500">{errors.price}</p>}
            </div>
            <div>
              <label className="label-text" htmlFor="p-disc">Discounted Price (৳, optional)</label>
              <input id="p-disc" type="number" min="0" step="0.01" value={form.discountPrice} onChange={set('discountPrice')} className="input-field" placeholder="Leave empty for no discount" />
              {errors.discountPrice && <p className="mt-1 text-xs text-red-500">{errors.discountPrice}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text" htmlFor="p-unit">Unit</label>
              <input id="p-unit" value={form.unit} onChange={set('unit')} className="input-field" placeholder="kg / piece / litre / dozen" />
              {errors.unit && <p className="mt-1 text-xs text-red-500">{errors.unit}</p>}
            </div>
            <div>
              <label className="label-text" htmlFor="p-stock">Available Stock Quantity</label>
              <input id="p-stock" type="number" min="0" value={form.stock} onChange={set('stock')} className="input-field" placeholder="e.g. 50" />
              {errors.stock && <p className="mt-1 text-xs text-red-500">{errors.stock}</p>}
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input type="checkbox" checked={form.featured} onChange={(e) => setForm((f) => ({ ...f, featured: e.target.checked }))} className="h-4 w-4 accent-green-600" />
            Show in Featured Products on the home page
          </label>

          <button type="submit" disabled={submitting} className="btn-primary !py-3">
            {submitting ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <Save className="h-5 w-5" />}
            {submitting ? 'Adding product...' : 'Add Product'}
          </button>
        </div>

        {/* Image upload side */}
        <div className="card h-fit space-y-4 p-6">
          <h3 className="text-base font-bold text-gray-900">Product Image</h3>
          <div className="overflow-hidden rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50">
            {form.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={form.image} alt="Product preview" className="aspect-square w-full object-cover" />
            ) : (
              <div className="flex aspect-square flex-col items-center justify-center gap-2 text-gray-400">
                <Upload className="h-8 w-8" />
                <p className="text-xs">Upload an image or paste a URL</p>
              </div>
            )}
          </div>

          <label className="btn-outline w-full cursor-pointer">
            {uploading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-brand border-t-transparent" /> : <Upload className="h-4 w-4" />}
            {uploading ? 'Uploading...' : 'Upload Image'}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={onFileUpload} className="hidden" disabled={uploading} />
          </label>

          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span className="h-px flex-1 bg-gray-200" /> or <span className="h-px flex-1 bg-gray-200" />
          </div>

          <div>
            <label className="label-text" htmlFor="p-img-url">Image URL</label>
            <div className="relative">
              <LinkIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input id="p-img-url" value={form.image} onChange={set('image')} className="input-field pl-10" placeholder="https://..." />
            </div>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
