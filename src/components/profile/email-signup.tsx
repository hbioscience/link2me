'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Check, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { subscribeEmail } from '@/actions/email.actions';
import { springs, variants } from '@/lib/motion';

interface EmailSignupProps {
  profileId: string;
  ctaText?: string;
}

const emailSchema = z.string().email();

export function EmailSignup({
  profileId,
  ctaText = 'Subscribe to updates',
}: EmailSignupProps) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const parsed = emailSchema.safeParse(email.trim());
      if (!parsed.success) {
        setStatus('error');
        setErrorMessage('Please enter a valid email address');
        return;
      }

      setStatus('loading');
      setErrorMessage('');

      try {
        const result = await subscribeEmail(profileId, parsed.data);
        if (result.success) {
          setStatus('success');
          setEmail('');
        } else {
          setStatus('error');
          setErrorMessage(result.error ?? 'Something went wrong');
        }
      } catch {
        setStatus('error');
        setErrorMessage('Something went wrong. Please try again.');
      }
    },
    [email, profileId]
  );

  return (
    <motion.div
      className="theme-email-signup mt-6 w-full px-4"
      initial={variants.fadeUp.initial}
      animate={variants.fadeUp.animate}
      transition={springs.smooth}
    >
      <AnimatePresence mode="wait">
        {status === 'success' ? (
          <motion.div
            key="success"
            className="flex flex-col items-center gap-2 py-4"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={springs.bouncy}
          >
            <motion.div
              className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--theme-accent, #4f46e5)' }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ ...springs.bouncy, delay: 0.1 }}
            >
              <Check className="h-5 w-5 text-white" />
            </motion.div>
            <p
              className="text-sm font-medium"
              style={{ color: 'var(--theme-text, #1f2937)' }}
            >
              Thanks for subscribing!
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p
              className="mb-3 text-center text-sm font-medium"
              style={{ color: 'var(--theme-text, #1f2937)' }}
            >
              <Mail
                className="mr-1.5 inline-block h-4 w-4"
                style={{ color: 'var(--theme-accent, #4f46e5)' }}
              />
              {ctaText}
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status === 'error') {
                    setStatus('idle');
                    setErrorMessage('');
                  }
                }}
                placeholder="your@email.com"
                className="flex-1 rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-offset-0"
                style={{
                  borderColor: status === 'error'
                    ? '#ef4444'
                    : 'var(--theme-border, #e5e7eb)',
                  backgroundColor: 'var(--theme-input-bg, #ffffff)',
                  color: 'var(--theme-text, #1f2937)',
                }}
                disabled={status === 'loading'}
                required
              />
              <button
                type="submit"
                disabled={status === 'loading' || !email.trim()}
                className="shrink-0 rounded-lg px-4 py-2 text-sm font-medium text-white transition-opacity disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--theme-accent, #4f46e5)',
                }}
              >
                {status === 'loading' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Subscribe'
                )}
              </button>
            </div>
            <AnimatePresence>
              {status === 'error' && errorMessage ? (
                <motion.p
                  className="text-center text-xs text-red-500"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                >
                  {errorMessage}
                </motion.p>
              ) : null}
            </AnimatePresence>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
