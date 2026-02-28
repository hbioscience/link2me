import type { Locale } from './config';
import type { Dictionary } from './dictionaries/en';

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import('./dictionaries/en').then((m) => m.default),
  th: () => import('./dictionaries/th').then((m) => m.default),
  es: () => import('./dictionaries/es').then((m) => m.default),
  ja: () => import('./dictionaries/ja').then((m) => m.default),
  zh: () => import('./dictionaries/zh').then((m) => m.default),
};

const cache = new Map<Locale, Dictionary>();

export async function getDictionary(locale: Locale): Promise<Dictionary> {
  const cached = cache.get(locale);
  if (cached) return cached;

  const dict = await dictionaries[locale]();
  cache.set(locale, dict);
  return dict;
}

export { type Dictionary } from './dictionaries/en';
export { type Locale, SUPPORTED_LOCALES, DEFAULT_LOCALE, LOCALE_NAMES, LOCALE_FLAGS } from './config';
