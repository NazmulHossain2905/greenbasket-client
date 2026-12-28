'use client';

// Manager Overview: store-scoped stats + sales chart + top products.

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { StatGrid, ChartCard, SalesLineChart, RevenueBarChart } from '@/components/dashboard/DashboardWidgets';
import { userAPI } from '@/services/api';
import { formatBDT } from '@/lib/utils';

export default function ManagerOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI
      .managerOverview()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const s = data?.stats || {};
  const stats = [
    { label: 'Total Products', value: s.totalProducts ?? 0, icon: 'Package' },
    { label: 'Available Products', value: s.availableProducts ?? 0, icon: 'PackageCheck' },
    { label: 'Low Stock Products', value: s.lowStockProducts ?? 0, icon: 'AlertTriangle', color: 'bg-amber-50 text-amber-500' },
    { label: 'Out of Stock Products', value: s.outOfStockProducts ?? 0, icon: 'PackageX', color: 'bg-red-50 text-red-500' },
    { label: 'Total Orders', value: s.totalOrders ?? 0, icon: 'ClipboardList' },
    { label: 'Pending Orders', value: s.pendingOrders ?? 0, icon: 'Clock', color: 'bg-amber-50 text-amber-500' },
    { label: 'Completed Orders', value: s.completedOrders ?? 0, icon: 'CheckCheck' },
    { label: 'Total Sales', value: formatBDT(s.totalSales ?? 0), icon: 'Banknote' },
  ];

  return (
    <DashboardLayout role="storeManager" title="Store Manager Overview">
      {data?.store && (
        <div className="card mb-6 flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <p className="text-xs uppercase tracking-wide text-gray-400">My Assigned Store</p>
            <p className="text-lg font-extrabold text-gray-900">{data.store.name}</p>
          </div>
          <p className="text-sm text-gray-500">{data.store.address || ''}</p>
        </div>
      )}

      <StatGrid stats={stats} loading={loading} />

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ChartCard title="Sales (last 14 days)">
          <SalesLineChart data={data?.salesByDay || []} />
        </ChartCard>
        <ChartCard title="Top Selling Products">
          <RevenueBarChart data={(data?.topProducts || []).map((p) => ({ store: p.name, revenue: p.revenue }))} />
        </ChartCard>
      </div>
    </DashboardLayout>
  );
}
