import type { Metadata } from 'next';
import { Hero } from '@/components/marketing/hero';
import { Features } from '@/components/marketing/features';
import { Pricing } from '@/components/marketing/pricing';
import { PricingFaq } from '@/components/marketing/pricing-faq';
import { Footer } from '@/components/marketing/footer';
import { LandingNav } from '@/components/marketing/landing-nav';

export const metadata: Metadata = {
  title: 'Link2Me — Your Link-in-Bio, Elevated',
  description:
    'Create a stunning link-in-bio page with beautiful themes, 60fps animations, and sub-200ms page loads. The next-generation platform for creators and brands.',
  openGraph: {
    title: 'Link2Me — Your Link-in-Bio, Elevated',
    description:
      'Create a stunning link-in-bio page with beautiful themes, 60fps animations, and sub-200ms page loads.',
    type: 'website',
  },
};

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <LandingNav />
      <Hero />
      <Features />
      <Pricing />
      <PricingFaq />
      <Footer />
    </main>
  );
}
