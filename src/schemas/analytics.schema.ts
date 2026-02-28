import { z } from 'zod/v4';

/**
 * Zod schema for analytics event tracking payload.
 * Validates data sent to the analytics tracking endpoint.
 */
export const analyticsTrackSchema = z.object({
  profile_id: z.string().uuid('Invalid profile ID'),
  event_type: z.enum(['page_view', 'link_click', 'cta_click'], {
    message: 'Invalid event type',
  }),
  link_id: z.string().uuid('Invalid link ID').nullish(),
  referrer: z.string().max(2000).nullish(),
  utm_source: z.string().max(200).nullish(),
  utm_medium: z.string().max(200).nullish(),
  utm_campaign: z.string().max(200).nullish(),
});

export type AnalyticsTrackInput = z.infer<typeof analyticsTrackSchema>;

/**
 * Schema for analytics query parameters (date range, filters).
 */
export const analyticsQuerySchema = z.object({
  profile_id: z.string().uuid('Invalid profile ID'),
  start_date: z.string().date('Invalid start date'),
  end_date: z.string().date('Invalid end date'),
  event_type: z
    .enum(['page_view', 'link_click', 'cta_click'])
    .optional(),
});

export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
