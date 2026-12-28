'use client';

import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { ProfileForm } from '@/components/dashboard/ProfileForm';

export default function ManagerProfilePage() {
  return (
    <DashboardLayout role="storeManager" title="Manager Profile">
      <ProfileForm />
    </DashboardLayout>
  );
}
