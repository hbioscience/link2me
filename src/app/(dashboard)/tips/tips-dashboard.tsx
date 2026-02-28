'use client';

import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Hash, Heart } from 'lucide-react';
import { variants, springs } from '@/lib/motion';

interface TipsDashboardProps {
  tips: Array<Record<string, unknown>>;
  stats: {
    totalAmount: number;
    totalCount: number;
    averageAmount: number;
  };
}

function formatCurrency(amountCents: number): string {
  return `$${(amountCents / 100).toFixed(2)}`;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TipsDashboard({ tips, stats }: TipsDashboardProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Tips</h1>
        <p className="mt-1 text-sm text-gray-500">
          See tips and donations from your supporters.
        </p>
      </div>

      {/* Stats Cards */}
      <motion.div
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        variants={variants.staggerContainer}
        initial="initial"
        animate="animate"
      >
        <motion.div
          className="rounded-xl border border-gray-200 bg-white p-5"
          variants={variants.staggerChild}
          transition={springs.smooth}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Earned</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(stats.totalAmount)}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="rounded-xl border border-gray-200 bg-white p-5"
          variants={variants.staggerChild}
          transition={springs.smooth}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
              <Hash className="h-5 w-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Total Tips</p>
              <p className="text-xl font-bold text-gray-900">
                {stats.totalCount}
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="rounded-xl border border-gray-200 bg-white p-5"
          variants={variants.staggerChild}
          transition={springs.smooth}
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50">
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <p className="text-sm text-gray-500">Average Tip</p>
              <p className="text-xl font-bold text-gray-900">
                {formatCurrency(stats.averageAmount)}
              </p>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Tips List */}
      {tips.length === 0 ? (
        <motion.div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 bg-gray-50 py-16"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={springs.smooth}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <Heart className="h-6 w-6 text-gray-400" />
          </div>
          <h3 className="mt-4 text-sm font-medium text-gray-900">No tips yet</h3>
          <p className="mt-1 text-center text-sm text-gray-500">
            When supporters send you tips, they&apos;ll appear here.
          </p>
        </motion.div>
      ) : (
        <motion.div
          className="overflow-hidden rounded-xl border border-gray-200 bg-white"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={springs.smooth}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="px-4 py-3 font-medium text-gray-500">Amount</th>
                  <th className="px-4 py-3 font-medium text-gray-500">From</th>
                  <th className="hidden px-4 py-3 font-medium text-gray-500 sm:table-cell">
                    Message
                  </th>
                  <th className="px-4 py-3 font-medium text-gray-500">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {tips.map((tip) => (
                  <tr key={tip.id as string} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {formatCurrency(tip.amount as number)}
                    </td>
                    <td className="px-4 py-3 text-gray-600">
                      {(tip.donor_name as string | null) ?? 'Anonymous'}
                    </td>
                    <td className="hidden max-w-[200px] truncate px-4 py-3 text-gray-500 sm:table-cell">
                      {(tip.donor_message as string | null) ?? '-'}
                    </td>
                    <td className="px-4 py-3 text-gray-500">
                      {formatDate(tip.created_at as string)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
