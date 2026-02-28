'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Loader2, Check, ChevronDown, ChevronUp } from 'lucide-react';
import { createTip } from '@/actions/tip.actions';
import { springs, variants } from '@/lib/motion';

interface TipJarProps {
  profileId: string;
  profileTitle: string;
}

const PRESET_AMOUNTS = [
  { label: '$3', value: 300 },
  { label: '$5', value: 500 },
  { label: '$10', value: 1000 },
  { label: '$25', value: 2500 },
] as const;

type Status = 'idle' | 'loading' | 'success' | 'error';

export function TipJar({ profileId, profileTitle }: TipJarProps) {
  const [selectedAmount, setSelectedAmount] = useState(500);
  const [customAmount, setCustomAmount] = useState('');
  const [isCustom, setIsCustom] = useState(false);
  const [donorName, setDonorName] = useState('');
  const [donorMessage, setDonorMessage] = useState('');
  const [showDetails, setShowDetails] = useState(false);
  const [status, setStatus] = useState<Status>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const effectiveAmount = isCustom
    ? Math.round(parseFloat(customAmount || '0') * 100)
    : selectedAmount;

  const isValidAmount = effectiveAmount >= 100 && effectiveAmount <= 50000;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!isValidAmount) {
        setStatus('error');
        setErrorMessage('Please enter an amount between $1.00 and $500.00');
        return;
      }

      setStatus('loading');
      setErrorMessage('');

      try {
        const result = await createTip(
          profileId,
          effectiveAmount,
          donorName.trim() || undefined,
          donorMessage.trim() || undefined
        );

        if (result.success && result.data) {
          // Redirect to Stripe Checkout
          window.location.href = result.data.url;
        } else {
          setStatus('error');
          setErrorMessage(result.error ?? 'Something went wrong');
        }
      } catch {
        setStatus('error');
        setErrorMessage('Something went wrong. Please try again.');
      }
    },
    [profileId, effectiveAmount, donorName, donorMessage, isValidAmount]
  );

  // Show success state if redirected back with ?tip=success
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tip') === 'success' && status !== 'success') {
      setStatus('success');
    }
  }

  return (
    <motion.div
      className="theme-tip-jar mt-6 w-full px-4"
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
              Thank you for your support!
            </p>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Header */}
            <p
              className="mb-3 text-center text-sm font-medium"
              style={{ color: 'var(--theme-text, #1f2937)' }}
            >
              <Heart
                className="mr-1.5 inline-block h-4 w-4"
                style={{ color: 'var(--theme-accent, #4f46e5)' }}
              />
              Buy {profileTitle} a coffee
            </p>

            {/* Preset Amounts */}
            <div className="flex gap-2">
              {PRESET_AMOUNTS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(preset.value);
                    setIsCustom(false);
                    if (status === 'error') {
                      setStatus('idle');
                      setErrorMessage('');
                    }
                  }}
                  className="flex-1 rounded-lg border py-2 text-sm font-medium transition-all"
                  style={{
                    borderColor:
                      !isCustom && selectedAmount === preset.value
                        ? 'var(--theme-accent, #4f46e5)'
                        : 'var(--theme-border, #e5e7eb)',
                    backgroundColor:
                      !isCustom && selectedAmount === preset.value
                        ? 'var(--theme-accent, #4f46e5)'
                        : 'transparent',
                    color:
                      !isCustom && selectedAmount === preset.value
                        ? '#ffffff'
                        : 'var(--theme-text, #1f2937)',
                  }}
                >
                  {preset.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => {
                  setIsCustom(true);
                  if (status === 'error') {
                    setStatus('idle');
                    setErrorMessage('');
                  }
                }}
                className="flex-1 rounded-lg border py-2 text-sm font-medium transition-all"
                style={{
                  borderColor: isCustom
                    ? 'var(--theme-accent, #4f46e5)'
                    : 'var(--theme-border, #e5e7eb)',
                  backgroundColor: isCustom
                    ? 'var(--theme-accent, #4f46e5)'
                    : 'transparent',
                  color: isCustom
                    ? '#ffffff'
                    : 'var(--theme-text, #1f2937)',
                }}
              >
                Other
              </button>
            </div>

            {/* Custom Amount Input */}
            <AnimatePresence>
              {isCustom ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={springs.snappy}
                >
                  <div className="relative">
                    <span
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium"
                      style={{ color: 'var(--theme-text-secondary, #6b7280)' }}
                    >
                      $
                    </span>
                    <input
                      type="number"
                      min="1"
                      max="500"
                      step="0.01"
                      value={customAmount}
                      onChange={(e) => {
                        setCustomAmount(e.target.value);
                        if (status === 'error') {
                          setStatus('idle');
                          setErrorMessage('');
                        }
                      }}
                      placeholder="5.00"
                      className="w-full rounded-lg border py-2 pl-7 pr-3 text-sm outline-none transition-colors focus:ring-2 focus:ring-offset-0"
                      style={{
                        borderColor: 'var(--theme-border, #e5e7eb)',
                        backgroundColor: 'var(--theme-input-bg, #ffffff)',
                        color: 'var(--theme-text, #1f2937)',
                      }}
                    />
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Optional Details Toggle */}
            <button
              type="button"
              onClick={() => setShowDetails(!showDetails)}
              className="flex w-full items-center justify-center gap-1 text-xs"
              style={{ color: 'var(--theme-text-secondary, #6b7280)' }}
            >
              Add your name & message
              {showDetails ? (
                <ChevronUp className="h-3 w-3" />
              ) : (
                <ChevronDown className="h-3 w-3" />
              )}
            </button>

            {/* Optional Fields */}
            <AnimatePresence>
              {showDetails ? (
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={springs.snappy}
                >
                  <input
                    type="text"
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Your name (optional)"
                    maxLength={100}
                    className="w-full rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-offset-0"
                    style={{
                      borderColor: 'var(--theme-border, #e5e7eb)',
                      backgroundColor: 'var(--theme-input-bg, #ffffff)',
                      color: 'var(--theme-text, #1f2937)',
                    }}
                  />
                  <textarea
                    value={donorMessage}
                    onChange={(e) => setDonorMessage(e.target.value)}
                    placeholder="Leave a message (optional)"
                    maxLength={500}
                    rows={2}
                    className="w-full resize-none rounded-lg border px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-offset-0"
                    style={{
                      borderColor: 'var(--theme-border, #e5e7eb)',
                      backgroundColor: 'var(--theme-input-bg, #ffffff)',
                      color: 'var(--theme-text, #1f2937)',
                    }}
                  />
                </motion.div>
              ) : null}
            </AnimatePresence>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={status === 'loading' || !isValidAmount}
              className="w-full rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-opacity disabled:opacity-50"
              style={{
                backgroundColor: 'var(--theme-accent, #4f46e5)',
              }}
            >
              {status === 'loading' ? (
                <Loader2 className="mx-auto h-4 w-4 animate-spin" />
              ) : (
                `Send $${(effectiveAmount / 100).toFixed(2)} tip`
              )}
            </button>

            {/* Error Message */}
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
