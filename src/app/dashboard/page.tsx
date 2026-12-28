'use client';

// /dashboard -> redirect to the dashboard matching the logged-in role.

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LoadingScreen } from '@/components/shared/UIComponents';

export default function DashboardIndexPage() {
  const { user, loading, dashboardPath } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (user) router.replace(dashboardPath);
    else router.replace('/login?redirect=/dashboard');
  }, [user, loading, dashboardPath, router]);

  return <LoadingScreen label="Opening your dashboard..." />;
}
