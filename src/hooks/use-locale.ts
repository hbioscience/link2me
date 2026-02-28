'use client';

import { useEffect, useState, useCallback } from 'react';
import { useLocaleStore } from '@/stores/locale-store';
import { getDictionary } from '@/lib/i18n';
import type { Dictionary, Locale } from '@/lib/i18n';
import { DEFAULT_LOCALE, SUPPORTED_LOCALES } from '@/lib/i18n/config';
import en from '@/lib/i18n/dictionaries/en';

function getNestedValue(obj: unknown, path: string): string {
  const keys = path.split('.');
  let current: unknown = obj;
  for (const key of keys) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return path;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return typeof current === 'string' ? current : path;
}

function detectBrowserLocale(): Locale {
  if (typeof navigator === 'undefined') return DEFAULT_LOCALE;
  const lang = navigator.language.slice(0, 2);
  if (SUPPORTED_LOCALES.includes(lang as Locale)) {
    return lang as Locale;
  }
  return DEFAULT_LOCALE;
}

export function useLocale() {
  const { locale, setLocale } = useLocaleStore();
  const [dictionary, setDictionary] = useState<Dictionary>(en);
  const [initialized, setInitialized] = useState(false);

  // On mount, detect browser locale if no persisted preference
  useEffect(() => {
    if (!initialized) {
      const stored = useLocaleStore.getState().locale;
      // If still default locale and localStorage had nothing, try browser detection
      if (stored === DEFAULT_LOCALE) {
        try {
          const raw = localStorage.getItem('link2me-locale');
          if (!raw) {
            const detected = detectBrowserLocale();
            if (detected !== DEFAULT_LOCALE) {
              setLocale(detected);
            }
          }
        } catch {
          // localStorage not available
        }
      }
      setInitialized(true);
    }
  }, [initialized, setLocale]);

  // Load dictionary when locale changes
  useEffect(() => {
    let cancelled = false;
    getDictionary(locale).then((dict) => {
      if (!cancelled) setDictionary(dict);
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>): string => {
      let value = getNestedValue(dictionary, key);
      if (params) {
        for (const [k, v] of Object.entries(params)) {
          value = value.replace(`{${k}}`, String(v));
        }
      }
      return value;
    },
    [dictionary]
  );

  return { locale, setLocale, t };
}
