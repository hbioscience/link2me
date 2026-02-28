export type LinkType = 'url' | 'social' | 'email' | 'phone' | 'location' | 'file' | 'header';

export interface Link {
  id: string;
  profile_id: string;
  title: string;
  url: string | null;
  icon: string | null;
  thumbnail_url: string | null;
  position: number;
  is_active: boolean;
  click_count: number;
  link_type: LinkType;
  schedule_start: string | null;
  schedule_end: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}
