'use client';

// Registration page: name, email, photo URL, password with live validation,
// role selection (Store Manager / Normal User), Google social login.

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { UserPlus, Eye, EyeOff, Store, User } from 'lucide-react';
import GoogleLoginButton from '@/components/shared/GoogleLoginButton';

const passwordChecks = (pw) => ({
  length: pw.length >= 6,
  upper: /[A-Z]/.test(pw),
  lower: /[a-z]/.test(pw),
});

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();

  const [form, setForm] = useState<any>({ name: '', email: '', photo: '', password: '', role: 'customer' });
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  const checks = passwordChecks(form.password);

  const setFormField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const errs: any = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (form.photo.trim() && !/^https?:\/\/.+/.test(form.photo.trim())) errs.photo = 'Photo URL must start with http:// or https://';
    if (!form.password) errs.password = 'Password is required';
    else {
      if (!checks.length) errs.password = 'Password must be at least 6 characters long';
      else if (!checks.upper) errs.password = 'Password must contain at least one uppercase letter';
      else if (!checks.lower) errs.password = 'Password must contain at least one lowercase letter';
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
      // BetterAuth stores the photo URL with the new user (image -> photo field).
      await register({ ...form, photo: form.photo.trim() });
      toast.success('Registration successful! Please log in.');
      router.push('/login');
    } catch (err: any) {
      toast.error(err.message || 'Registration failed');
      if (err?.message?.toLowerCase().includes('password')) setErrors((e) => ({ ...e, password: err.message }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900">Create Your Account</h1>
          <p className="mt-1 text-sm text-gray-500">Join GreenBasket and start grocery shopping</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label htmlFor="name" className="label-text">Name</label>
            <input id="name" value={form.name} onChange={setFormField('name')} placeholder="Your full name" className="input-field" />
            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="label-text">Email</label>
            <input id="email" type="email" value={form.email} onChange={setFormField('email')} placeholder="you@example.com" className="input-field" />
            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
          </div>

          {/* Profile Photo URL */}
          <div>
            <label htmlFor="photo" className="label-text">Photo URL</label>
            <input
              id="photo"
              type="url"
              value={form.photo}
              onChange={setFormField('photo')}
              placeholder="https://example.com/photo.jpg (optional)"
              className="input-field"
            />
            <div className="mt-2 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={form.photo.trim() || `https://ui-avatars.com/api/?name=${encodeURIComponent(form.name || 'New User')}&background=16a34a&color=fff&size=96`}
                alt="Profile preview"
                className="h-12 w-12 rounded-xl border border-gray-100 object-cover"
              />
              <p className="text-xs leading-4 text-gray-400">
                Paste any photo URL — or skip it and upload a picture from your Profile page later.
              </p>
            </div>
            {errors.photo && <p className="mt-1 text-xs text-red-500">{errors.photo}</p>}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="label-text">Password</label>
            <div className="relative">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={setFormField('password')}
                placeholder="••••••••"
                className="input-field pr-11"
                autoComplete="new-password"
              />
              <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600" aria-label="Toggle password visibility">
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {/* live password requirement indicators */}
            <ul className="mt-2 space-y-1 text-xs">
              <li className={checks.length ? 'text-green-600' : 'text-gray-400'}>
                {checks.length ? '✓' : '•'} At least 6 characters long
              </li>
              <li className={checks.upper ? 'text-green-600' : 'text-gray-400'}>
                {checks.upper ? '✓' : '•'} At least one uppercase letter
              </li>
              <li className={checks.lower ? 'text-green-600' : 'text-gray-400'}>
                {checks.lower ? '✓' : '•'} At least one lowercase letter
              </li>
            </ul>
            {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
          </div>

          {/* Role selection */}
          <div>
            <span className="label-text">Register as</span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: 'customer' }))}
                className={`flex items-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${form.role === 'customer' ? 'border-brand bg-brand-light text-brand' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                <User className="h-5 w-5" /> Normal User
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, role: 'storeManager' }))}
                className={`flex items-center gap-2 rounded-xl border-2 px-4 py-3 text-sm font-semibold transition-colors ${form.role === 'storeManager' ? 'border-brand bg-brand-light text-brand' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
              >
                <Store className="h-5 w-5" /> Store Manager
              </button>
            </div>
            {form.role === 'storeManager' && (
              <p className="mt-2 text-xs text-gray-400">Your account stays pending until an admin approves it and assigns a store.</p>
            )}
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <UserPlus className="h-5 w-5" />}
            {submitting ? 'Creating account...' : 'Register'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-400">OR</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <GoogleLoginButton label="Sign up with Google" />

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account? <Link href="/login" className="font-bold text-brand hover:underline">Login</Link>
        </p>
      </div>
    </div>
  );
}