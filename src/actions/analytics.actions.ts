'use server';

import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';
import { PLAN_LIMITS } from '@/lib/utils/constants';
import {
  getViewsOverTime,
  getTopLinks,
  getTrafficSources,
  getDeviceBreakdown,
  getAnalyticsSummary,
  getGeographicData,
  type ViewsOverTimeEntry,
  type TopLinkEntry,
  type TrafficSourceEntry,
  type DeviceBreakdownEntry,
  type AnalyticsSummary,
  type GeographicData,
} from '@/lib/analytics/aggregator';

interface AnalyticsData {
  summary: AnalyticsSummary;
  viewsOverTime: ViewsOverTimeEntry[];
  topLinks: TopLinkEntry[];
  sources: TrafficSourceEntry[];
  devices: DeviceBreakdownEntry[];
  geographic: GeographicData[];
}

interface AnalyticsResult {
  success: boolean;
  data?: AnalyticsData;
  error?: string;
}

export async function getAnalyticsData(
  profileId: string,
  days: number
): Promise<AnalyticsResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Verify the user owns this profile
  const { data: profile, error: profileError } = await db
    .from('profiles')
    .select('id, user_id')
    .eq('id', profileId)
    .single();

  if (profileError || !profile) {
    return { success: false, error: 'Profile not found' };
  }

  const profileRecord = profile as Record<string, unknown>;
  if (profileRecord.user_id !== user.id) {
    return { success: false, error: 'Not authorized' };
  }

  // Enforce plan-based day limit
  // TODO: Fetch actual user plan from subscriptions table
  // For now, use free plan limits
  const maxDays = PLAN_LIMITS.free.analyticsRetentionDays;
  const clampedDays = Math.min(days, maxDays);

  // Compute date range for geographic query
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - clampedDays);

  // Fetch all analytics data in parallel
  const [summary, viewsOverTime, topLinks, sources, devices, geographic] =
    await Promise.all([
      getAnalyticsSummary(profileId, clampedDays),
      getViewsOverTime(profileId, clampedDays),
      getTopLinks(profileId, clampedDays),
      getTrafficSources(profileId, clampedDays),
      getDeviceBreakdown(profileId, clampedDays),
      getGeographicData(profileId, startDate, endDate),
    ]);

  return {
    success: true,
    data: {
      summary,
      viewsOverTime,
      topLinks,
      sources,
      devices,
      geographic,
    },
  };
}
