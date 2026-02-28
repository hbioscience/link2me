'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Smartphone, X } from 'lucide-react';
import { PhonePreview } from '@/components/dashboard/phone-preview';
import { springs } from '@/lib/motion';

interface PreviewToggleProps {
  title?: string;
  bio?: string;
  avatarUrl?: string | null;
}

/**
 * Floating action button (visible on mobile/tablet only, xl:hidden)
 * that opens the PhonePreview in a full-screen drawer/modal.
 */
export function PreviewToggle({ title, bio, avatarUrl }: PreviewToggleProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpen = useCallback(() => setIsOpen(true), []);
  const handleClose = useCallback(() => setIsOpen(false), []);

  return (
    <>
      {/* Floating preview button — only shows below xl breakpoint */}
      <motion.button
        onClick={handleOpen}
        className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg xl:hidden"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={springs.bouncy}
        aria-label="Preview profile"
      >
        <Smartphone className="h-6 w-6" />
      </motion.button>

      {/* Full-screen preview drawer */}
      <AnimatePresence>
        {isOpen ? (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm xl:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
            />

            {/* Drawer content */}
            <motion.div
              className="fixed inset-x-0 bottom-0 z-50 flex flex-col items-center overflow-hidden rounded-t-3xl bg-gray-950 pb-8 pt-4 xl:hidden"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={springs.smooth}
              style={{ maxHeight: '90vh' }}
            >
              {/* Drag indicator */}
              <div className="mb-3 h-1 w-10 rounded-full bg-white/20" />

              {/* Header */}
              <div className="mb-4 flex w-full items-center justify-between px-6">
                <h3 className="text-base font-semibold text-white">
                  Live Preview
                </h3>
                <button
                  onClick={handleClose}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/70 transition-colors hover:bg-white/20 hover:text-white"
                  aria-label="Close preview"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Phone preview */}
              <div className="flex-1 overflow-y-auto px-4">
                <PhonePreview
                  title={title}
                  bio={bio}
                  avatarUrl={avatarUrl}
                  fullSize
                />
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </>
  );
}
