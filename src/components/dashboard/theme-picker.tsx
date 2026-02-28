'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { motion } from 'framer-motion';
import { Check, Palette, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/components/ui/toast';
import { useThemeStore } from '@/stores/theme-store';
import { applyTheme } from '@/actions/theme.actions';
import { variants, transitions } from '@/lib/motion';
import { cn } from '@/lib/utils/cn';
import type { Theme, ThemeConfig } from '@/types/theme';

interface ThemePickerProps {
  themes: Theme[];
  currentThemeId: string | null;
  currentThemeConfig: ThemeConfig | null;
}

const categoryLabels: Record<Theme['category'], string> = {
  minimal: 'Minimal',
  bold: 'Bold',
  artistic: 'Artistic',
  corporate: 'Corporate',
  dark: 'Dark',
  colorful: 'Colorful',
};

const categoryColors: Record<Theme['category'], string> = {
  minimal: 'bg-gray-100 text-gray-700',
  bold: 'bg-orange-100 text-orange-700',
  artistic: 'bg-purple-100 text-purple-700',
  corporate: 'bg-blue-100 text-blue-700',
  dark: 'bg-gray-800 text-gray-200',
  colorful: 'bg-pink-100 text-pink-700',
};

/**
 * Renders a set of color preview dots for a theme.
 */
function ThemeColorPreview({ config }: { config: ThemeConfig }) {
  const colors = [
    config.colors.background,
    config.colors.text,
    config.colors.accent,
    config.colors.buttonBg,
  ];

  return (
    <div className="flex items-center gap-1.5">
      {colors.map((color, i) => (
        <div
          key={i}
          className="h-4 w-4 rounded-full border border-black/10"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}

/**
 * Renders a small theme preview card showing the layout visually.
 */
function ThemeMiniPreview({ config }: { config: ThemeConfig }) {
  const bgStyle: React.CSSProperties =
    config.colors.backgroundType === 'gradient' && config.colors.backgroundValue
      ? { background: config.colors.backgroundValue }
      : { backgroundColor: config.colors.background };

  return (
    <div
      className="relative h-32 w-full overflow-hidden rounded-lg"
      style={bgStyle}
    >
      {/* Mini avatar */}
      <div className="flex flex-col items-center gap-1.5 pt-4">
        <div
          className="h-6 w-6 rounded-full"
          style={{
            backgroundColor: config.colors.accent,
            opacity: 0.8,
          }}
        />
        {/* Title line */}
        <div
          className="h-1.5 w-12 rounded-full"
          style={{ backgroundColor: config.colors.text, opacity: 0.7 }}
        />
        {/* Bio line */}
        <div
          className="h-1 w-16 rounded-full"
          style={{ backgroundColor: config.colors.textSecondary, opacity: 0.5 }}
        />
      </div>
      {/* Mini link buttons */}
      <div className="mt-2 flex flex-col items-center gap-1.5 px-4">
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            className="h-3.5 w-full"
            style={{
              backgroundColor: config.colors.buttonBg,
              borderRadius: `${Math.min(config.buttons.borderRadius, 8)}px`,
              border:
                config.buttons.style === 'outlined'
                  ? `1px solid ${config.buttons.borderColor}`
                  : 'none',
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function ThemePicker({
  themes,
  currentThemeId,
  currentThemeConfig,
}: ThemePickerProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [filter, setFilter] = useState<Theme['category'] | 'all'>('all');

  const {
    selectedThemeId,
    activeThemeId,
    isDirty,
    setThemes,
    setActiveTheme,
    setSelectedTheme,
    setPreviewConfig,
    resetPreview,
  } = useThemeStore();

  // Initialize the store with the themes and current selection
  useEffect(() => {
    setThemes(themes);
    if (currentThemeId) {
      setActiveTheme(currentThemeId);
    } else if (currentThemeConfig) {
      setPreviewConfig(currentThemeConfig);
    } else if (themes.length > 0 && themes[0]) {
      setActiveTheme(themes[0].id);
    }
  }, [themes, currentThemeId, currentThemeConfig, setThemes, setActiveTheme, setPreviewConfig]);

  const handleSelectTheme = useCallback(
    (theme: Theme) => {
      setSelectedTheme(theme.id);
    },
    [setSelectedTheme]
  );

  const handleApplyTheme = useCallback(() => {
    if (!selectedThemeId) return;

    startTransition(async () => {
      const result = await applyTheme(selectedThemeId);
      if (result.success) {
        toast('Theme applied successfully!', 'success');
        // Update active theme in store — use function form to avoid stale closure
        const store = useThemeStore.getState();
        store.setActiveTheme(selectedThemeId);
      } else {
        toast(result.error ?? 'Failed to apply theme', 'error');
      }
    });
  }, [selectedThemeId, toast]);

  const handleResetPreview = useCallback(() => {
    resetPreview();
  }, [resetPreview]);

  // Get unique categories from available themes
  const categories = Array.from(new Set(themes.map((t) => t.category)));

  // Filter themes
  const filteredThemes =
    filter === 'all'
      ? themes
      : themes.filter((t) => t.category === filter);

  if (themes.length === 0) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Palette className="h-5 w-5 text-indigo-600" />
          <h2 className="text-lg font-semibold text-gray-900">Choose a Theme</h2>
        </div>

        {isDirty ? (
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transitions.fade}
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={handleResetPreview}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleApplyTheme}
              isLoading={isPending}
            >
              <Sparkles className="mr-1.5 h-4 w-4" />
              Apply Theme
            </Button>
          </motion.div>
        ) : null}
      </div>

      {/* Category filter tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter('all')}
          className={cn(
            'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
            filter === 'all'
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          )}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
              filter === cat
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {categoryLabels[cat]}
          </button>
        ))}
      </div>

      {/* Theme grid */}
      <motion.div
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        variants={variants.staggerContainer}
        initial="initial"
        animate="animate"
      >
        {filteredThemes.map((theme) => {
          const isSelected = selectedThemeId === theme.id;
          const isActive = activeThemeId === theme.id;

          return (
            <motion.button
              key={theme.id}
              variants={variants.staggerChild}
              transition={transitions.theme}
              onClick={() => handleSelectTheme(theme)}
              className={cn(
                'group relative overflow-hidden rounded-xl border-2 bg-white text-left transition-all duration-200',
                isSelected
                  ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
              )}
            >
              {/* Theme preview */}
              <ThemeMiniPreview config={theme.config} />

              {/* Theme info */}
              <div className="space-y-2 p-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">{theme.name}</h3>
                  <span
                    className={cn(
                      'rounded-full px-2 py-0.5 text-xs font-medium',
                      categoryColors[theme.category]
                    )}
                  >
                    {categoryLabels[theme.category]}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <ThemeColorPreview config={theme.config} />

                  {isActive ? (
                    <span className="flex items-center gap-1 text-xs font-medium text-green-600">
                      <Check className="h-3.5 w-3.5" />
                      Applied
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Selected overlay indicator */}
              {isSelected && !isActive ? (
                <motion.div
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500 text-white"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                >
                  <Check className="h-3.5 w-3.5" />
                </motion.div>
              ) : null}

              {/* Premium badge (if applicable) */}
              {theme.is_premium ? (
                <div className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-xs font-semibold text-amber-900">
                  PRO
                </div>
              ) : null}
            </motion.button>
          );
        })}
      </motion.div>
    </div>
  );
}
