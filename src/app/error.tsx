'use client';

// Custom unexpected-application-error page (Next.js error boundary).

import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function GlobalError({ error, reset }) {
  const { user, dashboardPath } = useAuth();

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-5 px-4 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-amber-500">
        <AlertTriangle className="h-10 w-10" />
      </span>
      <h1 className="text-3xl font-extrabold text-gray-900">Something went wrong</h1>
      <p className="max-w-md text-sm leading-6 text-gray-500">
        An unexpected error occurred while loading this page. Please try again — if the problem
        persists, contact GreenBasket support.
      </p>
      {error?.message && process.env.NODE_ENV === 'development' && (
        <pre className="max-w-lg overflow-x-auto rounded-xl bg-gray-100 p-3 text-left text-xs text-red-600">
          {error.message}
        </pre>
      )}
      <div className="flex flex-wrap justify-center gap-3">
        <button onClick={reset} className="btn-primary">
          <RotateCcw className="h-4 w-4" /> Try Again
        </button>
        <Link href="/" className="btn-outline">
          <Home className="h-4 w-4" /> Home
        </Link>
        {user && (
          <Link href={dashboardPath} className="btn-outline">
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
        )}
      </div>
    </div>
  );
}
