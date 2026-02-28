export interface Profile {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  bio: string;
  avatar_url: string | null;
  theme_id: string | null;
  theme_config: Record<string, unknown>;
  seo_title: string | null;
  seo_description: string | null;
  og_image_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}
