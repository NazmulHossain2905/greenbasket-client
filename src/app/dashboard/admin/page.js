'use client';

// Admin Overview: platform-wide statistics + charts (all from aggregation).

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { StatGrid, ChartCard, SalesLineChart, RevenueBarChart } from '@/components/dashboard/DashboardWidgets';
import { userAPI } from '@/services/api';
import { formatBDT } from '@/lib/utils';

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI
      .adminOverview()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const s = data?.stats || {};
  const stats = [
    { label: 'Total Customers', value: s.totalCustomers ?? 0, icon: 'Users' },
    { label: 'Total Store Managers', value: s.totalStoreManagers ?? 0, icon: 'UserCog' },
    { label: 'Total Stores', value: s.totalStores ?? 0, icon: 'Store' },
    { label: 'Total Products', value: s.totalProducts ?? 0, icon: 'Package' },
    { label: 'Total Orders', value: s.totalOrders ?? 0, icon: 'ClipboardList' },
    { label: 'Pending Orders', value: s.pendingOrders ?? 0, icon: 'Clock', color: 'bg-amber-50 text-amber-500' },
    { label: 'Delivered Orders', value: s.deliveredOrders ?? 0, icon: 'CheckCheck' },
    { label: 'Total Revenue (Paid)', value: formatBDT(s.totalRevenue ?? 0), icon: 'Banknote' },
  ];

  return (
    <DashboardLayout role="admin" title="Admin Overview">
      <StatGrid stats={stats} loading={loading} />

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ChartCard title="Orders per day (last 14 days)">
          <SalesLineChart data={data?.ordersByDay || []} yKey="orders" label="Orders" />
        </ChartCard>
        <ChartCard title="Revenue by store (Paid orders)">
          <RevenueBarChart data={data?.revenueByStore || []} />
        </ChartCard>
      </div>
    </DashboardLayout>
  );
}
