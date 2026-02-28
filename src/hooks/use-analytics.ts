'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { getAnalyticsData } from '@/actions/analytics.actions';
import type {
  ViewsOverTimeEntry,
  TopLinkEntry,
  TrafficSourceEntry,
  DeviceBreakdownEntry,
  AnalyticsSummary,
  GeographicData,
} from '@/lib/analytics/aggregator';

interface UseAnalyticsReturn {
  summary: AnalyticsSummary | null;
  viewsOverTime: ViewsOverTimeEntry[];
  topLinks: TopLinkEntry[];
  sources: TrafficSourceEntry[];
  devices: DeviceBreakdownEntry[];
  geographic: GeographicData[];
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

const AUTO_REFRESH_INTERVAL = 5 * 60 * 1000; // 5 minutes

export function useAnalytics(profileId: string, days: number): UseAnalyticsReturn {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [viewsOverTime, setViewsOverTime] = useState<ViewsOverTimeEntry[]>([]);
  const [topLinks, setTopLinks] = useState<TopLinkEntry[]>([]);
  const [sources, setSources] = useState<TrafficSourceEntry[]>([]);
  const [devices, setDevices] = useState<DeviceBreakdownEntry[]>([]);
  const [geographic, setGeographic] = useState<GeographicData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchData = useCallback(async () => {
    if (!profileId) return;

    setIsLoading(true);
    setError(null);

    try {
      const result = await getAnalyticsData(profileId, days);

      if (!result.success || !result.data) {
        setError(result.error ?? 'Failed to fetch analytics');
        return;
      }

      setSummary(result.data.summary);
      setViewsOverTime(result.data.viewsOverTime);
      setTopLinks(result.data.topLinks);
      setSources(result.data.sources);
      setDevices(result.data.devices);
      setGeographic(result.data.geographic);
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  }, [profileId, days]);

  // Fetch on mount and when profileId/days change
  useEffect(() => {
    void fetchData();
  }, [fetchData]);

  // Auto-refresh every 5 minutes
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      void fetchData();
    }, AUTO_REFRESH_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [fetchData]);

  return {
    summary,
    viewsOverTime,
    topLinks,
    sources,
    devices,
    geographic,
    isLoading,
    error,
    refresh: fetchData,
  };
}
