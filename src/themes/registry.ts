import type { Theme } from '@/types/theme';
import { defaultThemes } from '@/themes/default-themes';

/**
 * Converts the default theme definitions into full Theme objects
 * with generated IDs and metadata.
 */
function buildThemeRegistry(): Theme[] {
  return defaultThemes.map((theme, index) => ({
    id: `default-${theme.slug}`,
    name: theme.name,
    slug: theme.slug,
    category: theme.category,
    config: theme.config,
    preview_url: null,
    is_premium: false,
    is_active: true,
    sort_order: index,
    created_at: new Date().toISOString(),
  }));
}

const themeRegistry: Theme[] = buildThemeRegistry();

/**
 * Find a theme by its ID or slug.
 * Searches both the generated ID (e.g., "default-midnight") and the slug (e.g., "midnight").
 */
export function getThemeById(id: string): Theme | null {
  return (
    themeRegistry.find((theme) => theme.id === id || theme.slug === id) ?? null
  );
}

/**
 * Return all default themes sorted by sort_order.
 */
export function getAllThemes(): Theme[] {
  return [...themeRegistry].sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Filter themes by category.
 */
export function getThemesByCategory(
  category: Theme['category']
): Theme[] {
  return themeRegistry
    .filter((theme) => theme.category === category)
    .sort((a, b) => a.sort_order - b.sort_order);
}

/**
 * Get all unique categories from the registry.
 */
export function getThemeCategories(): Theme['category'][] {
  const categories = new Set(themeRegistry.map((theme) => theme.category));
  return [...categories];
}
