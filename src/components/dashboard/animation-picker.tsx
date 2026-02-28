'use client';

import { cn } from '@/lib/utils/cn';

type EntranceOption = 'none' | 'fade' | 'slide-up' | 'stagger';
type LinkHoverOption = 'none' | 'lift' | 'glow' | 'scale' | 'shake';
type BackgroundOption = 'none' | 'gradient-shift' | 'particles' | 'waves';

interface AnimationPickerProps {
  entrance: EntranceOption;
  linkHover: LinkHoverOption;
  backgroundAnimation: BackgroundOption;
  onEntranceChange: (value: EntranceOption) => void;
  onLinkHoverChange: (value: LinkHoverOption) => void;
  onBackgroundChange: (value: BackgroundOption) => void;
  className?: string;
}

const ENTRANCE_OPTIONS: { value: EntranceOption; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'fade', label: 'Fade' },
  { value: 'slide-up', label: 'Slide Up' },
  { value: 'stagger', label: 'Stagger' },
];

const LINK_HOVER_OPTIONS: { value: LinkHoverOption; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'lift', label: 'Lift' },
  { value: 'glow', label: 'Glow' },
  { value: 'scale', label: 'Scale' },
  { value: 'shake', label: 'Shake' },
];

const BACKGROUND_OPTIONS: { value: BackgroundOption; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'gradient-shift', label: 'Gradient Shift' },
  { value: 'particles', label: 'Particles' },
  { value: 'waves', label: 'Waves' },
];

function OptionGrid<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (val: T) => void;
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-gray-600">{label}</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              'rounded-lg border-2 px-3 py-2.5 text-sm font-medium transition-colors',
              value === opt.value
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Animation settings picker for entrance, link hover, and background animations.
 */
export function AnimationPicker({
  entrance,
  linkHover,
  backgroundAnimation,
  onEntranceChange,
  onLinkHoverChange,
  onBackgroundChange,
  className,
}: AnimationPickerProps) {
  return (
    <div className={cn('space-y-6', className)}>
      <OptionGrid
        label="Page Entrance"
        options={ENTRANCE_OPTIONS}
        value={entrance}
        onChange={onEntranceChange}
      />
      <OptionGrid
        label="Link Hover Effect"
        options={LINK_HOVER_OPTIONS}
        value={linkHover}
        onChange={onLinkHoverChange}
      />
      <OptionGrid
        label="Background Animation"
        options={BACKGROUND_OPTIONS}
        value={backgroundAnimation}
        onChange={onBackgroundChange}
      />
    </div>
  );
}
