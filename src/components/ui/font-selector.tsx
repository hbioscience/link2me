'use client';

import { useCallback, useId, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface FontSelectorProps {
  value: string;
  onChange: (font: string) => void;
  label?: string;
  className?: string;
}

interface WeightSelectorProps {
  value: number;
  onChange: (weight: number) => void;
  className?: string;
}

const FONT_OPTIONS = [
  'Inter',
  'Poppins',
  'Roboto',
  'Lato',
  'Montserrat',
  'Open Sans',
  'Playfair Display',
  'Merriweather',
  'Space Grotesk',
  'DM Sans',
] as const;

const WEIGHT_OPTIONS = [
  { value: 400, label: 'Regular' },
  { value: 500, label: 'Medium' },
  { value: 600, label: 'Semibold' },
  { value: 700, label: 'Bold' },
] as const;

/**
 * Font family selector with live preview for each option.
 */
export function FontSelector({ value, onChange, label, className }: FontSelectorProps) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);

  const handleSelect = useCallback(
    (font: string) => {
      onChange(font);
      setIsOpen(false);
    },
    [onChange]
  );

  return (
    <div className={cn('space-y-1.5', className)}>
      {label ? (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      ) : null}

      <div className="relative">
        <button
          id={id}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex h-10 w-full items-center justify-between rounded-lg border border-gray-300 bg-white px-3 text-sm transition-colors hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-0"
        >
          <span style={{ fontFamily: value }}>{value}</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-gray-400 transition-transform',
              isOpen && 'rotate-180'
            )}
          />
        </button>

        {isOpen ? (
          <>
            {/* Backdrop to close dropdown */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            <div className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-lg border border-gray-200 bg-white py-1 shadow-lg">
              {FONT_OPTIONS.map((font) => (
                <button
                  key={font}
                  type="button"
                  onClick={() => handleSelect(font)}
                  className={cn(
                    'flex w-full items-center px-3 py-2 text-sm transition-colors hover:bg-gray-50',
                    value === font && 'bg-gray-100 font-medium'
                  )}
                  style={{ fontFamily: font }}
                >
                  {font}
                </button>
              ))}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Font weight selector (400, 500, 600, 700).
 */
export function WeightSelector({ value, onChange, className }: WeightSelectorProps) {
  return (
    <div className={cn('flex gap-1.5', className)}>
      {WEIGHT_OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            'rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
            value === opt.value
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
