'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { variants, springs } from '@/lib/motion';

function PhoneMockup() {
  return (
    <motion.div
      className="relative mx-auto w-[280px] sm:w-[320px]"
      initial={{ opacity: 0, y: 40, rotateY: -8 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ ...springs.smooth, delay: 0.4 }}
    >
      {/* Phone frame */}
      <div className="relative overflow-hidden rounded-[2.5rem] border-[8px] border-gray-900 bg-gray-900 shadow-2xl shadow-gray-900/30">
        {/* Notch */}
        <div className="absolute left-1/2 top-0 z-10 h-6 w-28 -translate-x-1/2 rounded-b-2xl bg-gray-900" />

        {/* Screen */}
        <div className="relative bg-gradient-to-br from-violet-50 via-white to-indigo-50 px-5 pb-8 pt-10">
          {/* Avatar */}
          <div className="flex flex-col items-center">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-400 to-indigo-500 shadow-lg" />
            <h3 className="mt-3 text-sm font-bold text-gray-900">
              @creativemia
            </h3>
            <p className="mt-1 text-[11px] text-gray-500">
              Creator & Designer
            </p>
          </div>

          {/* Links */}
          <div className="mt-5 space-y-2.5">
            {[
              {
                label: 'My Portfolio',
                gradient: 'from-violet-500 to-indigo-500',
              },
              {
                label: 'Latest YouTube Video',
                gradient: 'from-rose-500 to-pink-500',
              },
              {
                label: 'Shop My Presets',
                gradient: 'from-amber-500 to-orange-500',
              },
              {
                label: 'Book a Session',
                gradient: 'from-emerald-500 to-teal-500',
              },
            ].map((link, i) => (
              <motion.div
                key={link.label}
                className={`rounded-xl bg-gradient-to-r ${link.gradient} px-4 py-3 text-center text-xs font-medium text-white shadow-sm`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ ...springs.snappy, delay: 0.6 + i * 0.1 }}
              >
                {link.label}
              </motion.div>
            ))}
          </div>

          {/* Social icons placeholder */}
          <div className="mt-4 flex justify-center gap-3">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-7 w-7 rounded-full bg-gray-200/80"
              />
            ))}
          </div>
        </div>
      </div>

      {/* Decorative floating elements */}
      <motion.div
        className="absolute -right-6 -top-4 h-12 w-12 rounded-xl bg-gradient-to-br from-violet-400 to-indigo-500 shadow-lg"
        animate={{
          y: [0, -8, 0],
          rotate: [0, 5, 0],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
      />
      <motion.div
        className="absolute -bottom-2 -left-4 h-8 w-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 shadow-lg"
        animate={{
          y: [0, 6, 0],
          rotate: [0, -8, 0],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 1,
        }}
      />
      <motion.div
        className="absolute -right-2 bottom-24 h-6 w-6 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 shadow-lg"
        animate={{
          y: [0, -6, 0],
          x: [0, 4, 0],
        }}
        transition={{
          duration: 3.5,
          repeat: Infinity,
          ease: 'easeInOut',
          delay: 0.5,
        }}
      />
    </motion.div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-50 via-white to-indigo-50" />
        <motion.div
          className="absolute -left-[20%] -top-[40%] h-[600px] w-[600px] rounded-full bg-gradient-to-br from-violet-200/40 to-indigo-200/40 blur-3xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <motion.div
          className="absolute -bottom-[20%] -right-[10%] h-[500px] w-[500px] rounded-full bg-gradient-to-br from-rose-200/30 to-amber-200/30 blur-3xl"
          animate={{
            x: [0, -20, 0],
            y: [0, 30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 2,
          }}
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-20 pt-24 sm:px-6 sm:pb-28 sm:pt-32 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Left: Copy */}
          <motion.div
            className="text-center lg:text-left"
            initial="initial"
            animate="animate"
            variants={{
              animate: { transition: { staggerChildren: 0.1 } },
            }}
          >
            {/* Badge */}
            <motion.div
              variants={variants.fadeUp}
              transition={springs.smooth}
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-medium text-violet-700">
                <Sparkles className="h-3 w-3" />
                The next-gen link-in-bio platform
              </span>
            </motion.div>

            {/* Headline */}
            <motion.h1
              className="mt-6 font-display text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl"
              variants={variants.fadeUp}
              transition={springs.smooth}
            >
              Your Link-in-Bio,{' '}
              <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                Elevated.
              </span>
            </motion.h1>

            {/* Subheadline */}
            <motion.p
              className="mt-6 text-lg leading-relaxed text-gray-600 sm:text-xl"
              variants={variants.fadeUp}
              transition={springs.smooth}
            >
              Create a stunning bio page that converts. Beautiful themes,
              lightning-fast performance, and analytics that actually help you
              grow.
            </motion.p>

            {/* CTAs */}
            <motion.div
              className="mt-8 flex flex-col items-center gap-4 sm:flex-row lg:justify-start"
              variants={variants.fadeUp}
              transition={springs.smooth}
            >
              <Link href="/signup">
                <Button variant="primary" size="lg" className="gap-2">
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" size="lg">
                  See Features
                </Button>
              </a>
            </motion.div>

            {/* Social proof */}
            <motion.div
              className="mt-10 flex items-center justify-center gap-6 lg:justify-start"
              variants={variants.fadeUp}
              transition={springs.smooth}
            >
              <div className="flex -space-x-2">
                {[
                  'from-violet-400 to-indigo-500',
                  'from-rose-400 to-pink-500',
                  'from-amber-400 to-orange-500',
                  'from-emerald-400 to-teal-500',
                ].map((gradient, i) => (
                  <div
                    key={i}
                    className={`h-8 w-8 rounded-full border-2 border-white bg-gradient-to-br ${gradient}`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-500">
                Trusted by{' '}
                <span className="font-semibold text-gray-900">10,000+</span>{' '}
                creators
              </p>
            </motion.div>
          </motion.div>

          {/* Right: Phone Mockup */}
          <div className="flex justify-center lg:justify-end">
            <PhoneMockup />
          </div>
        </div>
      </div>
    </section>
  );
}
