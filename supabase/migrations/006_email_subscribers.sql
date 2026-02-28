-- 006_email_subscribers.sql
-- Email subscriber collection for profiles

CREATE TABLE public.email_subscribers (
    id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
    profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    email text NOT NULL,
    subscribed_at timestamptz DEFAULT now() NOT NULL,
    source text DEFAULT 'profile_page'
);

-- Unique constraint: one email per profile
ALTER TABLE public.email_subscribers
    ADD CONSTRAINT email_subscribers_profile_email_unique
    UNIQUE (profile_id, email);

-- Index for fast lookups by profile
CREATE INDEX idx_email_subscribers_profile_id
    ON public.email_subscribers(profile_id);

-- Enable RLS
ALTER TABLE public.email_subscribers ENABLE ROW LEVEL SECURITY;

-- Anyone can subscribe (public insert)
CREATE POLICY "Anyone can subscribe to a profile"
    ON public.email_subscribers FOR INSERT
    WITH CHECK (TRUE);

-- Profile owner can view their subscribers
CREATE POLICY "Profile owners can view their subscribers"
    ON public.email_subscribers FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = email_subscribers.profile_id
            AND profiles.user_id = auth.uid()
        )
    );

-- Profile owner can delete subscribers
CREATE POLICY "Profile owners can delete their subscribers"
    ON public.email_subscribers FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = email_subscribers.profile_id
            AND profiles.user_id = auth.uid()
        )
    );
