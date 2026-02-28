'use client';

import { useCallback, useState, useTransition } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Type, RectangleHorizontal, Sparkles, Code, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ColorPicker } from '@/components/ui/color-picker';
import { FontSelector, WeightSelector } from '@/components/ui/font-selector';
import { AnimationPicker } from '@/components/dashboard/animation-picker';
import { CSSEditor } from '@/components/dashboard/css-editor';
import { useToast } from '@/components/ui/toast';
import { useThemeStore } from '@/stores/theme-store';
import { updateThemeConfig } from '@/actions/theme.actions';
import { transitions } from '@/lib/motion';
import { cn } from '@/lib/utils/cn';
import type { ThemeConfig } from '@/types/theme';

type Tab = 'colors' | 'typography' | 'buttons' | 'animations' | 'css';

interface ThemeCustomizerProps {
  currentThemeConfig: ThemeConfig | null;
  /** Profile ID — reserved for future per-profile theme persistence */
  profileId: string;
  isProUser?: boolean;
}

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
  { id: 'colors', label: 'Colors', icon: Palette },
  { id: 'typography', label: 'Typography', icon: Type },
  { id: 'buttons', label: 'Buttons', icon: RectangleHorizontal },
  { id: 'animations', label: 'Animations', icon: Sparkles },
  { id: 'css', label: 'Custom CSS', icon: Code },
];

const BUTTON_STYLES: ThemeConfig['buttons']['style'][] = ['filled', 'outlined', 'ghost', 'shadow'];
const SHADOW_OPTIONS: ThemeConfig['buttons']['shadow'][] = ['none', 'sm', 'md', 'lg'];

/**
 * Main theme customizer — tabbed interface for colors, typography, buttons, animations, and CSS.
 * Updates the Zustand theme store in real-time for live preview.
 */
export function ThemeCustomizer(props: ThemeCustomizerProps) {
  const { currentThemeConfig, isProUser = false } = props;
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>('colors');
  const [isPending, startTransition] = useTransition();

  const { previewConfig, setPreviewConfig, isDirty, setDirty } = useThemeStore();

  // Use preview config from store, falling back to the prop
  const config = previewConfig ?? currentThemeConfig;

  // Helper to update a nested property on the config
  const updateConfig = useCallback(
    (updater: (prev: ThemeConfig) => ThemeConfig) => {
      if (!config) return;
      const updated = updater(config);
      setPreviewConfig(updated);
    },
    [config, setPreviewConfig]
  );

  const handleSave = useCallback(() => {
    if (!config) return;

    startTransition(async () => {
      const result = await updateThemeConfig(JSON.stringify(config));
      if (result.success) {
        toast('Theme customizations saved!', 'success');
        setDirty(false);
      } else {
        toast(result.error ?? 'Failed to save theme', 'error');
      }
    });
  }, [config, toast, setDirty]);

  if (!config) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-8 text-center">
        <p className="text-sm text-gray-500">
          Select a theme above to start customizing.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Tab navigation */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  activeTab === tab.id
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-600 hover:bg-gray-100'
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {isDirty ? (
          <Button
            variant="primary"
            size="sm"
            onClick={handleSave}
            isLoading={isPending}
          >
            <Save className="mr-1.5 h-4 w-4" />
            Save
          </Button>
        ) : null}
      </div>

      {/* Tab content */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={transitions.fade}
          >
            {activeTab === 'colors' ? (
              <ColorsTab config={config} updateConfig={updateConfig} />
            ) : null}
            {activeTab === 'typography' ? (
              <TypographyTab config={config} updateConfig={updateConfig} />
            ) : null}
            {activeTab === 'buttons' ? (
              <ButtonsTab config={config} updateConfig={updateConfig} />
            ) : null}
            {activeTab === 'animations' ? (
              <AnimationsTab config={config} updateConfig={updateConfig} />
            ) : null}
            {activeTab === 'css' ? (
              <CSSTab config={config} updateConfig={updateConfig} isProUser={isProUser} />
            ) : null}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---- Tab Components ---- */

interface TabProps {
  config: ThemeConfig;
  updateConfig: (updater: (prev: ThemeConfig) => ThemeConfig) => void;
}

function ColorsTab({ config, updateConfig }: TabProps) {
  const setColor = (key: keyof ThemeConfig['colors']) => (color: string) => {
    updateConfig((prev) => ({
      ...prev,
      colors: { ...prev.colors, [key]: color },
    }));
  };

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <ColorPicker label="Background" value={config.colors.background} onChange={setColor('background')} />
      <ColorPicker label="Text" value={config.colors.text} onChange={setColor('text')} />
      <ColorPicker label="Secondary Text" value={config.colors.textSecondary} onChange={setColor('textSecondary')} />
      <ColorPicker label="Accent" value={config.colors.accent} onChange={setColor('accent')} />
      <ColorPicker label="Button Background" value={config.colors.buttonBg} onChange={setColor('buttonBg')} />
      <ColorPicker label="Button Text" value={config.colors.buttonText} onChange={setColor('buttonText')} />
      <ColorPicker label="Button Hover" value={config.colors.buttonHoverBg} onChange={setColor('buttonHoverBg')} />
    </div>
  );
}

function TypographyTab({ config, updateConfig }: TabProps) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <FontSelector
          label="Heading Font"
          value={config.typography.fontFamily}
          onChange={(font) =>
            updateConfig((prev) => ({
              ...prev,
              typography: { ...prev.typography, fontFamily: font },
            }))
          }
        />

        <div className="space-y-1.5">
          <p className="text-sm font-medium text-gray-700">Font Weight</p>
          <WeightSelector
            value={config.typography.fontWeight}
            onChange={(weight) =>
              updateConfig((prev) => ({
                ...prev,
                typography: {
                  ...prev.typography,
                  fontWeight: weight as ThemeConfig['typography']['fontWeight'],
                },
              }))
            }
          />
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-sm font-medium text-gray-700">Font Sizes</p>
        <div className="grid gap-4 sm:grid-cols-3">
          <SizeSlider
            label="Title"
            value={config.typography.titleSize}
            min={16}
            max={40}
            onChange={(v) =>
              updateConfig((prev) => ({
                ...prev,
                typography: { ...prev.typography, titleSize: v },
              }))
            }
          />
          <SizeSlider
            label="Bio"
            value={config.typography.bioSize}
            min={12}
            max={24}
            onChange={(v) =>
              updateConfig((prev) => ({
                ...prev,
                typography: { ...prev.typography, bioSize: v },
              }))
            }
          />
          <SizeSlider
            label="Links"
            value={config.typography.linkSize}
            min={12}
            max={24}
            onChange={(v) =>
              updateConfig((prev) => ({
                ...prev,
                typography: { ...prev.typography, linkSize: v },
              }))
            }
          />
        </div>
      </div>
    </div>
  );
}

