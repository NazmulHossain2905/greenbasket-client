'use client';

// Reset password page: email + code + new password with validation.

import { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { authAPI } from '@/services/api';
import { toast } from 'sonner';
import { ShieldCheck } from 'lucide-react';

const passwordChecks = (pw) => ({
  length: pw.length >= 6,
  upper: /[A-Z]/.test(pw),
  lower: /[a-z]/.test(pw),
});

function ResetForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [email, setEmail] = useState(searchParams.get('email') || '');
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const checks = passwordChecks(newPassword);
  const allValid = checks.length && checks.upper && checks.lower;

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email || !code || !newPassword) {
      setError('All fields are required.');
      return;
    }
    if (!allValid) {
      setError('New password does not meet the requirements.');
      return;
    }
    setSubmitting(true);
    try {
      await authAPI.resetPassword({ email, code, newPassword });
      toast.success('Password reset successful! Please log in.');
      router.push('/login');
    } catch (err) {
      setError(err.message || 'Reset failed');
      toast.error(err.message || 'Reset failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand">
            <ShieldCheck className="h-7 w-7" />
          </span>
          <h1 className="text-2xl font-extrabold text-gray-900">Reset Password</h1>
          <p className="mt-1 text-sm text-gray-500">Enter the reset code and your new password.</p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="label-text">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" />
          </div>
          <div>
            <label htmlFor="code" className="label-text">Reset Code</label>
            <input
              id="code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="8-character code"
              className="input-field font-mono tracking-widest"
            />
          </div>
          <div>
            <label htmlFor="newPassword" className="label-text">New Password</label>
            <input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-field"
              autoComplete="new-password"
            />
            <ul className="mt-2 space-y-1 text-xs">
              <li className={checks.length ? 'text-green-600' : 'text-gray-400'}>{checks.length ? '✓' : '•'} At least 6 characters</li>
              <li className={checks.upper ? 'text-green-600' : 'text-gray-400'}>{checks.upper ? '✓' : '•'} One uppercase letter</li>
              <li className={checks.lower ? 'text-green-600' : 'text-gray-400'}>{checks.lower ? '✓' : '•'} One lowercase letter</li>
            </ul>
          </div>

          {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : null}
            {submitting ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          <Link href="/login" className="font-bold text-brand hover:underline">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetForm />
    </Suspense>
  );
}
