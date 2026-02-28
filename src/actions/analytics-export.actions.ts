'use server';

import { createClient } from '@/lib/supabase/server';
import { createUntypedClient } from '@/lib/supabase/db';

interface ExportResult {
  success: boolean;
  csv?: string;
  error?: string;
}

export async function exportAnalyticsCSV(
  profileId: string,
  startDate: string,
  endDate: string
): Promise<ExportResult> {
  const supabase = await createClient();
  const db = await createUntypedClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: 'Not authenticated' };
  }

  // Verify profile ownership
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

  // Fetch analytics events for the date range
  const { data: events, error: fetchError } = await db
    .from('analytics_events')
    .select('created_at, event_type, link_id, referrer, country, device_type, browser')
    .eq('profile_id', profileId)
    .gte('created_at', new Date(startDate).toISOString())
    .lte('created_at', new Date(endDate + 'T23:59:59').toISOString())
    .order('created_at', { ascending: true });

  if (fetchError) {
    return { success: false, error: 'Failed to fetch analytics data' };
  }

  if (!events || !Array.isArray(events) || events.length === 0) {
    return { success: false, error: 'No data found for the selected date range' };
  }

  // Build CSV
  const headers = ['date', 'event_type', 'link_id', 'referrer', 'country', 'device_type', 'browser'];
  const rows = events.map((event) => {
    const record = event as Record<string, unknown>;
    return headers
      .map((header) => {
        const value = record[header === 'date' ? 'created_at' : header];
        const strValue = value == null ? '' : String(value);
        // Escape CSV: wrap in quotes if it contains comma, quote, or newline
        if (strValue.includes(',') || strValue.includes('"') || strValue.includes('\n')) {
          return `"${strValue.replace(/"/g, '""')}"`;
        }
        return strValue;
      })
      .join(',');
  });

  const csv = [headers.join(','), ...rows].join('\n');

  return { success: true, csv };
}
