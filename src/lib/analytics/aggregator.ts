import { createUntypedClient } from '@/lib/supabase/db';

export interface ViewsOverTimeEntry {
  date: string;
  views: number;
  clicks: number;
}

export interface TopLinkEntry {
  link_id: string;
  title: string;
  url: string | null;
  clicks: number;
}

export interface TrafficSourceEntry {
  source: string;
  count: number;
}

export interface DeviceBreakdownEntry {
  device: string;
  count: number;
}

export interface GeographicData {
  country: string;
  count: number;
  percentage: number;
}

export interface AnalyticsSummary {
  totalViews: number;
  totalClicks: number;
  uniqueVisitors: number;
  clickRate: number;
}

function getDateFrom(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

/**
 * Get views and clicks grouped by date for a given profile.
 */
export async function getViewsOverTime(
  profileId: string,
  days: number
): Promise<ViewsOverTimeEntry[]> {
  const db = await createUntypedClient();
  const dateFrom = getDateFrom(days);

  // Fetch all events for the date range
  const { data: events } = await db
    .from('analytics_events')
    .select('event_type, created_at')
    .eq('profile_id', profileId)
    .gte('created_at', dateFrom)
    .order('created_at', { ascending: true });

  if (!events || !Array.isArray(events)) {
    return [];
  }

  // Group by date
  const grouped = new Map<string, { views: number; clicks: number }>();

  for (const event of events) {
    const record = event as Record<string, unknown>;
    const createdAt = record.created_at as string;
    const eventType = record.event_type as string;
    const date = createdAt.split('T')[0] ?? createdAt;

    if (!grouped.has(date)) {
      grouped.set(date, { views: 0, clicks: 0 });
    }

    const entry = grouped.get(date)!;
    if (eventType === 'page_view') {
      entry.views += 1;
    } else if (eventType === 'link_click') {
      entry.clicks += 1;
    }
  }

  return Array.from(grouped.entries()).map(([date, counts]) => ({
    date,
    views: counts.views,
    clicks: counts.clicks,
  }));
}

/**
 * Get top 10 links by click count.
 */
export async function getTopLinks(
  profileId: string,
  days: number
): Promise<TopLinkEntry[]> {
  const db = await createUntypedClient();
  const dateFrom = getDateFrom(days);

  // Get link click events
  const { data: clickEvents } = await db
    .from('analytics_events')
    .select('link_id')
    .eq('profile_id', profileId)
    .eq('event_type', 'link_click')
    .gte('created_at', dateFrom)
    .not('link_id', 'is', null);

  if (!clickEvents || !Array.isArray(clickEvents)) {
    return [];
  }

  // Count clicks per link
  const clickCounts = new Map<string, number>();
  for (const event of clickEvents) {
    const record = event as Record<string, unknown>;
    const linkId = record.link_id as string;
    clickCounts.set(linkId, (clickCounts.get(linkId) ?? 0) + 1);
  }

  // Get top 10 link IDs
  const topLinkIds = Array.from(clickCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  if (topLinkIds.length === 0) {
    return [];
  }

  // Fetch link details
  const linkIds = topLinkIds.map(([id]) => id);
  const { data: linksData } = await db
    .from('links')
    .select('id, title, url')
    .in('id', linkIds);

  const linksMap = new Map<string, { title: string; url: string | null }>();
  if (linksData && Array.isArray(linksData)) {
    for (const link of linksData) {
      const record = link as Record<string, unknown>;
      linksMap.set(record.id as string, {
        title: record.title as string,
        url: (record.url as string | null) ?? null,
      });
    }
  }

  return topLinkIds.map(([linkId, clicks]) => {
    const linkInfo = linksMap.get(linkId);
    return {
      link_id: linkId,
      title: linkInfo?.title ?? 'Unknown Link',
      url: linkInfo?.url ?? null,
      clicks,
    };
  });
}

/**
 * Get traffic sources grouped by referrer domain.
 */
export async function getTrafficSources(
  profileId: string,
  days: number
): Promise<TrafficSourceEntry[]> {
  const db = await createUntypedClient();
  const dateFrom = getDateFrom(days);

  const { data: events } = await db
    .from('analytics_events')
    .select('referrer')
    .eq('profile_id', profileId)
    .eq('event_type', 'page_view')
    .gte('created_at', dateFrom);

  if (!events || !Array.isArray(events)) {
    return [];
  }

  const sourceCounts = new Map<string, number>();
  for (const event of events) {
    const record = event as Record<string, unknown>;
    const referrer = record.referrer as string | null;

    let source = 'Direct';
    if (referrer) {
      try {
        const url = new URL(referrer);
        source = url.hostname;
      } catch {
        source = 'Other';
      }
    }

    sourceCounts.set(source, (sourceCounts.get(source) ?? 0) + 1);
  }

  return Array.from(sourceCounts.entries())
    .map(([source, count]) => ({ source, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Get device breakdown (mobile/tablet/desktop).
 */
export async function getDeviceBreakdown(
  profileId: string,
  days: number
): Promise<DeviceBreakdownEntry[]> {
  const db = await createUntypedClient();
  const dateFrom = getDateFrom(days);

  const { data: events } = await db
    .from('analytics_events')
    .select('device_type')
    .eq('profile_id', profileId)
    .eq('event_type', 'page_view')
    .gte('created_at', dateFrom);

  if (!events || !Array.isArray(events)) {
    return [];
  }

  const deviceCounts = new Map<string, number>();
  for (const event of events) {
    const record = event as Record<string, unknown>;
    const deviceType = (record.device_type as string | null) ?? 'unknown';
    deviceCounts.set(deviceType, (deviceCounts.get(deviceType) ?? 0) + 1);
  }

  return Array.from(deviceCounts.entries())
    .map(([device, count]) => ({ device, count }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Get summary statistics for a profile.
 */
export async function getAnalyticsSummary(
  profileId: string,
  days: number
): Promise<AnalyticsSummary> {
  const db = await createUntypedClient();
  const dateFrom = getDateFrom(days);

  const { data: events } = await db
    .from('analytics_events')
    .select('event_type, session_id, created_at')
    .eq('profile_id', profileId)
    .gte('created_at', dateFrom);

  if (!events || !Array.isArray(events)) {
    return { totalViews: 0, totalClicks: 0, uniqueVisitors: 0, clickRate: 0 };
  }

  let totalViews = 0;
  let totalClicks = 0;
  const uniqueDates = new Set<string>();

  for (const event of events) {
    const record = event as Record<string, unknown>;
    const eventType = record.event_type as string;
    const createdAt = record.created_at as string;

    if (eventType === 'page_view') {
      totalViews += 1;
      // Approximate unique visitors by unique date-hour combinations
      const dateHour = createdAt.substring(0, 13);
      uniqueDates.add(dateHour);
    } else if (eventType === 'link_click') {
      totalClicks += 1;
    }
  }

  // Rough approximation: unique visitors ~ unique date-hour buckets
  // This is intentionally simple for MVP. A proper implementation would use
  // session IDs or IP-based counting.
  const uniqueVisitors = Math.max(uniqueDates.size, totalViews > 0 ? 1 : 0);
  const clickRate = totalViews > 0 ? (totalClicks / totalViews) * 100 : 0;

  return {
    totalViews,
    totalClicks,
    uniqueVisitors,
    clickRate: Math.round(clickRate * 100) / 100,
  };
}

/**
 * Get geographic data grouped by country for a given profile.
 */
export async function getGeographicData(
  profileId: string,
  startDate: Date,
  endDate: Date
): Promise<GeographicData[]> {
  const db = await createUntypedClient();

  const { data: events } = await db
    .from('analytics_events')
    .select('country')
    .eq('profile_id', profileId)
    .gte('created_at', startDate.toISOString())
    .lte('created_at', endDate.toISOString());

  if (!events || !Array.isArray(events)) {
    return [];
  }

  const countryCounts = new Map<string, number>();
  for (const event of events) {
    const record = event as Record<string, unknown>;
    const country = (record.country as string | null) ?? 'Unknown';
    countryCounts.set(country, (countryCounts.get(country) ?? 0) + 1);
  }

  const total = Array.from(countryCounts.values()).reduce((sum, c) => sum + c, 0);

  return Array.from(countryCounts.entries())
    .map(([country, count]) => ({
      country,
      count,
      percentage: total > 0 ? Math.round((count / total) * 10000) / 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);
}