function ButtonsTab({ config, updateConfig }: TabProps) {
  return (
    <div className="space-y-6">
      {/* Button style */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">Button Style</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BUTTON_STYLES.map((style) => (
            <button
              key={style}
              type="button"
              onClick={() =>
                updateConfig((prev) => ({
                  ...prev,
                  buttons: { ...prev.buttons, style },
                }))
              }
              className={cn(
                'rounded-lg border-2 px-3 py-2.5 text-sm font-medium capitalize transition-colors',
                config.buttons.style === style
                  ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              )}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      {/* Border radius */}
      <SizeSlider
        label="Border Radius"
        value={config.buttons.borderRadius}
        min={0}
        max={24}
        unit="px"
        onChange={(v) =>
          updateConfig((prev) => ({
            ...prev,
            buttons: { ...prev.buttons, borderRadius: v },
          }))
        }
      />

      {/* Shadow */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-700">Shadow</p>
        <div className="flex gap-2">
          {SHADOW_OPTIONS.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() =>
                updateConfig((prev) => ({
                  ...prev,
                  buttons: { ...prev.buttons, shadow: opt },
                }))
              }
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                config.buttons.shadow === opt
                  ? 'bg-gray-900 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function AnimationsTab({ config, updateConfig }: TabProps) {
  return (
    <AnimationPicker
      entrance={config.animations.pageEntrance}
      linkHover={config.animations.linkHover}
      backgroundAnimation={config.animations.backgroundAnimation}
      onEntranceChange={(v) =>
        updateConfig((prev) => ({
          ...prev,
          animations: { ...prev.animations, pageEntrance: v },
        }))
      }
      onLinkHoverChange={(v) =>
        updateConfig((prev) => ({
          ...prev,
          animations: { ...prev.animations, linkHover: v },
        }))
      }
      onBackgroundChange={(v) =>
        updateConfig((prev) => ({
          ...prev,
          animations: { ...prev.animations, backgroundAnimation: v },
        }))
      }
    />
  );
}

function CSSTab({ config, updateConfig, isProUser }: TabProps & { isProUser: boolean }) {
  return (
    <CSSEditor
      value={config.customCSS ?? ''}
      onChange={(css) =>
        updateConfig((prev) => ({
          ...prev,
          customCSS: css,
        }))
      }
      isProUser={isProUser}
    />
  );
}

/* ---- Shared UI ---- */

function SizeSlider({
  label,
  value,
  min,
  max,
  unit = 'px',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <span className="text-xs tabular-nums text-gray-400">
          {value}{unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-gray-200 accent-indigo-600"
      />
    </div>
  );
}
