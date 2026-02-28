export type EventType = 'page_view' | 'link_click' | 'cta_click';
export type DeviceType = 'mobile' | 'tablet' | 'desktop';

export interface AnalyticsEvent {
  id: string;
  profile_id: string;
  link_id: string | null;
  event_type: EventType;
  referrer: string | null;
  country: string | null;
  city: string | null;
  device_type: DeviceType | null;
  browser: string | null;
  os: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  session_id: string | null;
  created_at: string;
}
