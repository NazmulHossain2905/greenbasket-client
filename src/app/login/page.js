'use client';

// Login page: email + password, forgot password link, Google social login.
// After login, redirects to ?redirect=... or the role dashboard.

import { useState, Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { LogIn, Eye, EyeOff } from 'lucide-react';
import GoogleLoginButton from '@/components/shared/GoogleLoginButton';
import { API_URL } from '@/lib/utils';

function LoginForm() {
  const { login, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect'); // intended route (e.g. product details)

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // already logged in -> go to intended route or dashboard
  useEffect(() => {
    if (!authLoading && user) {
      const dash =
        user.role === 'admin' ? '/dashboard/admin' : user.role === 'storeManager' ? '/dashboard/manager' : '/dashboard/customer';
      router.replace(redirect || dash);
    }
  }, [user, authLoading, redirect, router]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name}!`);
      const dash =
        u.role === 'admin' ? '/dashboard/admin' : u.role === 'storeManager' ? '/dashboard/manager' : '/dashboard/customer';
      router.replace(redirect || dash); // redirect to intended route or role dashboard
    } catch (err) {
      setError(err.message || 'Login failed');
      toast.error(err.message || 'Login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold text-gray-900">Welcome Back</h1>
          <p className="mt-1 text-sm text-gray-500">Log in to your GreenBasket account</p>
        </div>

        {redirect && (
          <p className="mb-4 rounded-xl bg-brand-light px-4 py-2.5 text-xs text-gray-600">
            Please log in to continue to your requested page.
          </p>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="label-text">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
              autoComplete="email"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="label-text">Password</label>
              <Link href="/forgot-password" className="mb-1.5 text-xs font-semibold text-brand hover:underline">
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <input
                id="password"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field pr-11"
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label={showPw ? 'Hide password' : 'Show password'}
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <LogIn className="h-5 w-5" />}
            {submitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        {/* divider */}
        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-gray-200" />
          <span className="text-xs text-gray-400">OR</span>
          <span className="h-px flex-1 bg-gray-200" />
        </div>

        <GoogleLoginButton
          onSuccess={(u) => {
            const dash = u.role === 'admin' ? '/dashboard/admin' : u.role === 'storeManager' ? '/dashboard/manager' : '/dashboard/customer';
            router.replace(redirect || dash);
          }}
        />

        <p className="mt-6 text-center text-sm text-gray-500">
          New to GreenBasket?{' '}
          <Link href="/register" className="font-bold text-brand hover:underline">Register</Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
