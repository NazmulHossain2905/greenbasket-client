'use client';

// "How It Works" (additional section 1) and "Shop by Category" (additional section 2)
// plus the "Why Choose GreenBasket" section.

import Link from 'next/link';
import { FadeInWhenVisible, StaggerContainer, StaggerItem } from '@/components/shared/MotionHelpers';
import { Leaf, Wallet, Truck, ShieldCheck, UserPlus, Search, CreditCard, PackageCheck } from 'lucide-react';

// ---------- Why Choose GreenBasket ----------
export function WhyChooseSection() {
  const benefits = [
    {
      icon: Leaf,
      title: 'Fresh and Quality Products',
      text: 'Every item is sourced fresh daily from verified local stores and quality-checked before packing.',
    },
    {
      icon: Wallet,
      title: 'Affordable Prices',
      text: 'Compare prices across stores and enjoy weekly discounts on daily essentials without leaving home.',
    },
    {
      icon: Truck,
      title: 'Fast Home Delivery',
      text: 'Same-day delivery slots across the city with live order tracking from store to your doorstep.',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Payment System',
      text: 'Pay safely online with SSLCommerz or choose Cash on Delivery. Your payments are always protected.',
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <FadeInWhenVisible className="text-center">
        <span className="section-kicker">Why GreenBasket</span>
        <h2 className="section-title">Why Choose GreenBasket?</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-500">
          We make grocery shopping simple, affordable and reliable for thousands of families.
        </p>
      </FadeInWhenVisible>

      <StaggerContainer className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {benefits.map((b) => (
          <StaggerItem key={b.title} className="h-full">
            <div className="card group h-full p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                <b.icon className="h-7 w-7" />
              </span>
              <h3 className="mt-5 text-base font-bold text-gray-900">{b.title}</h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">{b.text}</p>
            </div>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}

// ---------- How It Works (additional section 1) ----------
export function HowItWorksSection() {
  const steps = [
    { icon: UserPlus, title: 'Create Your Account', text: 'Register in seconds as a customer and get instant access to all stores and products.' },
    { icon: Search, title: 'Search & Add to Cart', text: 'Filter by category and availability, then add your favourite groceries to the cart.' },
    { icon: CreditCard, title: 'Checkout Securely', text: 'Enter your delivery address and pay with Cash on Delivery or SSLCommerz online payment.' },
    { icon: PackageCheck, title: 'Receive at Your Door', text: 'Track your order live while the store prepares and delivers your groceries to you.' },
  ];

  return (
    <section className="bg-gray-50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <FadeInWhenVisible className="text-center">
          <span className="section-kicker">Simple Process</span>
          <h2 className="section-title">How GreenBasket Works</h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-500">
            Four easy steps from registration to fresh groceries at your door.
          </p>
        </FadeInWhenVisible>

        <StaggerContainer className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <StaggerItem key={s.title} className="h-full">
              <div className="card relative h-full p-6">
                <span className="absolute right-5 top-4 text-4xl font-extrabold text-brand-light">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand text-white">
                  <s.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-base font-bold text-gray-900">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">{s.text}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </section>
  );
}

// ---------- Shop by Category (additional section 2) ----------
export function CategorySection({ categories }) {
  const emoji = {
    fruits: '🍎', vegetables: '🥕', 'dairy-eggs': '🥛', 'meat-fish': '🍗',
    'rice-grains': '🍚', bakery: '🍞', pantry: '🧂', beverages: '🧃',
    snacks: '🍿', household: '🧼',
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <FadeInWhenVisible className="text-center">
        <span className="section-kicker">Browse Aisles</span>
        <h2 className="section-title">Shop by Category</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-gray-500">
          Everything your kitchen needs, neatly organised in grocery aisles.
        </p>
      </FadeInWhenVisible>

      <StaggerContainer className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {(categories || []).slice(0, 10).map((c) => (
          <StaggerItem key={c._id}>
            <Link
              href={`/shop?category=${c.slug}`}
              className="card group flex items-center gap-3 p-4 transition-all duration-300 hover:-translate-y-1 hover:border-brand hover:shadow-lg"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-light text-2xl">
                {emoji[c.slug] || '🛒'}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-gray-900 group-hover:text-brand">{c.name}</p>
                <p className="text-xs text-gray-400">Shop now</p>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </StaggerContainer>
    </section>
  );
}
