'use client';

// Hero section: 3 grocery-themed sliders with heading, description, Shop Now
// button and smooth Framer Motion transitions.

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, ShoppingBasket, Timer, Truck } from 'lucide-react';

const SLIDES = [
  {
    kicker: 'Farm Fresh Every Day',
    title: 'Fresh Groceries, Delivered to Your Door',
    description:
      'Shop thousands of grocery items from trusted local stores. Handpicked fruits, vegetables, dairy, meat and pantry staples — delivered fresh, fast and safe.',
    image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=70',
    stat: { icon: ShoppingBasket, label: '10+ grocery categories' },
  },
  {
    kicker: 'Special Weekly Offers',
    title: 'Big Savings on Your Daily Essentials',
    description:
      'Enjoy exclusive discounts on rice, oil, dairy, snacks and more. Free home delivery on orders over ৳1000. Freshness and savings in every basket.',
    image: 'https://images.unsplash.com/photo-1543168256-418811576931?auto=format&fit=crop&w=1200&q=70',
    stat: { icon: Timer, label: 'Same-day delivery slots' },
  },
  {
    kicker: 'Trusted Local Stores',
    title: 'Support Local Stores, Shop the Smart Way',
    description:
      'GreenBasket connects you with verified grocery stores in your city. Track every order from the store to your doorstep with live status updates.',
    image: 'https://images.unsplash.com/photo-1447175008436-054170c2e979?auto=format&fit=crop&w=1200&q=70',
    stat: { icon: Truck, label: 'Fast home delivery' },
  },
];

export default function HeroSection() {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  // Auto-advance every 6s, pause-safe via interval reset on manual change.
  // Respect prefers-reduced-motion: no auto-advance, slides switch on click only.
  useEffect(() => {
    if (reduceMotion) return; // reduced motion: keep the first slide static
    const t = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 6000);
    return () => clearInterval(t);
  }, [index, reduceMotion]);

  const slide = SLIDES[index];

  return (
    <section className="relative overflow-hidden bg-brand-light">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        {/* Text side */}
        <div className="relative min-h-[20rem] sm:min-h-[18rem]">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 32 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className="flex flex-col items-start gap-4"
            >
              <span className="section-kicker">{slide.kicker}</span>
              <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
                {slide.title}
              </h1>
              <p className="max-w-xl text-base leading-7 text-gray-600">{slide.description}</p>
              <div className="mt-2 flex flex-wrap gap-3">
                <Link href="/shop" className="btn-primary !px-7 !py-3 !text-base">
                  Shop Now <ArrowRight className="h-5 w-5" />
                </Link>
                <Link href="/shop?category=vegetables" className="btn-outline !px-7 !py-3 !text-base">
                  Today&apos;s Vegetables
                </Link>
              </div>
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-green-100 bg-white px-4 py-3 shadow-sm">
                <slide.stat.icon className="h-5 w-5 text-brand" />
                <span className="text-sm font-semibold text-gray-700">{slide.stat.label}</span>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* slider dots */}
          <div className="mt-8 flex gap-2">
            {SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setIndex(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-2.5 rounded-full transition-all ${i === index ? 'w-8 bg-brand' : 'w-2.5 bg-brand/30 hover:bg-brand/50'}`}
              />
            ))}
          </div>
        </div>

        {/* Image side */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.04 }}
              transition={{ duration: 0.55, ease: 'easeOut' }}
              className="overflow-hidden rounded-3xl shadow-xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={slide.image} alt={slide.title} className="h-64 w-full object-cover sm:h-80 lg:h-[26rem]" />
            </motion.div>
          </AnimatePresence>

          {/* floating badge */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
            className="absolute -bottom-4 left-4 flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-lg"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand">
              <Truck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-gray-900">Free Delivery</p>
              <p className="text-xs text-gray-500">on orders over ৳1000</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
