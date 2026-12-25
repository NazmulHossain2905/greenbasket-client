'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { ProfileForm } from '@/components/dashboard/ProfileForm';

export default function AdminProfilePage() {
  return (
    <DashboardLayout role="admin" title="Admin Profile">
      <ProfileForm />
    </DashboardLayout>
  );
}
