'use client';

import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  Palette,
  GripVertical,
  BarChart3,
  Zap,
  Globe,
  Sparkles,
} from 'lucide-react';
import { variants, springs } from '@/lib/motion';
import { cn } from '@/lib/utils/cn';

interface Feature {
  icon: typeof Palette;
  title: string;
  description: string;
  badge?: string;
  gradient: string;
}

const featureList: Feature[] = [
  {
    icon: Palette,
    title: 'Beautiful Themes',
    description:
      'Choose from 200+ professionally designed themes. Every profile looks unique and stunning with deep customization options.',
    gradient: 'from-violet-500 to-indigo-500',
  },
  {
    icon: GripVertical,
    title: 'Drag & Drop Links',
    description:
      'Organize your links with intuitive drag-and-drop. Smart link types, thumbnails, scheduling, and conditional visibility.',
    gradient: 'from-rose-500 to-pink-500',
  },
  {
    icon: BarChart3,
    title: 'Real-time Analytics',
    description:
      'Understand your audience with detailed analytics. Track clicks, visitors, referral sources, and devices in real time.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description:
      'Sub-200ms page loads globally. Your profile is statically generated and served from the edge for instant performance.',
    gradient: 'from-emerald-500 to-teal-500',
  },
  {
    icon: Globe,
    title: 'Custom Domains',
    description:
      'Use your own domain for a fully branded experience. Automatic SSL, seamless setup, no technical knowledge required.',
    badge: 'Pro',
    gradient: 'from-sky-500 to-blue-500',
  },
  {
    icon: Sparkles,
    title: '60fps Animations',
    description:
      'GPU-accelerated micro-interactions and entrance animations. Your profile feels alive and premium on every device.',
    gradient: 'from-fuchsia-500 to-purple-500',
  },
];

function FeatureCard({ feature, index }: { feature: Feature; index: number }) {
  return (
    <motion.div
      className="group relative rounded-2xl border border-gray-100 bg-white p-6 transition-shadow duration-300 hover:shadow-lg hover:shadow-gray-100/80"
      variants={variants.staggerChild}
      transition={{ ...springs.smooth, delay: index * 0.05 }}
    >
      {/* Icon */}
      <div
        className={cn(
          'inline-flex rounded-xl bg-gradient-to-br p-3 text-white',
          feature.gradient
        )}
      >
        <feature.icon className="h-5 w-5" />
      </div>

      {/* Badge */}
      {feature.badge && (
        <span className="absolute right-4 top-4 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
          {feature.badge}
        </span>
      )}

      {/* Content */}
      <h3 className="mt-4 text-base font-semibold text-gray-900">
        {feature.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-500">
        {feature.description}
      </p>
    </motion.div>
  );
}

export function Features() {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="features" className="bg-gray-50/50 py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          className="text-center"
          initial="initial"
          whileInView="animate"
          viewport={{ once: true, margin: '-100px' }}
          variants={variants.fadeUp}
          transition={springs.smooth}
        >
          <span className="text-sm font-semibold uppercase tracking-wider text-indigo-600">
            Features
          </span>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Everything you need
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-500">
            Powerful tools wrapped in a beautiful interface. Build the perfect
            bio page in minutes, not hours.
          </p>
        </motion.div>

        {/* Feature grid */}
        <motion.div
          ref={ref}
          className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          initial="initial"
          animate={isInView ? 'animate' : 'initial'}
          variants={{
            animate: { transition: { staggerChildren: 0.08 } },
          }}
        >
          {featureList.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
