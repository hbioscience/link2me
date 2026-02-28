'use client';

import { useCallback, useState, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Wand2, Check, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useThemeStore } from '@/stores/theme-store';
import { getThemeSuggestions, type ThemeSuggestionsResult } from '@/actions/ai.actions';
import { applyTheme, updateThemeConfig } from '@/actions/theme.actions';
import { transitions, springs } from '@/lib/motion';
import { cn } from '@/lib/utils/cn';
import type { ThemeConfig } from '@/types/theme';

interface AIThemeSuggestProps {
  profileId: string;
}

interface SuggestionCardData {
  themeId: string;
  themeName: string;
  matchScore: number;
  reason: string;
  config: ThemeConfig;
  isCustom?: boolean;
}

function ColorSwatchStrip({ config }: { config: ThemeConfig }) {
  const colors = [
    config.colors.background,
    config.colors.accent,
    config.colors.buttonBg,
    config.colors.text,
  ];

  return (
    <div className="flex h-2 w-full overflow-hidden rounded-full">
      {colors.map((color, i) => (
        <div
          key={i}
          className="flex-1"
          style={{ backgroundColor: color }}
        />
      ))}
    </div>
  );
}

function SuggestionCard({
  suggestion,
  index,
  onApply,
  isApplying,
}: {
  suggestion: SuggestionCardData;
  index: number;
  onApply: (suggestion: SuggestionCardData) => void;
  isApplying: boolean;
}) {
  const { setPreviewConfig } = useThemeStore();

  const handlePreview = useCallback(() => {
    setPreviewConfig(suggestion.config);
  }, [suggestion.config, setPreviewConfig]);

  const scoreColor =
    suggestion.matchScore >= 85
      ? 'text-green-600 bg-green-50'
      : suggestion.matchScore >= 70
        ? 'text-blue-600 bg-blue-50'
        : 'text-amber-600 bg-amber-50';

  return (
    <motion.div
      variants={{
        initial: { opacity: 0, y: 16, scale: 0.97 },
        animate: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            ...transitions.theme,
            delay: index * 0.1,
          },
        },
      }}
      initial="initial"
      animate="animate"
      className="group relative overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md"
      onMouseEnter={handlePreview}
    >
      {/* Mini preview background */}
      <div
        className="h-16 w-full"
        style={
          suggestion.config.colors.backgroundType === 'gradient' &&
          suggestion.config.colors.backgroundValue
            ? { background: suggestion.config.colors.backgroundValue }
            : { backgroundColor: suggestion.config.colors.background }
        }
      >
        {suggestion.isCustom ? (
          <div className="flex h-full items-center justify-center">
            <Wand2
              className="h-6 w-6"
              style={{ color: suggestion.config.colors.accent }}
            />
          </div>
        ) : null}
      </div>

      <div className="space-y-3 p-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <h4 className="truncate font-medium text-gray-900">
              {suggestion.themeName}
            </h4>
            <p className="mt-0.5 text-xs text-gray-500">{suggestion.reason}</p>
          </div>
          <span
            className={cn(
              'shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold',
              scoreColor
            )}
          >
            {suggestion.matchScore}%
          </span>
        </div>

        {/* Color swatch */}
        <ColorSwatchStrip config={suggestion.config} />

        {/* Apply button */}
        <Button
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => onApply(suggestion)}
          disabled={isApplying}
        >
          <Check className="mr-1.5 h-3.5 w-3.5" />
          Apply
        </Button>
      </div>
    </motion.div>
  );
}

