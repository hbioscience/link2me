-- 002_rls_policies.sql
-- Row Level Security policies for all tables

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- ── Users ──
CREATE POLICY "Users can view own data"
    ON public.users FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own data"
    ON public.users FOR UPDATE
    USING (auth.uid() = id);

-- ── Profiles ──
CREATE POLICY "Public profiles are viewable by everyone"
    ON public.profiles FOR SELECT
    USING (is_published = TRUE);

CREATE POLICY "Users can CRUD own profiles"
    ON public.profiles FOR ALL
    USING (auth.uid() = user_id);

-- ── Links ──
CREATE POLICY "Links on public profiles are viewable"
    ON public.links FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = links.profile_id
            AND profiles.is_published = TRUE
        )
    );

CREATE POLICY "Users can CRUD own links"
    ON public.links FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = links.profile_id
            AND profiles.user_id = auth.uid()
        )
    );

-- ── Themes ──
CREATE POLICY "Active themes are viewable by everyone"
    ON public.themes FOR SELECT
    USING (is_active = TRUE);

-- ── Analytics Events ──
CREATE POLICY "Anyone can insert analytics events"
    ON public.analytics_events FOR INSERT
    WITH CHECK (TRUE);

CREATE POLICY "Users can view own profile analytics"
    ON public.analytics_events FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE profiles.id = analytics_events.profile_id
            AND profiles.user_id = auth.uid()
        )
    );

-- ── Subscriptions ──
CREATE POLICY "Users can view own subscription"
    ON public.subscriptions FOR SELECT
    USING (auth.uid() = user_id);
