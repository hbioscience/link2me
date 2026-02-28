'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar } from 'lucide-react';
import { springs } from '@/lib/motion';

interface DateRange {
  startDate: Date;
  endDate: Date;
}

interface Preset {
  label: string;
  days: number;
}

interface DateRangePickerProps {
  startDate: Date;
  endDate: Date;
  onChange: (range: DateRange) => void;
  presets?: Preset[];
}

const DEFAULT_PRESETS: Preset[] = [
  { label: 'Last 7 days', days: 7 },
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
];

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date;
}

function toInputValue(date: Date): string {
  return date.toISOString().split('T')[0] ?? '';
}

function getActivePreset(startDate: Date, presets: Preset[]): number | null {
  const now = new Date();
  now.setHours(23, 59, 59, 999);

  for (const preset of presets) {
    const presetStart = daysAgo(preset.days);
    // Allow 1-day tolerance for comparison
    const diffMs = Math.abs(startDate.getTime() - presetStart.getTime());
    if (diffMs < 86400000) {
      return preset.days;
    }
  }
  return null;
}

export function DateRangePicker({
  startDate,
  endDate,
  onChange,
  presets = DEFAULT_PRESETS,
}: DateRangePickerProps) {
  const activePreset = getActivePreset(startDate, presets);
  const [showCustom, setShowCustom] = useState(activePreset === null);

  const handlePresetClick = (days: number) => {
    setShowCustom(false);
    onChange({
      startDate: daysAgo(days),
      endDate: new Date(),
    });
  };

  const handleCustomToggle = () => {
    setShowCustom(true);
  };

  const handleStartDateChange = (value: string) => {
    const newStart = new Date(value + 'T00:00:00');
    if (!isNaN(newStart.getTime())) {
      onChange({ startDate: newStart, endDate });
    }
  };

  const handleEndDateChange = (value: string) => {
    const newEnd = new Date(value + 'T23:59:59');
    if (!isNaN(newEnd.getTime())) {
      onChange({ startDate, endDate: newEnd });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex rounded-lg border border-gray-200 bg-white p-0.5">
        {presets.map((preset) => {
          const isActive = !showCustom && activePreset === preset.days;
          return (
            <button
              key={preset.days}
              onClick={() => handlePresetClick(preset.days)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              {preset.label}
            </button>
          );
        })}
        <button
          onClick={handleCustomToggle}
          className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            showCustom
              ? 'bg-gray-900 text-white'
              : 'text-gray-600 hover:bg-gray-100'
          }`}
        >
          <Calendar className="h-3.5 w-3.5" />
          Custom
        </button>
      </div>

      <AnimatePresence>
        {showCustom ? (
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={springs.smooth}
          >
            <input
              type="date"
              value={toInputValue(startDate)}
              onChange={(e) => handleStartDateChange(e.target.value)}
              max={toInputValue(endDate)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <span className="text-sm text-gray-400">to</span>
            <input
              type="date"
              value={toInputValue(endDate)}
              onChange={(e) => handleEndDateChange(e.target.value)}
              min={toInputValue(startDate)}
              max={toInputValue(new Date())}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
