export const SUPPORTED_LOCALES = ['en', 'th', 'es', 'ja', 'zh'] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_NAMES: Record<Locale, string> = {
  en: 'English',
  th: '\u0E44\u0E17\u0E22',
  es: 'Espa\u00F1ol',
  ja: '\u65E5\u672C\u8A9E',
  zh: '\u4E2D\u6587',
};

export const LOCALE_FLAGS: Record<Locale, string> = {
  en: '\uD83C\uDDEC\uD83C\uDDE7',
  th: '\uD83C\uDDF9\uD83C\uDDED',
  es: '\uD83C\uDDEA\uD83C\uDDF8',
  ja: '\uD83C\uDDEF\uD83C\uDDF5',
  zh: '\uD83C\uDDE8\uD83C\uDDF3',
};
