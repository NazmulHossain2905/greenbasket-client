'use client';

// Dashboard widgets: stat cards and recharts-based charts
// (PDF: "Charts and graphs for quick data visualization").

import { StatCardSkeleton } from '@/components/shared/UIComponents';
import {
  Users, UserCog, Store, Package, ClipboardList, Clock, CheckCheck, Banknote,
  PackageCheck, PackageX, AlertTriangle, XCircle, Wallet,
} from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = ['#16a34a', '#f59e0b', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'];

export function StatGrid({ stats, loading }) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <StatCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  const ICONS = {
    Users, UserCog, Store, Package, ClipboardList, Clock, CheckCheck, Banknote,
    PackageCheck, PackageX, AlertTriangle, XCircle, Wallet,
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((s) => {
        const Icon = ICONS[s.icon] || Package;
        return (
          <div key={s.label} className="stat-card">
            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${s.color || 'bg-brand-light text-brand'}`}>
              <Icon className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-gray-500">{s.label}</p>
              <p className="text-xl font-extrabold text-gray-900">{s.value}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function SalesLineChart({ data, xKey = 'date', yKey = 'sales', label = 'Sales' }) {
  if (!data || data.length === 0) {
    return <p className="py-10 text-center text-sm text-gray-400">No data to chart yet.</p>;
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
          <XAxis dataKey={xKey} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
          <Tooltip formatter={(v) => [`${label === 'Sales' ? '৳' : ''}${Number(v).toLocaleString()}`, label]} />
          <Line type="monotone" dataKey={yKey} stroke="#16a34a" strokeWidth={2.5} dot={{ r: 3, fill: '#16a34a' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RevenueBarChart({ data }) {
  if (!data || data.length === 0) {
    return <p className="py-10 text-center text-sm text-gray-400">No data to chart yet.</p>;
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0fdf4" />
          <XAxis dataKey="store" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} interval={0} angle={-12} height={40} textAnchor="end" />
          <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={48} />
          <Tooltip formatter={(v) => [`৳${Number(v).toLocaleString()}`, 'Revenue']} />
          <Bar dataKey="revenue" fill="#16a34a" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function StatusPieChart({ data, nameKey = 'status', valueKey = 'count' }) {
  if (!data || data.length === 0) {
    return <p className="py-10 text-center text-sm text-gray-400">No data to chart yet.</p>;
  }
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey={valueKey} nameKey={nameKey} innerRadius={50} outerRadius={80} paddingAngle={4}>
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={28} iconSize={10} wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ChartCard({ title, children }) {
  return (
    <div className="card p-5">
      <h3 className="mb-4 text-sm font-bold text-gray-900">{title}</h3>
      {children}
    </div>
  );
}
