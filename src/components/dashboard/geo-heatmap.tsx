'use client';

import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { variants, springs } from '@/lib/motion';
import type { GeographicData } from '@/lib/analytics/aggregator';

const COUNTRY_FLAGS: Record<string, string> = {
  'United States': '\u{1F1FA}\u{1F1F8}',
  'United Kingdom': '\u{1F1EC}\u{1F1E7}',
  'Canada': '\u{1F1E8}\u{1F1E6}',
  'Australia': '\u{1F1E6}\u{1F1FA}',
  'Germany': '\u{1F1E9}\u{1F1EA}',
  'France': '\u{1F1EB}\u{1F1F7}',
  'Japan': '\u{1F1EF}\u{1F1F5}',
  'Brazil': '\u{1F1E7}\u{1F1F7}',
  'India': '\u{1F1EE}\u{1F1F3}',
  'Mexico': '\u{1F1F2}\u{1F1FD}',
  'Spain': '\u{1F1EA}\u{1F1F8}',
  'Italy': '\u{1F1EE}\u{1F1F9}',
  'Netherlands': '\u{1F1F3}\u{1F1F1}',
  'South Korea': '\u{1F1F0}\u{1F1F7}',
  'Sweden': '\u{1F1F8}\u{1F1EA}',
  'Norway': '\u{1F1F3}\u{1F1F4}',
  'Denmark': '\u{1F1E9}\u{1F1F0}',
  'Finland': '\u{1F1EB}\u{1F1EE}',
  'Switzerland': '\u{1F1E8}\u{1F1ED}',
  'Poland': '\u{1F1F5}\u{1F1F1}',
  'Russia': '\u{1F1F7}\u{1F1FA}',
  'China': '\u{1F1E8}\u{1F1F3}',
  'Indonesia': '\u{1F1EE}\u{1F1E9}',
  'Turkey': '\u{1F1F9}\u{1F1F7}',
  'Argentina': '\u{1F1E6}\u{1F1F7}',
  'Nigeria': '\u{1F1F3}\u{1F1EC}',
  'Philippines': '\u{1F1F5}\u{1F1ED}',
  'Thailand': '\u{1F1F9}\u{1F1ED}',
  'Colombia': '\u{1F1E8}\u{1F1F4}',
  'Unknown': '\u{1F30D}',
};

function getFlagEmoji(country: string): string {
  return COUNTRY_FLAGS[country] ?? '\u{1F30D}';
}

interface GeoHeatmapProps {
  data: GeographicData[];
  isLoading: boolean;
}

export function GeoHeatmap({ data, isLoading }: GeoHeatmapProps) {
  const topCountries = data.slice(0, 10);
  const maxCount = topCountries[0]?.count ?? 0;

  if (isLoading) {
    return (
      <motion.div
        className="rounded-xl border border-gray-200 bg-white p-5"
        initial={variants.fadeUp.initial}
        animate={variants.fadeUp.animate}
        transition={{ delay: 0.5, ...springs.smooth }}
      >
        <h3 className="mb-4 text-sm font-semibold text-gray-900">
          Top Countries
        </h3>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="rounded-xl border border-gray-200 bg-white p-5"
      initial={variants.fadeUp.initial}
      animate={variants.fadeUp.animate}
      transition={{ delay: 0.5, ...springs.smooth }}
    >
      <div className="mb-4 flex items-center gap-2">
        <Globe className="h-4 w-4 text-gray-500" />
        <h3 className="text-sm font-semibold text-gray-900">Top Countries</h3>
      </div>

      {topCountries.length === 0 ? (
        <div className="flex h-[200px] items-center justify-center">
          <p className="text-center text-sm text-gray-400">
            No geographic data yet.
          </p>
        </div>
      ) : (
        <motion.div
          className="space-y-2.5"
          initial="initial"
          animate="animate"
          variants={{
            animate: { transition: { staggerChildren: 0.04 } },
          }}
        >
          {topCountries.map((entry) => (
            <motion.div
              key={entry.country}
              className="group"
              variants={variants.staggerChild}
              transition={springs.smooth}
            >
              <div className="flex items-center gap-3">
                <span className="w-6 text-center text-base leading-none">
                  {getFlagEmoji(entry.country)}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-gray-700">
                  {entry.country}
                </span>
                <span className="text-xs tabular-nums text-gray-400">
                  {entry.percentage}%
                </span>
                <span className="w-12 text-right text-sm font-medium tabular-nums text-gray-900">
                  {entry.count.toLocaleString()}
                </span>
              </div>
              <div className="ml-9 mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                <motion.div
                  className="h-full rounded-full bg-indigo-500"
                  initial={{ width: 0 }}
                  animate={{
                    width: maxCount > 0 ? `${(entry.count / maxCount) * 100}%` : '0%',
                  }}
                  transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}
