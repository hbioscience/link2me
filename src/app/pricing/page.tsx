import type { Metadata } from 'next';
import Link from 'next/link';
import { Pricing } from '@/components/marketing/pricing';
import { PricingFaq } from '@/components/marketing/pricing-faq';
import { Footer } from '@/components/marketing/footer';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Simple, transparent pricing. Start free, upgrade when you need more. No hidden fees, cancel anytime.',
};

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="font-display text-xl font-bold text-gray-900"
          >
            Link2Me
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-gray-600 transition-colors hover:text-gray-900"
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="inline-flex h-9 items-center rounded-lg bg-gray-900 px-4 text-sm font-medium text-white transition-colors hover:bg-gray-700"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero section */}
      <div className="pb-4 pt-16 text-center">
        <h1 className="font-display text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Pick the plan that fits your goals
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500">
          Whether you are a creator just getting started or a business scaling
          your brand, we have got you covered.
        </p>
      </div>

      <Pricing showTitle={false} />

      <PricingFaq />

      <Footer />
    </main>
  );
}
