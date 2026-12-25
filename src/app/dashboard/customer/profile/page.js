'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { ProfileForm } from '@/components/dashboard/ProfileForm';

export default function CustomerProfilePage() {
  return (
    <DashboardLayout role="customer" title="My Profile">
      <ProfileForm />
    </DashboardLayout>
  );
}
