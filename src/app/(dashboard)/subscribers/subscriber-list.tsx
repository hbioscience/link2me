'use client';

import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Download, Mail, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { springs, variants } from '@/lib/motion';

interface SubscriberListProps {
  subscribers: Array<Record<string, unknown>>;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function SubscriberList({ subscribers }: SubscriberListProps) {
  const handleExportCSV = useCallback(() => {
    const header = 'email,subscribed_at,source';
    const rows = subscribers.map(
      (s) =>
        `${s.email as string},${s.subscribed_at as string},${(s.source as string) ?? ''}`
    );
    const csv = [header, ...rows].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }, [subscribers]);

  return (
    <motion.div
      className="space-y-4"
      initial={variants.fadeUp.initial}
      animate={variants.fadeUp.animate}
      transition={springs.smooth}
    >
      {/* Stats + Export */}
      <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
            <Users className="h-5 w-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {subscribers.length}
            </p>
            <p className="text-xs text-gray-500">
              Total subscriber{subscribers.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>
        {subscribers.length > 0 ? (
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
          >
            <Download className="mr-1.5 h-4 w-4" />
            Export CSV
          </Button>
        ) : null}
      </div>

      {/* Table or Empty State */}
      {subscribers.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
            <Mail className="h-6 w-6 text-gray-400" />
          </div>
          <h3 className="mt-4 text-sm font-medium text-gray-900">
            No subscribers yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            When visitors subscribe from your profile page, they will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Email
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Date
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Source
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {subscribers.map((subscriber) => (
                <tr key={subscriber.id as string} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-900">
                    {subscriber.email as string}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-sm text-gray-500">
                    {formatDate(subscriber.subscribed_at as string)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600">
                      {(subscriber.source as string) ?? 'profile_page'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
}
