'use client';

// Footer for all public-facing pages. Uses the new X logo shape (per assignment
// UI requirement #9: "Use the new X logo instead of the old Twitter bird").

import Link from 'next/link';
import { Leaf, Mail, Phone, MapPin } from 'lucide-react';

// Brand icons removed from lucide-react — inline SVG paths (simple shapes)
function FacebookIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5H16.6V4.9c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4V11H8v3h2.4v7h3.1z" />
    </svg>
  );
}

function InstagramIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.9C18.2 5 12 5 12 5s-6.2 0-7.8.3A2.6 2.6 0 0 0 2.4 7.2 27 27 0 0 0 2 12a27 27 0 0 0 .4 4.8 2.6 2.6 0 0 0 1.8 1.9c1.6.3 7.8.3 7.8.3s6.2 0 7.8-.3a2.6 2.6 0 0 0 1.8-1.9A27 27 0 0 0 22 12a27 27 0 0 0-.4-4.8zM10 15.2V8.8l5.2 3.2L10 15.2z" />
    </svg>
  );
}

function XLogo({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-100 bg-gray-50">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white">
              <Leaf className="h-5 w-5" />
            </span>
            <span className="text-lg font-extrabold text-gray-900">
              Green<span className="text-brand">Basket</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-gray-600">
            Your smart grocery marketplace. Fresh products from trusted local stores, delivered
            fast to your doorstep across Bangladesh.
          </p>
          <div className="mt-5 flex gap-2">
            {[FacebookIcon, InstagramIcon, YoutubeIcon].map((Icon, i) => (
              <a key={i} href="#" aria-label="social link" className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition-colors hover:border-brand hover:text-brand">
                <Icon className="h-4 w-4" />
              </a>
            ))}
            <a href="#" aria-label="X (Twitter)" className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition-colors hover:border-brand hover:text-brand">
              <XLogo className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Quick links */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">Quick Links</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
            <li><Link href="/" className="hover:text-brand">Home</Link></li>
            <li><Link href="/shop" className="hover:text-brand">Shop</Link></li>
            <li><Link href="/login" className="hover:text-brand">Login</Link></li>
            <li><Link href="/register" className="hover:text-brand">Register</Link></li>
            <li><Link href="/dashboard/customer/cart" className="hover:text-brand">My Cart</Link></li>
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">Categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-gray-600">
            <li><Link href="/shop?category=fruits" className="hover:text-brand">Fruits</Link></li>
            <li><Link href="/shop?category=vegetables" className="hover:text-brand">Vegetables</Link></li>
            <li><Link href="/shop?category=dairy-eggs" className="hover:text-brand">Dairy &amp; Eggs</Link></li>
            <li><Link href="/shop?category=meat-fish" className="hover:text-brand">Meat &amp; Fish</Link></li>
            <li><Link href="/shop?category=pantry" className="hover:text-brand">Pantry</Link></li>
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-gray-900">Get in Touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-gray-600">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
              <span>House 12, Road 5, Dhanmondi, Dhaka 1205</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-brand" />
              <span>Support: 16793 (9am - 10pm)</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-brand" />
              <span>support@greenbasket.com</span>
            </li>
          </ul>
          <div className="mt-5 rounded-xl bg-brand-light px-4 py-3 text-xs leading-5 text-gray-700">
            Free home delivery on orders over <span className="font-bold text-brand">৳1000</span> within
            the city. Cash on Delivery &amp; secure online payments.
          </div>
        </div>
      </div>

      <div className="border-t border-gray-200">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-gray-500 sm:flex-row sm:px-6">
          <p>© 2026 GreenBasket. All rights reserved.</p>
          <p>Smart Grocery Marketplace &amp; Delivery System</p>
        </div>
      </div>
    </footer>
  );
}
