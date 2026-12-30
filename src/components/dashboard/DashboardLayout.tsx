'use client';

// Dashboard shell: sidebar + content area, role-guarded.
// Ensures protected pages remain accessible after reload (session restored
// via AuthContext -> /api/auth/me with the httpOnly cookie).

import { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { LoadingScreen } from '@/components/shared/UIComponents';
import {
  LayoutDashboard, ShoppingBasket, ShoppingCart, ClipboardList, UserRound,
  Package, PackagePlus, Boxes, Users, CreditCard, Menu, X, Leaf, LogOut, Store,
} from 'lucide-react';

const NAV = {
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/admin/managers', label: 'Manage Store Managers', icon: Users },
    { href: '/dashboard/admin/transactions', label: 'Manage Transactions', icon: CreditCard },
    { href: '/dashboard/admin/profile', label: 'Admin Profile', icon: UserRound },
  ],
  storeManager: [
    { href: '/dashboard/manager', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/manager/my-store', label: 'My Store', icon: Boxes },
    { href: '/dashboard/manager/add-product', label: 'Add Products', icon: PackagePlus },
    { href: '/dashboard/manager/orders', label: 'Manage Orders', icon: ClipboardList },
    { href: '/dashboard/manager/profile', label: 'Manager Profile', icon: UserRound },
  ],
  customer: [
    { href: '/dashboard/customer', label: 'Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/customer/cart', label: 'My Cart', icon: ShoppingCart },
    { href: '/dashboard/customer/orders', label: 'My Orders', icon: ClipboardList },
    { href: '/dashboard/customer/profile', label: 'My Profile', icon: UserRound },
  ],
};

export default function DashboardLayout({ role, title, children }) {
  const { user, loading, logout, dashboardPath } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  // close the mobile sidebar when the route changes (adjust state during render)
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setSidebarOpen(false);
  }

  // auth guard: wait for session restore, then enforce role
  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    } else if (user.role !== role) {
      router.replace(dashboardPath); // wrong dashboard -> own dashboard
    }
  }, [loading, user, role, router, pathname, dashboardPath]);

  if (loading || !user || user.role !== role) {
    return <LoadingScreen label="Loading dashboard..." />;
  }

  // Manager account states that block dashboard usage (server enforces the same rules).
  const managerStatus = user.role === 'storeManager' ? (user.managerStatus || 'none') : 'none';
  if (managerStatus === 'pending' || managerStatus === 'rejected' || user.isActive === false) {
    const rejected = managerStatus === 'rejected';
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-3xl flex-col items-center justify-center gap-5 px-4 text-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-amber-500">
          {rejected ? <UserRound className="h-10 w-10" /> : <Store className="h-10 w-10" />}
        </span>
        <h1 className="text-2xl font-extrabold text-gray-900">
          {rejected
            ? 'Application rejected'
            : managerStatus === 'pending'
              ? 'Waiting for admin approval'
              : 'Account deactivated'}
        </h1>
        <p className="max-w-md text-sm leading-6 text-gray-500">
          {rejected
            ? 'Your store manager application was rejected by the administrator. Please contact support if you think this is a mistake.'
            : managerStatus === 'pending'
              ? 'Your store manager account is pending. An administrator needs to approve it and assign your store before you can manage products and orders.'
              : 'Your account has been deactivated by the administrator. Please contact support for assistance.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/" className="btn-outline">
            <Leaf className="h-4 w-4" /> Back to Home
          </Link>
          <button
            onClick={async () => { await logout(); router.push('/'); }}
            className="btn-primary"
          >
            <LogOut className="h-4 w-4" /> Logout
          </button>
        </div>
      </div>
    );
  }

  const links = NAV[role] || [];

  return (
    <div className="mx-auto flex w-full max-w-[100rem] gap-6 px-4 py-8 sm:px-6">
      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-16 z-40 flex h-12 items-center justify-between border-b border-gray-100 bg-white px-4 lg:hidden">
        <button onClick={() => setSidebarOpen((v) => !v)} className="flex items-center gap-2 text-sm font-bold text-gray-700">
          <Menu className="h-5 w-5" /> Dashboard Menu
        </button>
        <span className="flex items-center gap-1.5 text-sm font-bold text-brand">
          <Leaf className="h-4 w-4" /> GreenBasket
        </span>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 top-16 z-40 w-64 shrink-0 overflow-y-auto border-r border-gray-100 bg-white p-4 transition-transform duration-300 lg:sticky lg:top-24 lg:z-auto lg:h-fit lg:translate-x-0 lg:rounded-2xl lg:border lg:shadow-sm ${
          sidebarOpen ? 'translate-x-0 shadow-xl' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* user profile section */}
        <div className="mb-4 flex items-center gap-3 rounded-2xl bg-brand-light p-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={user.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=16a34a&color=fff`}
            alt={user.name}
            className="h-11 w-11 rounded-xl object-cover"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-gray-900">{user.name}</p>
            <p className="truncate text-xs text-gray-500">
              {role === 'admin' ? 'Administrator' : role === 'storeManager' ? 'Store Manager' : 'Customer'}
            </p>
          </div>
        </div>

        <nav className="space-y-1">
          {links.map((l) => {
            const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  active ? 'bg-brand text-white shadow-sm' : 'text-gray-600 hover:bg-brand-light hover:text-brand'
                }`}
              >
                <l.icon className="h-5 w-5 shrink-0" />
                {l.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={async () => { await logout(); router.push('/'); }}
          className="mt-6 flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut className="h-5 w-5" /> Logout
        </button>
      </aside>

      {/* overlay for mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 top-16 z-30 bg-gray-900/40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Content */}
      <div className="mt-12 min-w-0 flex-1 lg:mt-0">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 sm:text-3xl">{title}</h1>
            <p className="mt-1 text-sm text-gray-500">Welcome back, {user.name.split(' ')[0]} 👋</p>
          </div>
          {role === 'storeManager' && user && (
            <span className="badge items-center gap-1.5 bg-brand-light px-3 py-1.5 text-brand">
              <Store className="h-3.5 w-3.5" /> Manager dashboard
            </span>
          )}
        </div>
        <div className="dashboard-content">{children}</div>
      </div>
    </div>
  );
}
