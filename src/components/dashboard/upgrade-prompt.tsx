'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { variants, transitions } from '@/lib/motion';

export function UpgradePrompt() {
  const [isDismissed, setIsDismissed] = useState(false);

  if (isDismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="relative overflow-hidden rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 p-4 text-white shadow-md"
        initial={variants.fadeUp.initial}
        animate={variants.fadeUp.animate}
        exit={variants.fadeUp.exit}
        transition={transitions.page}
      >
        {/* Dismiss button */}
        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          className="absolute right-2 top-2 rounded-md p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Dismiss"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="space-y-2">
            <p className="text-sm font-semibold">
              You&apos;ve reached your link limit
            </p>
            <p className="text-xs text-white/80">
              Upgrade to Pro for unlimited links, premium themes, custom domains,
              and advanced analytics.
            </p>
            <Link
              href="/settings"
              className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1.5 text-xs font-semibold text-indigo-600 transition-colors hover:bg-white/90"
            >
              <Sparkles className="h-3 w-3" />
              Upgrade to Pro
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
