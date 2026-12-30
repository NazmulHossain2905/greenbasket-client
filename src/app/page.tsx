'use client';

// Home page: Hero (3 sliders), Featured Products (dynamic), Special Offers,
// Why Choose GreenBasket, How It Works and Shop by Category (2 additional sections).

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { catalogAPI } from '@/services/api';
import HeroSection from '@/components/home/HeroSection';
import { WhyChooseSection, HowItWorksSection, CategorySection } from '@/components/home/InfoSections';
import ProductCard from '@/components/shared/ProductCard';
import { FadeInWhenVisible, StaggerContainer, StaggerItem } from '@/components/shared/MotionHelpers';
import { ProductGridSkeleton, NoProductsState } from '@/components/shared/UIComponents';
import { ArrowRight, BadgePercent, Sparkles } from 'lucide-react';

export default function HomePage() {
  const [featured, setFeatured] = useState(null);
  const [offers, setOffers] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState(null);

  const loadHome = async () => {
    try {
      const [f, o, c] = await Promise.all([
        catalogAPI.featured(),
        catalogAPI.offers(),
        catalogAPI.categories(),
      ]);
      setFeatured(f.data);
      setOffers(o.data);
      setCategories(c.data);
      setError(null); // success clears any previous failure
    } catch (err) {
      setError(err?.message || 'Could not load products from GreenBasket right now.');
    }
  };

  useEffect(() => {
    (async () => {
      await loadHome();
    })();
  }, []);

  return (
    <div>
      <HeroSection />

      {/* ---------- Featured Products (dynamic) ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <FadeInWhenVisible className="flex items-end justify-between gap-4">
          <div>
            <span className="section-kicker">Handpicked For You</span>
            <h2 className="section-title">Featured Products</h2>
            <p className="mt-2 text-sm text-gray-500">Fresh favourites from our trusted stores, updated daily.</p>
          </div>
          <Link href="/shop" className="btn-outline hidden shrink-0 sm:inline-flex">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </FadeInWhenVisible>

        <div className="mt-8">
          {featured === null && !error && <ProductGridSkeleton count={8} />}
          {error && <NoProductsState retry={loadHome} errorMessage={error} />}
          {featured !== null &&
            (featured.length === 0 ? (
              <NoProductsState />
            ) : (
              <StaggerContainer className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {featured.map((p) => (
                  <StaggerItem key={p._id} className="h-full">
                    <ProductCard product={p} />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ))}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link href="/shop" className="btn-outline">View All Products</Link>
        </div>
      </section>

      {/* ---------- Special Offers ---------- */}
      <section className="bg-brand-light py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <FadeInWhenVisible className="flex items-end justify-between gap-4">
            <div>
              <span className="section-kicker !bg-white">Save More</span>
              <h2 className="section-title">Special Offers</h2>
              <p className="mt-2 text-sm text-gray-500">Active discounts on groceries you love — grab them before they end.</p>
            </div>
            <Link href="/shop" className="btn-primary hidden shrink-0 sm:inline-flex">
              Shop Now <ArrowRight className="h-4 w-4" />
            </Link>
          </FadeInWhenVisible>

          <div className="mt-8">
            {offers === null && !error && <ProductGridSkeleton count={4} />}
            {offers !== null &&
              (offers.length === 0 ? (
                <div className="card flex flex-col items-center gap-2 bg-white/70 px-6 py-10 text-center">
                  <BadgePercent className="h-8 w-8 text-brand" />
                  <p className="text-sm text-gray-500">No active offers right now. Check back soon!</p>
                </div>
              ) : (
                <StaggerContainer className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {offers.slice(0, 4).map((p) => (
                    <StaggerItem key={p._id} className="h-full">
                      <ProductCard product={p} />
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              ))}
          </div>
        </div>
      </section>

      {/* ---------- Why Choose GreenBasket ---------- */}
      <WhyChooseSection />

      {/* ---------- Additional section 1: How It Works ---------- */}
      <HowItWorksSection />

      {/* ---------- Additional section 2: Shop by Category ---------- */}
      <CategorySection categories={categories} />

      {/* ---------- AI assistant call-to-action banner ---------- */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <FadeInWhenVisible>
          <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-12 text-center text-white sm:px-12">
            <Sparkles className="absolute -left-6 -top-6 h-24 w-24 text-white/10" />
            <Sparkles className="absolute -bottom-8 -right-8 h-32 w-32 text-white/10" />
            <h2 className="text-2xl font-extrabold sm:text-3xl">Meet Greeny, Your AI Grocery Assistant</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-green-100">
              Need a weekly grocery list? Wondering what to cook for dinner? Ask Greeny — it
              recommends products from our live catalogue, suggests meals and explains units and
              quantities.
            </p>
            <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-green-200">
              Tap the sparkle button in the bottom-right corner to start chatting
            </p>
          </div>
        </FadeInWhenVisible>
      </section>
    </div>
  );
}
