'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Eye,
  MousePointerClick,
  Users,
  TrendingUp,
  BarChart3,
  RefreshCw,
  ExternalLink,
  Download,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useAnalytics } from '@/hooks/use-analytics';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { GeoHeatmap } from '@/components/dashboard/geo-heatmap';
import { exportAnalyticsCSV } from '@/actions/analytics-export.actions';
import { PLAN_LIMITS } from '@/lib/utils/constants';
import { variants, springs } from '@/lib/motion';

interface AnalyticsDashboardProps {
  profileId: string;
  profileTitle: string;
}

const PIE_COLORS = ['#4f46e5', '#06b6d4', '#f59e0b', '#10b981', '#ef4444'];

function daysAgo(days: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(0, 0, 0, 0);
  return date;
}

function daysBetween(start: Date, end: Date): number {
  const diffMs = end.getTime() - start.getTime();
  return Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function AnalyticsDashboard({
  profileId,
  profileTitle,
}: AnalyticsDashboardProps) {
  const [startDate, setStartDate] = useState(() => daysAgo(7));
  const [endDate, setEndDate] = useState(() => new Date());
  const [isExporting, setIsExporting] = useState(false);

  const selectedDays = daysBetween(startDate, endDate);
  const {
    summary,
    viewsOverTime,
    topLinks,
    sources,
    devices,
    geographic,
    isLoading,
    error,
    refresh,
  } = useAnalytics(profileId, selectedDays);

  // For now, all users are on the free plan
  const maxDays = PLAN_LIMITS.free.analyticsRetentionDays;

  const handleDateRangeChange = useCallback(
    (range: { startDate: Date; endDate: Date }) => {
      const clampedStart = daysAgo(maxDays);
      setStartDate(
        range.startDate.getTime() < clampedStart.getTime()
          ? clampedStart
          : range.startDate
      );
      setEndDate(range.endDate);
    },
    [maxDays]
  );

  const handleExportCSV = useCallback(async () => {
    setIsExporting(true);
    try {
      const result = await exportAnalyticsCSV(
        profileId,
        startDate.toISOString().split('T')[0] ?? '',
        endDate.toISOString().split('T')[0] ?? ''
      );

      if (result.success && result.csv) {
        const blob = new Blob([result.csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `analytics-${startDate.toISOString().split('T')[0]}-to-${endDate.toISOString().split('T')[0]}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } finally {
      setIsExporting(false);
    }
  }, [profileId, startDate, endDate]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Performance overview for <span className="font-medium">{profileTitle}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            startDate={startDate}
            endDate={endDate}
            onChange={handleDateRangeChange}
          />

          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCSV}
            disabled={isExporting || isLoading}
          >
            <Download className={`mr-1.5 h-4 w-4 ${isExporting ? 'animate-pulse' : ''}`} />
            Export CSV
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={refresh}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Error state */}
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <SummaryCard
          icon={Eye}
          label="Total Views"
          value={summary?.totalViews ?? 0}
          isLoading={isLoading}
          index={0}
        />
        <SummaryCard
          icon={MousePointerClick}
          label="Total Clicks"
          value={summary?.totalClicks ?? 0}
          isLoading={isLoading}
          index={1}
        />
        <SummaryCard
          icon={Users}
          label="Unique Visitors"
          value={summary?.uniqueVisitors ?? 0}
          isLoading={isLoading}
          index={2}
        />
        <SummaryCard
          icon={TrendingUp}
          label="Click Rate"
          value={`${summary?.clickRate ?? 0}%`}
          isLoading={isLoading}
          index={3}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Views Over Time Line Chart */}
        <motion.div
          className="rounded-xl border border-gray-200 bg-white p-5"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={{ delay: 0.2, ...springs.smooth }}
        >
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Views Over Time
          </h3>
          {isLoading ? (
            <Skeleton className="h-[250px] w-full" />
          ) : viewsOverTime.length === 0 ? (
            <EmptyChart message="No data yet. Share your profile to start tracking views." />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={viewsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 12 }}
                  tickFormatter={(val: string) => {
                    const d = new Date(val);
                    return `${d.getMonth() + 1}/${d.getDate()}`;
                  }}
                />
                <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="views"
                  stroke="#4f46e5"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  name="Views"
                />
                <Line
                  type="monotone"
                  dataKey="clicks"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                  name="Clicks"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Top Links Bar Chart */}
        <motion.div
          className="rounded-xl border border-gray-200 bg-white p-5"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={{ delay: 0.3, ...springs.smooth }}
        >
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Top Links
          </h3>
          {isLoading ? (
            <Skeleton className="h-[250px] w-full" />
          ) : topLinks.length === 0 ? (
            <EmptyChart message="No link clicks yet. Add links and share your profile." />
          ) : (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart
                data={topLinks.slice(0, 5)}
                layout="vertical"
                margin={{ left: 0, right: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="title"
                  tick={{ fontSize: 11 }}
                  width={120}
                  tickFormatter={(val: string) =>
                    val.length > 18 ? val.slice(0, 18) + '...' : val
                  }
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    fontSize: '12px',
                  }}
                />
                <Bar
                  dataKey="clicks"
                  fill="#4f46e5"
                  radius={[0, 4, 4, 0]}
                  name="Clicks"
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </motion.div>

        {/* Device Breakdown Pie Chart */}
        <motion.div
          className="rounded-xl border border-gray-200 bg-white p-5"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={{ delay: 0.4, ...springs.smooth }}
        >
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Devices
          </h3>
          {isLoading ? (
            <Skeleton className="h-[250px] w-full" />
          ) : devices.length === 0 ? (
            <EmptyChart message="No device data yet." />
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="60%" height={200}>
                <PieChart>
                  <Pie
                    data={devices}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    dataKey="count"
                    nameKey="device"
                    paddingAngle={2}
                  >
                    {devices.map((_entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={PIE_COLORS[index % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #e5e7eb',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-1 flex-col gap-2">
                {devices.map((entry, index) => (
                  <div key={entry.device} className="flex items-center gap-2 text-sm">
                    <div
                      className="h-3 w-3 rounded-full"
                      style={{
                        backgroundColor:
                          PIE_COLORS[index % PIE_COLORS.length],
                      }}
                    />
                    <span className="capitalize text-gray-700">{entry.device}</span>
                    <span className="ml-auto font-medium text-gray-900">
                      {entry.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Traffic Sources */}
        <motion.div
          className="rounded-xl border border-gray-200 bg-white p-5"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={{ delay: 0.5, ...springs.smooth }}
        >
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            Traffic Sources
          </h3>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : sources.length === 0 ? (
            <EmptyChart message="No traffic source data yet." />
          ) : (
            <div className="space-y-3">
              {sources.slice(0, 8).map((source) => {
                const total = sources.reduce((sum, s) => sum + s.count, 0);
                const percentage = total > 0 ? (source.count / total) * 100 : 0;

                return (
                  <div key={source.source} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <ExternalLink className="h-3.5 w-3.5 text-gray-400" />
                        <span className="text-gray-700">{source.source}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">
                          {Math.round(percentage)}%
                        </span>
                        <span className="font-medium text-gray-900">
                          {source.count}
                        </span>
                      </div>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className="h-full rounded-full bg-indigo-500 transition-all"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Geographic Data */}
      <GeoHeatmap data={geographic} isLoading={isLoading} />

      {/* Upgrade Prompt */}
      {maxDays <= 7 ? (
        <motion.div
          className="rounded-xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-purple-50 p-6 text-center"
          initial={variants.fadeUp.initial}
          animate={variants.fadeUp.animate}
          transition={{ delay: 0.6, ...springs.smooth }}
        >
          <BarChart3 className="mx-auto h-8 w-8 text-indigo-500" />
          <h3 className="mt-3 text-sm font-semibold text-gray-900">
            Unlock Advanced Analytics
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Upgrade to Pro for 90-day data retention, advanced charts, and CSV exports.
          </p>
          <Button variant="primary" size="sm" className="mt-4">
            Upgrade to Pro
          </Button>
        </motion.div>
      ) : null}
    </div>
  );
}

// Summary Card Component
function SummaryCard({
  icon: Icon,
  label,
  value,
  isLoading,
  index,
}: {
  icon: typeof Eye;
  label: string;
  value: number | string;
  isLoading: boolean;
  index: number;
}) {
  return (
    <motion.div
      className="rounded-xl border border-gray-200 bg-white p-4"
      initial={variants.fadeUp.initial}
      animate={variants.fadeUp.animate}
      transition={{ delay: index * 0.05, ...springs.smooth }}
    >
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100">
          <Icon className="h-5 w-5 text-gray-600" />
        </div>
        <div>
          <p className="text-xs font-medium text-gray-500">{label}</p>
          {isLoading ? (
            <Skeleton className="mt-1 h-6 w-16" />
          ) : (
            <p className="text-xl font-bold text-gray-900">{value}</p>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Empty Chart State
function EmptyChart({ message }: { message: string }) {
  return (
    <div className="flex h-[200px] items-center justify-center">
      <p className="text-center text-sm text-gray-400">{message}</p>
    </div>
  );
}
