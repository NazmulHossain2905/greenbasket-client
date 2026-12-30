'use client';

// Main navbar: role-aware links, cart icon with dynamic count, profile dropdown.

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Leaf, ShoppingBasket, LogIn, UserPlus, LayoutDashboard, LogOut, ShoppingCart, ChevronDown, Menu, X, Package } from 'lucide-react';

export default function Navbar() {
  const { user, logout, dashboardPath } = useAuth();
  const { totalQty } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  // close the mobile menu when the route changes (adjust state during render)
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setMenuOpen(false);
  }
  useEffect(() => {
    const onClick = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    const onKey = (e) => {
      // Escape closes the open menu / dropdown for keyboard users
      if (e.key === 'Escape') {
        setProfileOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setProfileOpen(false);
    router.push('/');
  };

  const navLink = (href, label) => (
    <Link
      href={href}
      className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:text-brand ${
        pathname === href ? 'text-brand' : 'text-gray-700'
      }`}
    >
      {label}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
            <Leaf className="h-5 w-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight text-gray-900">
            Green<span className="text-brand">Basket</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {navLink('/', 'Home')}
          {navLink('/shop', 'Shop')}
          {!user && navLink('/login', 'Login')}
          {!user && navLink('/register', 'Register')}
          {user && navLink(dashboardPath, 'Dashboard')}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {/* Cart: shoppers only (guests and customers). Managers/admins don't place orders. */}
          {(!user || user.role === 'customer') && (
            <Link
              href="/dashboard/customer/cart"
              aria-label="Shopping cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 transition-colors hover:border-brand hover:text-brand"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalQty > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                  {totalQty > 99 ? '99+' : totalQty}
                </span>
              )}
            </Link>
          )}

          {user ? (
            <div className="relative" ref={profileRef}>
              <button
                onClick={() => setProfileOpen((v) => !v)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-xl border border-gray-200 py-1.5 pl-1.5 pr-3 transition-colors hover:border-brand"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={user.photo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=16a34a&color=fff`}
                  alt={user.name}
                  className="h-7 w-7 rounded-lg object-cover"
                />
                <span className="hidden max-w-28 truncate text-sm font-medium text-gray-700 sm:block">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="h-4 w-4 text-gray-500" />
              </button>

              {profileOpen && (
                <div role="menu" className="absolute right-0 top-12 w-56 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-lg">
                  <div className="border-b border-gray-100 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-gray-900">{user.name}</p>
                    <p className="truncate text-xs text-gray-500">{user.email}</p>
                    <span className="badge mt-1.5 bg-brand-light text-brand">
                      {user.role === 'storeManager' ? 'Store Manager' : user.role === 'admin' ? 'Admin' : 'Customer'}
                    </span>
                  </div>
                  <Link
                    href={dashboardPath}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-brand-light hover:text-brand"
                  >
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <Link
                    href={`${dashboardPath}/profile`}
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm text-gray-700 hover:bg-brand-light hover:text-brand"
                  >
                    <Package className="h-4 w-4" /> My Profile
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link href="/login" className="btn-outline !px-4">
                <LogIn className="h-4 w-4" /> Login
              </Link>
              <Link href="/register" className="btn-primary !px-4">
                <UserPlus className="h-4 w-4" /> Register
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-700 md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-4 pt-2 md:hidden">
          <div className="flex flex-col gap-1">
            {navLink('/', 'Home')}
            {navLink('/shop', 'Shop')}
            {user ? (
              navLink(dashboardPath, 'Dashboard')
            ) : (
              <>
                {navLink('/login', 'Login')}
                {navLink('/register', 'Register')}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
