'use client';

// Forgot password: enter email -> receive a reset code (shown in the response
// because no email service is configured for this project) -> reset on the
// reset-password page.

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authAPI } from '@/services/api';
import { toast } from 'sonner';
import { KeyRound, MailQuestion } from 'lucide-react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!email) {
      setError('Please enter your account email.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authAPI.forgotPassword(email);
      toast.success('Reset code generated');
      // dev mode: the code is returned in the response; pass it to the reset page
      if (res.data?.resetCode) {
        router.push(`/reset-password?email=${encodeURIComponent(email)}&code=${res.data.resetCode}`);
      } else {
        toast.info('If the account exists, a reset code has been generated.');
      }
    } catch (err) {
      setError(err.message || 'Something went wrong');
      toast.error(err.message || 'Something went wrong');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[80vh] max-w-7xl items-center justify-center px-4 py-10">
      <div className="card w-full max-w-md p-8">
        <div className="mb-6 text-center">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand">
            <MailQuestion className="h-7 w-7" />
          </span>
          <h1 className="text-2xl font-extrabold text-gray-900">Forgot Password?</h1>
          <p className="mt-1 text-sm text-gray-500">
            Enter your account email and we&apos;ll generate a password reset code.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="label-text">Account Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input-field"
            />
          </div>

          {error && <p className="rounded-xl bg-red-50 px-4 py-2.5 text-sm text-red-600">{error}</p>}

          <button type="submit" disabled={submitting} className="btn-primary w-full !py-3">
            {submitting ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" /> : <KeyRound className="h-5 w-5" />}
            {submitting ? 'Generating code...' : 'Get Reset Code'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Remembered it? <Link href="/login" className="font-bold text-brand hover:underline">Back to Login</Link>
        </p>
      </div>
    </div>
  );
}
