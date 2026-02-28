const RESERVED_SLUGS = new Set([
  'admin', 'api', 'app', 'auth', 'blog', 'dashboard',
  'docs', 'help', 'login', 'pricing', 'settings', 'signup',
  'support', 'terms', 'privacy', 'about', 'contact',
  'status', 'link2me', 'www', 'mail', 'ftp',
]);

const SLUG_REGEX = /^[a-z0-9]([a-z0-9-]{0,28}[a-z0-9])?$/;

export function isValidSlugFormat(slug: string): boolean {
  return slug.length >= 3 && slug.length <= 30 && SLUG_REGEX.test(slug);
}

export function isReservedSlug(slug: string): boolean {
  return RESERVED_SLUGS.has(slug.toLowerCase());
}

export function normalizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
