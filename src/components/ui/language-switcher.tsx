'use client';

import { useState, useRef, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useLocale } from '@/hooks/use-locale';
import { SUPPORTED_LOCALES, LOCALE_NAMES, LOCALE_FLAGS } from '@/lib/i18n/config';
import type { Locale } from '@/lib/i18n/config';

interface LanguageSwitcherProps {
  className?: string;
  compact?: boolean;
}

export function LanguageSwitcher({ className, compact = false }: LanguageSwitcherProps) {
  const { locale, setLocale } = useLocale();
  const [isOpen, setIsOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (selected: Locale) => {
    setLocale(selected);
    setIsOpen(false);
  };

  return (
    <div ref={ref} className={cn('relative inline-block', className)}>
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          'flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white text-sm text-gray-600 transition-colors hover:border-gray-300 hover:bg-gray-50',
          compact ? 'px-2 py-1.5' : 'px-3 py-2'
        )}
        aria-label="Change language"
        aria-expanded={isOpen}
      >
        <Globe className="h-4 w-4" />
        <span>{LOCALE_FLAGS[locale]}</span>
        {!compact && (
          <span className="hidden sm:inline">{LOCALE_NAMES[locale]}</span>
        )}
      </button>

      <AnimatePresence>
        {isOpen ? (
          <motion.div
            className="absolute right-0 z-50 mt-2 min-w-[160px] rounded-lg border border-gray-200 bg-white py-1 shadow-lg"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            role="menu"
          >
            {SUPPORTED_LOCALES.map((loc) => (
              <button
                key={loc}
                onClick={() => handleSelect(loc)}
                className={cn(
                  'flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm transition-colors',
                  loc === locale
                    ? 'bg-indigo-50 text-indigo-600'
                    : 'text-gray-700 hover:bg-gray-50'
                )}
                role="menuitem"
              >
                <span>{LOCALE_FLAGS[loc]}</span>
                <span>{LOCALE_NAMES[loc]}</span>
              </button>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