// Pulse dots animation for loading state
function LoadingPulse() {
  return (
    <div className="flex items-center justify-center gap-3 py-12">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-3 w-3 rounded-full bg-indigo-400"
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: i * 0.2,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
}

export function AIThemeSuggest({ profileId }: AIThemeSuggestProps) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [isApplying, setIsApplying] = useState(false);
  const [result, setResult] = useState<ThemeSuggestionsResult | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const { setPreviewConfig, setActiveTheme } = useThemeStore();

  const handleGetSuggestions = useCallback(() => {
    setIsOpen(true);
    startTransition(async () => {
      const data = await getThemeSuggestions(profileId);
      if (data.success) {
        setResult(data);
      } else {
        toast(data.error ?? 'Failed to analyze profile', 'error');
      }
    });
  }, [profileId, toast]);

  const handleApply = useCallback(
    (suggestion: SuggestionCardData) => {
      setIsApplying(true);

      if (suggestion.isCustom) {
        // Custom theme: save config directly
        const configJson = JSON.stringify(suggestion.config);
        updateThemeConfig(configJson).then((res) => {
          setIsApplying(false);
          if (res.success) {
            setPreviewConfig(suggestion.config);
            toast('Custom AI theme applied!', 'success');
          } else {
            toast(res.error ?? 'Failed to apply theme', 'error');
          }
        });
      } else {
        // Default theme: apply by ID
        applyTheme(suggestion.themeId).then((res) => {
          setIsApplying(false);
          if (res.success) {
            setActiveTheme(suggestion.themeId);
            toast('Theme applied!', 'success');
          } else {
            toast(res.error ?? 'Failed to apply theme', 'error');
          }
        });
      }
    },
    [toast, setPreviewConfig, setActiveTheme]
  );

  const suggestions: SuggestionCardData[] = [];
  if (result?.suggestions) {
    suggestions.push(...result.suggestions);
  }
  if (result?.customTheme) {
    suggestions.push({
      themeId: 'ai-custom',
      themeName: 'Custom AI Theme',
      matchScore: 95,
      reason: `Tailored for ${result.analysis?.primaryCategory ?? 'your'} profiles`,
      config: result.customTheme,
      isCustom: true,
    });
  }

  return (
    <div className="mb-8">
      {/* Trigger button */}
      {!isOpen ? (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transitions.fade}
        >
          <button
            onClick={handleGetSuggestions}
            className={cn(
              'group flex w-full items-center gap-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 p-4 text-left transition-colors',
              'hover:border-indigo-400 hover:bg-indigo-50'
            )}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-100 transition-colors group-hover:bg-indigo-200">
              <Sparkles className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">AI Theme Suggestions</p>
              <p className="text-sm text-gray-500">
                Get personalized theme recommendations based on your profile
              </p>
            </div>
            <Zap className="ml-auto h-4 w-4 shrink-0 text-indigo-400" />
          </button>
        </motion.div>
      ) : null}

      {/* Results panel */}
      <AnimatePresence>
        {isOpen ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ ...springs.smooth }}
            className="overflow-hidden"
          >
            <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50/80 to-white p-5">
              {/* Header */}
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-indigo-600" />
                  <h3 className="font-semibold text-gray-900">
                    AI Suggestions
                  </h3>
                  {result?.analysis ? (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700">
                      {result.analysis.primaryCategory}
                    </span>
                  ) : null}
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    setResult(null);
                  }}
                  className="text-sm text-gray-400 transition-colors hover:text-gray-600"
                >
                  Close
                </button>
              </div>

              {/* Loading state */}
              {isPending ? <LoadingPulse /> : null}

              {/* Suggestion cards */}
              {!isPending && suggestions.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {suggestions.map((suggestion, i) => (
                    <SuggestionCard
                      key={suggestion.themeId}
                      suggestion={suggestion}
                      index={i}
                      onApply={handleApply}
                      isApplying={isApplying}
                    />
                  ))}
                </div>
              ) : null}

              {/* Empty state - no profile data */}
              {!isPending && result?.success && suggestions.length === 0 ? (
                <p className="py-8 text-center text-sm text-gray-500">
                  Add a bio and some links to get personalized suggestions.
                </p>
              ) : null}

              {/* Retry button */}
              {!isPending && result ? (
                <div className="mt-4 flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleGetSuggestions}
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    Refresh suggestions
                  </Button>
                </div>
              ) : null}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
