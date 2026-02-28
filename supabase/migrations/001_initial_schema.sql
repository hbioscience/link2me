-- 001_initial_schema.sql
-- Link2Me Initial Database Schema

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================
-- ENUM Types
-- ============================================
CREATE TYPE user_plan AS ENUM ('free', 'pro', 'business');
CREATE TYPE subscription_status AS ENUM ('active', 'past_due', 'canceled', 'incomplete', 'trialing');
CREATE TYPE link_type AS ENUM ('url', 'social', 'email', 'phone', 'location', 'file', 'header');
CREATE TYPE event_type AS ENUM ('page_view', 'link_click', 'cta_click');
CREATE TYPE device_type AS ENUM ('mobile', 'tablet', 'desktop');
CREATE TYPE theme_category AS ENUM ('minimal', 'bold', 'artistic', 'corporate', 'dark', 'colorful');

-- ============================================
-- Themes (must be created before profiles due to FK)
-- ============================================
CREATE TABLE public.themes (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            TEXT NOT NULL,
    slug            TEXT NOT NULL UNIQUE,
    category        theme_category NOT NULL DEFAULT 'minimal',
    config          JSONB NOT NULL DEFAULT '{}'::jsonb,
    preview_url     TEXT,
    is_premium      BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order      INTEGER NOT NULL DEFAULT 0,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_themes_category ON public.themes(category);
CREATE INDEX idx_themes_premium ON public.themes(is_premium);

-- ============================================
-- Users (extends Supabase auth.users)
-- ============================================
CREATE TABLE public.users (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email           TEXT NOT NULL,
    full_name       TEXT,
    avatar_url      TEXT,
    plan            user_plan NOT NULL DEFAULT 'free',
    onboarding_done BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================
-- Profiles
-- ============================================
CREATE TABLE public.profiles (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    slug            TEXT NOT NULL UNIQUE,
    title           TEXT NOT NULL DEFAULT '',
    bio             TEXT DEFAULT '',
    avatar_url      TEXT,
    theme_id        UUID REFERENCES public.themes(id),
    theme_config    JSONB NOT NULL DEFAULT '{}'::jsonb,
    seo_title       TEXT,
    seo_description TEXT,
    og_image_url    TEXT,
    is_published    BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT slug_format CHECK (slug ~ '^[a-z0-9]([a-z0-9\-]{0,28}[a-z0-9])?$'),
    CONSTRAINT slug_min_length CHECK (char_length(slug) >= 3),
    CONSTRAINT bio_max_length CHECK (char_length(bio) <= 500)
);

CREATE INDEX idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX idx_profiles_slug ON public.profiles(slug);

-- ============================================
-- Links
-- ============================================
CREATE TABLE public.links (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title           TEXT NOT NULL DEFAULT '',
    url             TEXT,
    icon            TEXT,
    thumbnail_url   TEXT,
    position        INTEGER NOT NULL DEFAULT 0,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    click_count     BIGINT NOT NULL DEFAULT 0,
    link_type       link_type NOT NULL DEFAULT 'url',
    schedule_start  TIMESTAMPTZ,
    schedule_end    TIMESTAMPTZ,
    metadata        JSONB DEFAULT '{}'::jsonb,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT title_max_length CHECK (char_length(title) <= 200),
    CONSTRAINT url_max_length CHECK (char_length(url) <= 2000)
);

CREATE INDEX idx_links_profile_id ON public.links(profile_id);
CREATE INDEX idx_links_position ON public.links(profile_id, position);

-- ============================================
-- Analytics Events
-- ============================================
CREATE TABLE public.analytics_events (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    profile_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    link_id         UUID REFERENCES public.links(id) ON DELETE SET NULL,
    event_type      event_type NOT NULL,
    referrer        TEXT,
    country         TEXT,
    city            TEXT,
    device_type     device_type,
    browser         TEXT,
    os              TEXT,
    utm_source      TEXT,
    utm_medium      TEXT,
    utm_campaign    TEXT,
    session_id      TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_analytics_profile_time
    ON public.analytics_events(profile_id, created_at DESC);
CREATE INDEX idx_analytics_link_time
    ON public.analytics_events(link_id, created_at DESC)
    WHERE link_id IS NOT NULL;
CREATE INDEX idx_analytics_type
    ON public.analytics_events(event_type, created_at DESC);

-- ============================================
-- Subscriptions
-- ============================================
CREATE TABLE public.subscriptions (
    id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id                 UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    stripe_customer_id      TEXT NOT NULL,
    stripe_subscription_id  TEXT UNIQUE,
    plan                    user_plan NOT NULL DEFAULT 'free',
    status                  subscription_status NOT NULL DEFAULT 'active',
    current_period_start    TIMESTAMPTZ,
    current_period_end      TIMESTAMPTZ,
    cancel_at_period_end    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at              TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_subscriptions_user ON public.subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe ON public.subscriptions(stripe_customer_id);

-- ============================================
-- Reserved Slugs
-- ============================================
CREATE TABLE public.reserved_slugs (
    slug TEXT PRIMARY KEY
);

INSERT INTO public.reserved_slugs (slug) VALUES
    ('admin'), ('api'), ('app'), ('auth'), ('blog'), ('dashboard'),
    ('docs'), ('help'), ('login'), ('pricing'), ('settings'), ('signup'),
    ('support'), ('terms'), ('privacy'), ('about'), ('contact'),
    ('status'), ('link2me'), ('www'), ('mail'), ('ftp');
