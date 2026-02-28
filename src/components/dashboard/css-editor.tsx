'use client';

import { useCallback, useId } from 'react';
import { Code, Lock } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const MAX_CSS_LENGTH = 5000;

interface CSSEditorProps {
  value: string;
  onChange: (css: string) => void;
  isProUser: boolean;
  className?: string;
}

/**
 * Custom CSS editor with character counter and pro-only gating.
 */
export function CSSEditor({ value, onChange, isProUser, className }: CSSEditorProps) {
  const id = useId();

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newValue = e.target.value;
      if (newValue.length <= MAX_CSS_LENGTH) {
        onChange(newValue);
      }
    },
    [onChange]
  );

  const charCount = value.length;
  const isNearLimit = charCount > MAX_CSS_LENGTH * 0.9;

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Code className="h-4 w-4 text-gray-500" />
          <label htmlFor={id} className="text-sm font-medium text-gray-700">
            Custom CSS
          </label>
        </div>

        {!isProUser ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">
            <Lock className="h-3 w-3" />
            PRO
          </span>
        ) : null}
      </div>

      <div className="relative">
        <textarea
          id={id}
          value={value}
          onChange={handleChange}
          disabled={!isProUser}
          placeholder={
            isProUser
              ? '/* Add custom CSS to fine-tune your profile */\n\n.link-card {\n  backdrop-filter: blur(10px);\n}'
              : 'Upgrade to Pro to add custom CSS'
          }
          rows={8}
          className={cn(
            'w-full resize-y rounded-lg border bg-gray-50 px-3 py-2 font-mono text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0',
            isProUser
              ? 'border-gray-300 focus:ring-gray-900'
              : 'cursor-not-allowed border-gray-200 opacity-60',
          )}
        />

        {/* Character counter */}
        <div className="mt-1.5 flex items-center justify-between text-xs">
          <p className="text-gray-400">
            CSS is sanitized before rendering. Avoid external URLs.
          </p>
          <span
            className={cn(
              'tabular-nums',
              isNearLimit ? 'font-medium text-amber-600' : 'text-gray-400'
            )}
          >
            {charCount.toLocaleString()} / {MAX_CSS_LENGTH.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
