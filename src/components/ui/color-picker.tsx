'use client';

import { useCallback, useId } from 'react';
import { cn } from '@/lib/utils/cn';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
  label?: string;
  className?: string;
}

const PRESET_COLORS = [
  '#000000', '#FFFFFF', '#6366F1', '#EC4899',
  '#F59E0B', '#10B981', '#3B82F6', '#EF4444',
  '#8B5CF6', '#14B8A6', '#F97316', '#64748B',
] as const;

/**
 * Color picker with hex input, native color input, and preset swatches.
 */
export function ColorPicker({ value, onChange, label, className }: ColorPickerProps) {
  const id = useId();

  const handleHexChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const hex = e.target.value;
      // Allow partial typing — only propagate valid hex
      if (/^#[0-9A-Fa-f]{0,6}$/.test(hex)) {
        onChange(hex);
      }
    },
    [onChange]
  );

  const handleNativeChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(e.target.value);
    },
    [onChange]
  );

  const handlePresetClick = useCallback(
    (color: string) => {
      onChange(color);
    },
    [onChange]
  );

  return (
    <div className={cn('space-y-2', className)}>
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      ) : null}

      <div className="flex items-center gap-2">
        {/* Native color input styled as a swatch */}
        <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg border border-gray-300">
          <div
            className="absolute inset-0"
            style={{ backgroundColor: value }}
          />
          <input
            type="color"
            value={value.length === 7 ? value : '#000000'}
            onChange={handleNativeChange}
            className="absolute inset-0 cursor-pointer opacity-0"
            aria-label={label ?? 'Pick a color'}
          />
        </div>

        {/* Hex text input */}
        <input
          id={id}
          type="text"
          value={value}
          onChange={handleHexChange}
          maxLength={7}
          placeholder="#000000"
          className="flex h-10 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 font-mono text-sm uppercase transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-0"
        />
      </div>

      {/* Preset swatches */}
      <div className="flex flex-wrap gap-1.5">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => handlePresetClick(color)}
            className={cn(
              'h-6 w-6 rounded-full border-2 transition-transform hover:scale-110',
              value.toLowerCase() === color.toLowerCase()
                ? 'border-gray-900 ring-2 ring-gray-900/20'
                : 'border-gray-200'
            )}
            style={{ backgroundColor: color }}
            aria-label={`Select color ${color}`}
          />
        ))}
      </div>
    </div>
  );
}
