'use client';

// Customer Overview: stats from MongoDB aggregation + recent orders + charts.

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { StatGrid, ChartCard, StatusPieChart, SalesLineChart } from '@/components/dashboard/DashboardWidgets';
import { userAPI, orderAPI } from '@/services/api';
import { formatBDT, formatDate, ORDER_STATUS_LABEL, ORDER_STATUS_STYLE } from '@/lib/utils';
import { EmptyState, LoadingScreen } from '@/components/shared/UIComponents';
import { ClipboardList, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';

export default function CustomerOverviewPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await userAPI.customerOverview();
        setData(res.data);
      } catch {
        setData({ stats: {}, ordersByStatus: [], recentOrders: [] });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const s = data?.stats || {};
  const stats = [
    { label: 'Total Orders', value: s.totalOrders ?? 0, icon: 'ClipboardList' },
    { label: 'Pending Orders', value: s.pendingOrders ?? 0, icon: 'Clock' },
    { label: 'Completed Orders', value: s.completedOrders ?? 0, icon: 'CheckCheck' },
    { label: 'Cancelled Orders', value: s.cancelledOrders ?? 0, icon: 'XCircle' },
  ];

  return (
    <DashboardLayout role="customer" title="Customer Overview">
      <StatGrid stats={stats} loading={loading} />

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <ChartCard title="My Orders by Status">
          <StatusPieChart data={data?.ordersByStatus || []} />
        </ChartCard>
        <ChartCard title={`Total Spent on Delivered Orders: ${formatBDT(s.totalSpent || 0)}`}>
          <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl bg-brand-light text-center">
            <p className="text-4xl font-extrabold text-brand">{formatBDT(s.totalSpent || 0)}</p>
            <p className="text-sm text-gray-500">across {s.completedOrders || 0} completed orders</p>
          </div>
        </ChartCard>
      </div>

      {/* Recent orders */}
      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-100 p-5">
          <h3 className="text-sm font-bold text-gray-900">Recent Orders</h3>
          <Link href="/dashboard/customer/orders" className="text-xs font-bold text-brand hover:underline">
            View All
          </Link>
        </div>
        {loading ? (
          <div className="p-5"><LoadingScreen /></div>
        ) : (data?.recentOrders || []).length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ClipboardList}
              title="No orders yet"
              message="You have not placed any orders yet. Place your first grocery order and track it here."
              actionHref="/shop"
              actionLabel="Start Shopping"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-sm">
              <thead className="bg-gray-50 text-left text-xs uppercase text-gray-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">Order #</th>
                  <th className="px-5 py-3 font-semibold">Store</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Amount</th>
                  <th className="px-5 py-3 font-semibold">Payment</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {data.recentOrders.map((o) => (
                  <tr key={o._id} className="hover:bg-brand-light/40">
                    <td className="px-5 py-3.5 font-mono text-xs font-bold text-gray-900">{o.orderNumber}</td>
                    <td className="px-5 py-3.5 text-gray-600">{o.store?.name || '—'}</td>
                    <td className="px-5 py-3.5 text-gray-600">{formatDate(o.createdAt)}</td>
                    <td className="px-5 py-3.5 font-bold text-gray-900">{formatBDT(o.totalAmount)}</td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${o.paymentStatus === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className={`badge ${ORDER_STATUS_STYLE[o.orderStatus]}`}>{ORDER_STATUS_LABEL[o.orderStatus]}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
