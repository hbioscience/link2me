'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X } from 'lucide-react';
import { usePwa } from '@/hooks/use-pwa';
import { springs } from '@/lib/motion';

const DISMISS_KEY = 'link2me-install-dismissed';
const DISMISS_DURATION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function isDismissed(): boolean {
  if (typeof window === 'undefined') return true;
  const raw = localStorage.getItem(DISMISS_KEY);
  if (!raw) return false;
  const dismissed = Number(raw);
  if (Date.now() - dismissed > DISMISS_DURATION_MS) {
    localStorage.removeItem(DISMISS_KEY);
    return false;
  }
  return true;
}

export function InstallPrompt() {
  const { canInstall, isInstalled, promptInstall } = usePwa();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (canInstall && !isInstalled && !isDismissed()) {
      setVisible(true);
    }
  }, [canInstall, isInstalled]);

  const handleDismiss = useCallback(() => {
    setVisible(false);
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  }, []);

  const handleInstall = useCallback(async () => {
    await promptInstall();
    setVisible(false);
  }, [promptInstall]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed bottom-20 left-4 right-4 z-50 flex items-center gap-3 rounded-xl border border-indigo-200 bg-white p-4 shadow-lg md:hidden"
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 60 }}
          transition={springs.snappy}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50">
            <Download className="h-5 w-5 text-indigo-600" />
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900">
              Install Link2Me
            </p>
            <p className="text-xs text-gray-500 truncate">
              Add to home screen for a better experience
            </p>
          </div>

          <button
            onClick={handleInstall}
            className="shrink-0 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Install
          </button>

          <button
            onClick={handleDismiss}
            className="shrink-0 rounded-md p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600"
            aria-label="Dismiss install prompt"
          >
            <X className="h-4 w-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
