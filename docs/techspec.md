# Link2Me — Technical Specification (TechSpec)

**Aligned with PRD v1.0**

| Field | Detail |
|---|---|
| Version | 1.0 |
| Date | February 28, 2026 |
| Status | Draft — Awaiting Approval |
| Classification | Internal / Confidential |
| Author | HATHAI — AI Strategic Partner |
| Reference | Link2Me PRD v1.0 |

---

## Table of Contents

1. [Overview & Scope](#1-overview--scope)
2. [System Architecture](#2-system-architecture)
3. [Technology Stack Detail](#3-technology-stack-detail)
4. [Project Structure](#4-project-structure)
5. [Database Schema](#5-database-schema)
6. [Authentication & Authorization](#6-authentication--authorization)
7. [API Design](#7-api-design)
8. [Frontend Architecture](#8-frontend-architecture)
9. [Public Profile Rendering](#9-public-profile-rendering)
10. [Theme Engine](#10-theme-engine)
11. [Analytics System](#11-analytics-system)
12. [Payment & Subscription](#12-payment--subscription)
13. [File Storage & Media](#13-file-storage--media)
14. [Performance & Optimization](#14-performance--optimization)
15. [Security Specification](#15-security-specification)
16. [Testing Strategy](#16-testing-strategy)
17. [DevOps & Deployment](#17-devops--deployment)
18. [Monitoring & Observability](#18-monitoring--observability)
19. [Third-Party Integrations](#19-third-party-integrations)
20. [Environment Configuration](#20-environment-configuration)
21. [Development Standards](#21-development-standards)
22. [Appendix](#22-appendix)

---

## 1. Overview & Scope

### 1.1 Purpose

This Technical Specification translates the Link2Me PRD v1.0 into actionable engineering requirements. It defines the system architecture, database schema, API contracts, frontend patterns, and infrastructure needed to build a production-grade link-in-bio SaaS platform.

### 1.2 Scope Boundary

**In Scope (MVP — Phase 1):**
- User authentication (email + OAuth)
- Profile builder with drag-and-drop link management
- Theme system with 10 free themes + real-time preview
- Public profile page with SSG/ISR
- Basic analytics (page views, link clicks, 7-day retention)
- Stripe subscription integration (Free + Pro tiers)
- Mobile-responsive design across all views

**Out of Scope (Phase 2+):**
- Custom domain support
- A/B testing engine
- Team collaboration
- API access / white-label
- Mobile native app
- AI-powered features

### 1.3 Design Principles

| Principle | Implementation |
|---|---|
| Edge-First | Public pages via SSG + Vercel Edge CDN |
| Mobile-First | All layouts designed for 375px viewport first |
| Type-Safe | TypeScript strict mode across entire codebase |
| Server-First | React Server Components by default, client only when needed |
| Accessible | WCAG 2.1 AA compliance minimum |
| Secure by Default | Supabase RLS on every table, CSRF tokens, CSP headers |

---

## 2. System Architecture

### 2.1 High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENTS                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │  Browser  │  │  Mobile  │  │  API Consumers (v2)  │  │
│  └────┬─────┘  └────┬─────┘  └──────────┬───────────┘  │
└───────┼──────────────┼──────────────────┼───────────────┘
        │              │                  │
        ▼              ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                   VERCEL EDGE NETWORK                   │
│  ┌─────────────────────────────────────────────────┐    │
│  │  Edge CDN (Static Assets + SSG Pages)           │    │
│  │  Edge Middleware (Auth, Redirects, A/B)          │    │
│  │  Edge Functions (Analytics Ingestion)            │    │
│  └─────────────────────────────────────────────────┘    │
└───────────────────────┬─────────────────────────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────┐
│                 NEXT.JS APPLICATION                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  App Router   │  │  API Routes  │  │  Server      │  │
│  │  (Pages)      │  │  (/api/*)    │  │  Actions     │  │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  │
└─────────┼────────────────┼──────────────────┼───────────┘
          │                │                  │
          ▼                ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                     SUPABASE                            │
│  ┌──────────┐  ┌──────────┐  ┌───────┐  ┌───────────┐  │
│  │   Auth   │  │ PostgreSQL│  │Storage│  │ Realtime  │  │
│  │  (GoTrue)│  │  (+ RLS) │  │ (S3)  │  │(WebSocket)│  │
│  └──────────┘  └──────────┘  └───────┘  └───────────┘  │
└─────────────────────────────────────────────────────────┘
          │                │                  │
          ▼                ▼                  ▼
┌─────────────────────────────────────────────────────────┐
│                  EXTERNAL SERVICES                      │
│  ┌────────┐  ┌────────┐  ┌─────────┐  ┌─────────────┐  │
│  │ Stripe │  │ Resend │  │ Sentry  │  │  Plausible  │  │
│  └────────┘  └────────┘  └─────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### 2.2 Request Flow — Public Profile Page

```
Visitor → Vercel Edge CDN
  ├─ Cache HIT → Return cached HTML (< 50ms)
  └─ Cache MISS → Next.js SSG/ISR
       ├─ Fetch profile data from Supabase
       ├─ Render HTML with theme
       ├─ Cache at edge (revalidate: 60s)
       └─ Return HTML + fire analytics event via Edge Function
```

### 2.3 Request Flow — Dashboard (Authenticated)

```
User → Vercel Edge Middleware
  ├─ Check auth cookie (Supabase session)
  ├─ No session → Redirect to /login
  └─ Valid session → Next.js App Router
       ├─ React Server Components fetch data
       ├─ Client Components for interactivity
       └─ Server Actions for mutations
```

---

## 3. Technology Stack Detail

### 3.1 Core Stack

| Technology | Version | Purpose | License |
|---|---|---|---|
| Next.js | 14.x+ | Full-stack React framework | MIT |
| React | 18.x+ | UI library | MIT |
| TypeScript | 5.x+ | Type safety | Apache-2.0 |
| Tailwind CSS | 3.4+ | Utility-first styling | MIT |
| Framer Motion | 11.x+ | Animation library | MIT |
| Supabase | Latest | Backend-as-a-Service | Apache-2.0 |
| PostgreSQL | 15+ (via Supabase) | Primary database | PostgreSQL License |

### 3.2 Key Libraries

| Library | Purpose | Justification |
|---|---|---|
| `@supabase/ssr` | Supabase auth with SSR | Official SSR integration for Next.js |
| `@hello-pangea/dnd` | Drag-and-drop | Fork of react-beautiful-dnd, actively maintained |
| `zustand` | Client state management | Lightweight, TypeScript-first, no boilerplate |
| `zod` | Schema validation | Runtime validation + TypeScript inference |
| `react-hook-form` | Form management | Performance-focused, minimal re-renders |
| `date-fns` | Date utilities | Tree-shakable, immutable |
| `sharp` | Image processing | Server-side image optimization |
| `stripe` | Payment SDK | Official Stripe Node.js library |
| `resend` | Email SDK | Modern email API |
| `@sentry/nextjs` | Error tracking | Next.js-specific integration |
| `lucide-react` | Icons | Consistent, tree-shakable icon set |
| `recharts` | Chart library | React-native charts for analytics dashboard |
| `nanoid` | ID generation | URL-friendly unique IDs |

### 3.3 Development Tools

| Tool | Purpose |
|---|---|
| ESLint | Code linting (next/core-web-vitals + custom rules) |
| Prettier | Code formatting |
| Husky + lint-staged | Pre-commit hooks |
| Vitest | Unit/integration testing |
| Playwright | E2E testing |
| Storybook | Component development & documentation |
| GitHub Actions | CI/CD pipeline |
| Turborepo (optional) | Monorepo management if splitting packages |

---

## 4. Project Structure

```
link2me/
├── .github/
│   └── workflows/
│       ├── ci.yml                  # Lint, test, type-check
│       └── deploy.yml              # Vercel deployment
├── public/
│   ├── fonts/                      # Self-hosted fonts
│   ├── images/                     # Static images
│   └── favicon.ico
├── src/
│   ├── app/                        # Next.js App Router
│   │   ├── (auth)/                 # Auth group (no layout nesting)
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── signup/
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx          # Minimal auth layout
│   │   ├── (dashboard)/            # Dashboard group (protected)
│   │   │   ├── dashboard/
│   │   │   │   └── page.tsx        # Overview
│   │   │   ├── links/
│   │   │   │   └── page.tsx        # Link management
│   │   │   ├── appearance/
│   │   │   │   └── page.tsx        # Theme & design
│   │   │   ├── analytics/
│   │   │   │   └── page.tsx        # Analytics dashboard
│   │   │   ├── settings/
│   │   │   │   └── page.tsx        # Account settings
│   │   │   └── layout.tsx          # Dashboard layout (sidebar + nav)
│   │   ├── [slug]/                 # Public profile pages (SSG/ISR)
│   │   │   └── page.tsx
│   │   ├── api/
│   │   │   ├── webhooks/
│   │   │   │   └── stripe/
│   │   │   │       └── route.ts    # Stripe webhook handler
│   │   │   └── analytics/
│   │   │       └── track/
│   │   │           └── route.ts    # Analytics ingestion endpoint
│   │   ├── layout.tsx              # Root layout
│   │   ├── page.tsx                # Landing page
│   │   └── not-found.tsx           # 404 page
│   ├── components/
│   │   ├── ui/                     # Primitive UI components
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── modal.tsx
│   │   │   ├── dropdown.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── skeleton.tsx
│   │   │   └── ...
│   │   ├── dashboard/              # Dashboard-specific components
│   │   │   ├── sidebar.tsx
│   │   │   ├── link-editor.tsx
│   │   │   ├── link-card.tsx
│   │   │   ├── drag-drop-list.tsx
│   │   │   ├── theme-picker.tsx
│   │   │   ├── analytics-chart.tsx
│   │   │   └── phone-preview.tsx
│   │   ├── profile/                # Public profile components
│   │   │   ├── profile-page.tsx
│   │   │   ├── link-button.tsx
│   │   │   ├── social-icons.tsx
│   │   │   ├── avatar.tsx
│   │   │   └── animated-bg.tsx
│   │   └── marketing/              # Landing page components
│   │       ├── hero.tsx
│   │       ├── features.tsx
│   │       ├── pricing.tsx
│   │       └── footer.tsx
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts           # Browser client
│   │   │   ├── server.ts           # Server client (RSC)
│   │   │   ├── middleware.ts        # Middleware client
│   │   │   └── admin.ts            # Service role client (webhooks)
│   │   ├── stripe/
│   │   │   ├── client.ts           # Stripe instance
│   │   │   ├── prices.ts           # Price IDs config
│   │   │   └── webhooks.ts         # Webhook handler logic
│   │   ├── analytics/
│   │   │   ├── tracker.ts          # Client-side tracking
│   │   │   └── aggregator.ts       # Server-side aggregation queries
│   │   └── utils/
│   │       ├── cn.ts               # Tailwind class merge utility
│   │       ├── slug.ts             # Slug generation/validation
│   │       ├── url.ts              # URL validation helpers
│   │       └── constants.ts        # App-wide constants
│   ├── hooks/
│   │   ├── use-profile.ts          # Profile CRUD operations
│   │   ├── use-links.ts            # Link management
│   │   ├── use-theme.ts            # Theme state & preview
│   │   ├── use-analytics.ts        # Analytics data fetching
│   │   ├── use-subscription.ts     # Subscription status
│   │   └── use-media-upload.ts     # File upload logic
│   ├── stores/
│   │   ├── editor-store.ts         # Link editor state (Zustand)
│   │   ├── theme-store.ts          # Theme customization state
│   │   └── ui-store.ts             # UI state (modals, toasts)
│   ├── types/
│   │   ├── database.ts             # Supabase generated types
│   │   ├── profile.ts              # Profile-related types
│   │   ├── link.ts                 # Link-related types
│   │   ├── theme.ts                # Theme config types
│   │   ├── analytics.ts            # Analytics event types
│   │   └── api.ts                  # API request/response types
│   ├── schemas/
│   │   ├── profile.schema.ts       # Zod: profile validation
│   │   ├── link.schema.ts          # Zod: link validation
│   │   ├── auth.schema.ts          # Zod: auth form validation
│   │   └── theme.schema.ts         # Zod: theme config validation
│   ├── actions/
│   │   ├── profile.actions.ts      # Server Actions: profile CRUD
│   │   ├── link.actions.ts         # Server Actions: link CRUD
│   │   ├── theme.actions.ts        # Server Actions: theme operations
│   │   └── auth.actions.ts         # Server Actions: auth operations
│   ├── themes/
│   │   ├── registry.ts             # Theme registry & metadata
│   │   ├── default-themes.ts       # Built-in theme configs
│   │   └── theme-renderer.ts       # Theme → CSS variable mapper
│   └── middleware.ts               # Next.js middleware (auth + redirects)
├── supabase/
│   ├── migrations/                 # Database migrations
│   │   ├── 001_initial_schema.sql
│   │   ├── 002_rls_policies.sql
│   │   ├── 003_functions.sql
│   │   └── 004_seed_themes.sql
│   ├── seed.sql                    # Development seed data
│   └── config.toml                 # Supabase local config
├── tests/
│   ├── unit/                       # Vitest unit tests
│   ├── integration/                # API integration tests
│   └── e2e/                        # Playwright E2E tests
├── .env.local.example              # Environment variables template
├── next.config.js                  # Next.js configuration
├── tailwind.config.ts              # Tailwind configuration
├── tsconfig.json                   # TypeScript configuration
├── vitest.config.ts                # Vitest configuration
├── playwright.config.ts            # Playwright configuration
├── package.json
├── CLAUDE.md                       # Claude Code instructions
└── README.md
```

---

## 5. Database Schema

### 5.1 Entity Relationship Diagram

```
┌──────────────┐    1:N    ┌──────────────┐    1:N    ┌──────────────┐
│    users      │─────────▶│   profiles    │─────────▶│    links      │
│              │          │              │          │              │
│ id (uuid)    │          │ id (uuid)    │          │ id (uuid)    │
│ email        │          │ user_id (fk) │          │ profile_id   │
│ full_name    │          │ slug         │          │ title        │
│ avatar_url   │          │ title        │          │ url          │
│ plan         │          │ bio          │          │ icon         │
│ created_at   │          │ theme_id     │          │ thumbnail_url│
│ updated_at   │          │ theme_config │          │ position     │
└──────┬───────┘          │ seo_title    │          │ is_active    │
       │                  │ seo_desc     │          │ click_count  │
       │                  │ og_image_url │          │ link_type    │
       │                  │ is_published │          │ schedule_start│
       │                  │ created_at   │          │ schedule_end │
       │                  │ updated_at   │          │ created_at   │
       │                  └──────┬───────┘          │ updated_at   │
       │                         │                  └──────────────┘
       │                         │
       │                         │ 1:N
       │                         ▼
       │                  ┌──────────────────┐
       │                  │ analytics_events  │
       │                  │                  │
       │                  │ id (uuid)        │
       │                  │ profile_id (fk)  │
       │                  │ link_id (fk/null)│
       │                  │ event_type       │
       │                  │ referrer         │
       │                  │ country          │
       │                  │ city             │
       │                  │ device_type      │
       │                  │ browser          │
       │                  │ os               │
       │                  │ utm_source       │
       │                  │ utm_medium       │
       │                  │ created_at       │
       │                  └──────────────────┘
       │
       │ 1:1
       ▼
┌──────────────────┐         ┌──────────────┐
│  subscriptions    │         │    themes     │
│                  │         │              │
│ id (uuid)        │         │ id (uuid)    │
│ user_id (fk)     │         │ name         │
│ stripe_customer_id│        │ slug         │
│ stripe_sub_id    │         │ category     │
│ plan             │         │ config (json)│
│ status           │         │ preview_url  │
│ current_period_start│      │ is_premium   │
│ current_period_end│        │ is_active    │
│ cancel_at_period_end│      │ sort_order   │
│ created_at       │         │ created_at   │
│ updated_at       │         └──────────────┘
└──────────────────┘
```

### 5.2 SQL Migration — Initial Schema

```sql
-- 001_initial_schema.sql

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- For fuzzy search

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
-- Themes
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

-- Partitioned index for time-range queries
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
-- Reserved Slugs (prevent username conflicts)
-- ============================================
CREATE TABLE public.reserved_slugs (
    slug TEXT PRIMARY KEY
);

INSERT INTO public.reserved_slugs (slug) VALUES
    ('admin'), ('api'), ('app'), ('auth'), ('blog'), ('dashboard'),
    ('docs'), ('help'), ('login'), ('pricing'), ('settings'), ('signup'),
    ('support'), ('terms'), ('privacy'), ('about'), ('contact'),
    ('status'), ('link2me'), ('www'), ('mail'), ('ftp');

-- ============================================
-- Functions & Triggers
-- ============================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER profiles_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER links_updated_at
    BEFORE UPDATE ON public.links
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER subscriptions_updated_at
    BEFORE UPDATE ON public.subscriptions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- Create user profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
        COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Increment link click count (atomic)
CREATE OR REPLACE FUNCTION increment_click_count(target_link_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.links
    SET click_count = click_count + 1
    WHERE id = target_link_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Enforce free plan profile limit (1 profile)
CREATE OR REPLACE FUNCTION check_profile_limit()
RETURNS TRIGGER AS $$
DECLARE
    user_plan_val user_plan;
    profile_count INTEGER;
BEGIN
    SELECT plan INTO user_plan_val FROM public.users WHERE id = NEW.user_id;
    SELECT COUNT(*) INTO profile_count FROM public.profiles WHERE user_id = NEW.user_id;

    IF user_plan_val = 'free' AND profile_count >= 1 THEN
        RAISE EXCEPTION 'Free plan allows only 1 profile. Upgrade to Pro for more.';
    END IF;

    IF user_plan_val = 'pro' AND profile_count >= 5 THEN
        RAISE EXCEPTION 'Pro plan allows up to 5 profiles. Upgrade to Business for more.';
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER enforce_profile_limit
    BEFORE INSERT ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION check_profile_limit();

-- Check slug availability (including reserved)
CREATE OR REPLACE FUNCTION is_slug_available(check_slug TEXT)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN NOT EXISTS (
        SELECT 1 FROM public.profiles WHERE slug = check_slug
    ) AND NOT EXISTS (
        SELECT 1 FROM public.reserved_slugs WHERE slug = check_slug
    );
END;
$$ LANGUAGE plpgsql;
```

### 5.3 Row-Level Security Policies

```sql
-- 002_rls_policies.sql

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
```

---

## 6. Authentication & Authorization

### 6.1 Auth Flow

```
┌─────────┐     ┌──────────────┐     ┌──────────────┐
│  Client  │────▶│ Supabase Auth│────▶│  PostgreSQL   │
│          │◀────│   (GoTrue)   │◀────│  (users tbl)  │
└─────────┘     └──────────────┘     └──────────────┘

Supported Methods:
├── Email + Password (magic link optional)
├── Google OAuth 2.0
├── GitHub OAuth 2.0
└── Twitter/X OAuth 2.0 (Phase 2)
```

### 6.2 Session Management

| Aspect | Implementation |
|---|---|
| Token Storage | HTTP-only cookies via `@supabase/ssr` |
| Token Refresh | Automatic via Supabase middleware |
| Session Duration | 1 hour access token, 7-day refresh token |
| CSRF Protection | Supabase PKCE flow + SameSite cookies |

### 6.3 Authorization Matrix

| Resource | Free | Pro | Business | Admin |
|---|---|---|---|---|
| Create Profile | 1 max | 5 max | 20 max | Unlimited |
| Links per Profile | 10 | Unlimited | Unlimited | Unlimited |
| Premium Themes | No | Yes | Yes | Yes |
| Analytics History | 7 days | 90 days | Unlimited | Unlimited |
| Custom Domain | No | Yes | Yes | Yes |
| Team Members | 0 | 0 | 5 | Unlimited |
| API Access | No | No | Yes | Yes |

### 6.4 Middleware Implementation

```typescript
// src/middleware.ts (pseudo-code structure)

const publicRoutes = ['/', '/login', '/signup', '/pricing', '/api/webhooks/*'];
const protectedRoutes = ['/dashboard/*', '/links/*', '/appearance/*', '/analytics/*', '/settings/*'];

// Flow:
// 1. Refresh session token if needed
// 2. Check if route is protected
// 3. Redirect to /login if no valid session
// 4. Redirect to /dashboard if authenticated user visits /login
// 5. Pass through for public routes and [slug] pages
```

---

## 7. API Design

### 7.1 API Strategy

Link2Me uses a hybrid approach:
- **Server Actions** (primary) — For all authenticated mutations from dashboard
- **API Routes** — For webhooks, analytics ingestion, and future public API
- **Supabase Client** — For real-time subscriptions and direct queries in Server Components

### 7.2 Server Actions Specification

#### Profile Actions

| Action | Input | Output | Validation |
|---|---|---|---|
| `createProfile` | `{ slug, title, bio }` | `Profile` | Zod: slug format, uniqueness, reserved check |
| `updateProfile` | `{ id, title?, bio?, theme_config? }` | `Profile` | Zod: field constraints |
| `deleteProfile` | `{ id }` | `void` | Owner check |
| `checkSlugAvailability` | `{ slug }` | `boolean` | Format + DB check |

#### Link Actions

| Action | Input | Output | Validation |
|---|---|---|---|
| `createLink` | `{ profile_id, title, url, link_type }` | `Link` | Zod: URL format, plan limit |
| `updateLink` | `{ id, title?, url?, is_active? }` | `Link` | Owner check |
| `deleteLink` | `{ id }` | `void` | Owner check |
| `reorderLinks` | `{ profile_id, link_ids[] }` | `void` | Owner check, position update |

#### Theme Actions

| Action | Input | Output | Validation |
|---|---|---|---|
| `applyTheme` | `{ profile_id, theme_id }` | `Profile` | Premium check vs plan |
| `updateThemeConfig` | `{ profile_id, config }` | `Profile` | Zod: config schema |
| `getThemes` | `{ category?, is_premium? }` | `Theme[]` | — |

### 7.3 API Routes

#### POST `/api/analytics/track`

Public endpoint for analytics event ingestion.

```typescript
// Request
{
  "profile_id": "uuid",
  "link_id": "uuid | null",      // null for page_view
  "event_type": "page_view" | "link_click",
  "referrer": "string | null",
  "session_id": "string"         // Generated client-side (nanoid)
}

// Response
{ "ok": true }

// Rate Limit: 100 req/min per IP
// Geo data: Extracted from Vercel headers (x-vercel-ip-country, x-vercel-ip-city)
// Device data: Parsed from User-Agent
```

#### POST `/api/webhooks/stripe`

Stripe webhook handler for subscription lifecycle events.

```typescript
// Handled Events:
// - checkout.session.completed    → Create/activate subscription
// - customer.subscription.updated → Update plan/status
// - customer.subscription.deleted → Downgrade to free
// - invoice.payment_failed        → Mark as past_due

// Security: Verify stripe-signature header
// Idempotency: Check event.id hasn't been processed
```

---

## 8. Frontend Architecture

### 8.1 Component Architecture

```
Server Components (default)
├── Layouts (root, dashboard, auth)
├── Page components
├── Data-fetching wrappers
└── Static content

Client Components ('use client')
├── Interactive forms
├── Drag-and-drop
├── Theme live preview
├── Charts and graphs
├── Toast notifications
└── Modals and dropdowns
```

### 8.2 State Management Strategy

| State Type | Solution | Scope |
|---|---|---|
| Server State | React Server Components + Server Actions | Per-request |
| URL State | `nuqs` (type-safe URL search params) | Cross-page |
| Client UI State | Zustand stores | Component tree |
| Form State | react-hook-form + zod | Per-form |
| Optimistic Updates | `useOptimistic` hook | Per-mutation |

### 8.3 Key Pages & Layouts

#### Dashboard Layout

```
┌─────────────────────────────────────────────────┐
│  ┌───────┐  Link2Me        [avatar] [settings]  │
│  │sidebar│  ─────────────────────────────────── │
│  │       │                                      │
│  │ Links │  ┌─────────────────┐ ┌────────────┐  │
│  │ Look  │  │                 │ │  Live       │  │
│  │ Stats │  │  Editor Panel   │ │  Phone      │  │
│  │ ⚙️    │  │  (main content) │ │  Preview    │  │
│  │       │  │                 │ │             │  │
│  │       │  │                 │ │  ┌───────┐  │  │
│  │       │  │                 │ │  │iPhone │  │  │
│  │       │  │                 │ │  │frame  │  │  │
│  │       │  │                 │ │  └───────┘  │  │
│  │       │  └─────────────────┘ └────────────┘  │
│  └───────┘                                      │
└─────────────────────────────────────────────────┘

Responsive: Sidebar collapses to bottom tab bar on mobile
Preview: Hidden on mobile, accessible via toggle button
```

### 8.4 Animation Standards

| Element | Animation | Duration | Easing |
|---|---|---|---|
| Page transitions | Fade + slide up | 300ms | ease-out |
| Link reorder | Spring physics | 250ms | spring(1, 80, 10) |
| Theme change | Cross-fade | 400ms | ease-in-out |
| Button hover | Scale + shadow | 150ms | ease-out |
| Modal open | Scale from 0.95 + fade | 200ms | ease-out |
| Toast enter | Slide from right | 300ms | spring |
| Loading skeleton | Shimmer pulse | 1500ms loop | ease-in-out |

---

## 9. Public Profile Rendering

### 9.1 Rendering Strategy

```
SSG (Static Site Generation) + ISR (Incremental Static Regeneration)
│
├── Build time: Pre-render top 1000 profiles
├── On-demand: Generate new profiles on first request
├── Revalidation: 60 seconds (configurable)
└── Fallback: Loading skeleton while generating
```

### 9.2 Page Structure

```typescript
// src/app/[slug]/page.tsx (pseudo-code)

// Static params for pre-rendering popular profiles
export async function generateStaticParams() {
  // Top 1000 profiles by view count
}

// ISR configuration
export const revalidate = 60; // Revalidate every 60 seconds

// Metadata for SEO
export async function generateMetadata({ params }) {
  // Return title, description, OG image from profile data
}

// Page component
export default async function ProfilePage({ params }) {
  // 1. Fetch profile + links from Supabase
  // 2. Apply theme configuration
  // 3. Render profile with theme
  // 4. Include analytics script
}
```

### 9.3 Performance Budget

| Metric | Target | Measurement |
|---|---|---|
| First Contentful Paint (FCP) | < 0.8s | Lighthouse |
| Largest Contentful Paint (LCP) | < 1.2s | Lighthouse |
| Cumulative Layout Shift (CLS) | < 0.05 | Lighthouse |
| Total Blocking Time (TBT) | < 100ms | Lighthouse |
| Time to Interactive (TTI) | < 1.5s | Lighthouse |
| Page Weight (HTML + CSS + JS) | < 100KB gzipped | Bundle analyzer |
| Lighthouse Performance Score | > 95 | Lighthouse CI |

---

## 10. Theme Engine

### 10.1 Theme Configuration Schema

```typescript
interface ThemeConfig {
  // Layout
  layout: 'stack' | 'grid' | 'bento' | 'minimal';
  contentWidth: 'narrow' | 'medium' | 'wide';  // 400px / 500px / 600px
  contentAlignment: 'center' | 'left';
  spacing: 'compact' | 'normal' | 'relaxed';

  // Colors
  colors: {
    background: string;       // HEX or gradient string
    backgroundType: 'solid' | 'gradient' | 'image' | 'video';
    backgroundValue?: string; // URL for image/video
    text: string;
    textSecondary: string;
    accent: string;
    buttonBg: string;
    buttonText: string;
    buttonHoverBg: string;
  };

  // Typography
  typography: {
    fontFamily: string;       // Google Font name
    titleSize: number;        // rem
    bioSize: number;
    linkSize: number;
    fontWeight: 300 | 400 | 500 | 600 | 700;
  };

  // Buttons (Links)
  buttons: {
    style: 'filled' | 'outlined' | 'ghost' | 'shadow';
    borderRadius: number;     // px (0 = square, 999 = pill)
    borderWidth: number;      // px
    borderColor: string;
    shadow: 'none' | 'sm' | 'md' | 'lg';
    padding: 'compact' | 'normal' | 'spacious';
  };

  // Avatar
  avatar: {
    size: 'sm' | 'md' | 'lg' | 'xl';  // 64 / 80 / 96 / 128 px
    shape: 'circle' | 'rounded' | 'square';
    border: boolean;
    borderColor: string;
  };

  // Animations
  animations: {
    pageEntrance: 'none' | 'fade' | 'slide-up' | 'stagger';
    linkHover: 'none' | 'lift' | 'glow' | 'scale' | 'shake';
    backgroundAnimation: 'none' | 'gradient-shift' | 'particles' | 'waves';
  };

  // Social Icons
  socialIcons: {
    style: 'filled' | 'outlined' | 'minimal';
    position: 'top' | 'bottom';
    size: 'sm' | 'md' | 'lg';
  };

  // Custom CSS (Pro+)
  customCSS?: string;
}
```

### 10.2 Theme-to-CSS Pipeline

```
ThemeConfig (JSON)
    │
    ▼
Theme Renderer (server-side)
    │
    ├── Map to CSS Custom Properties
    │   (--l2m-bg, --l2m-text, --l2m-accent, etc.)
    │
    ├── Generate Google Fonts <link> tag
    │
    ├── Compute animation keyframes
    │
    └── Inject into <head> as inline <style>
    │
    ▼
Profile HTML (fully styled, no external CSS requests)
```

### 10.3 Default Themes (MVP — 10 Free)

| Theme Name | Category | Style Description |
|---|---|---|
| Clean Slate | Minimal | White bg, black text, subtle shadows |
| Midnight | Dark | Dark navy bg, white text, neon accent |
| Sunset Glow | Colorful | Warm gradient bg, white text |
| Ocean Breeze | Minimal | Light blue bg, navy text, rounded buttons |
| Neon Pop | Bold | Black bg, neon green accent, glow effects |
| Pastel Dream | Artistic | Soft pink/lavender gradient, rounded |
| Corporate Blue | Corporate | White bg, blue accent, professional |
| Forest | Dark | Dark green bg, gold accent |
| Candy | Colorful | Pink/purple gradient, pill buttons |
| Monochrome | Minimal | Grayscale, sharp edges, typography-focused |

---

## 11. Analytics System

### 11.1 Event Collection Architecture

```
Visitor Browser
    │
    ├── Page Load → Fire 'page_view' event
    │   (via lightweight inline script, < 1KB)
    │
    └── Link Click → Fire 'link_click' event
        (via event delegation on link container)
    │
    ▼
POST /api/analytics/track
    │
    ├── Rate limit check (100/min per IP)
    ├── Validate payload (Zod)
    ├── Extract geo: x-vercel-ip-country, x-vercel-ip-city
    ├── Parse User-Agent: device, browser, OS
    └── Insert into analytics_events table
```

### 11.2 Analytics Queries (Dashboard)

| Metric | Query Strategy | Cache TTL |
|---|---|---|
| Total views (period) | COUNT with date filter | 5 min |
| Views over time (chart) | GROUP BY date_trunc | 5 min |
| Top links by clicks | ORDER BY click_count DESC | 5 min |
| Traffic sources | GROUP BY referrer | 15 min |
| Device breakdown | GROUP BY device_type | 15 min |
| Geographic distribution | GROUP BY country | 15 min |
| Unique visitors | COUNT DISTINCT session_id | 5 min |

### 11.3 Data Retention

| Plan | Raw Events | Aggregated Data |
|---|---|---|
| Free | 7 days | 30 days |
| Pro | 90 days | 1 year |
| Business | 365 days | Unlimited |

Automated cleanup via Supabase cron (pg_cron extension):

```sql
-- Run daily at 3 AM UTC
SELECT cron.schedule('cleanup-analytics', '0 3 * * *', $$
    DELETE FROM public.analytics_events
    WHERE created_at < NOW() - INTERVAL '7 days'
    AND profile_id IN (
        SELECT p.id FROM public.profiles p
        JOIN public.users u ON u.id = p.user_id
        WHERE u.plan = 'free'
    );
$$);
```

---

## 12. Payment & Subscription

### 12.1 Stripe Integration Flow

```
User clicks "Upgrade to Pro"
    │
    ▼
Create Stripe Checkout Session (Server Action)
    ├── mode: 'subscription'
    ├── price: STRIPE_PRO_MONTHLY_PRICE_ID
    ├── customer: existing or create new
    ├── success_url: /dashboard?upgraded=true
    └── cancel_url: /pricing
    │
    ▼
Redirect to Stripe Checkout
    │
    ▼
Payment Success → Stripe fires webhook
    │
    ▼
POST /api/webhooks/stripe
    ├── Verify signature
    ├── checkout.session.completed
    │   ├── Create/update subscription record
    │   └── Update user.plan to 'pro'
    └── Return 200
```

### 12.2 Subscription Lifecycle Events

| Stripe Event | Action |
|---|---|
| `checkout.session.completed` | Create subscription, upgrade user plan |
| `customer.subscription.updated` | Sync plan/status changes |
| `customer.subscription.deleted` | Downgrade to free, revoke premium features |
| `invoice.payment_failed` | Mark status = 'past_due', send email warning |
| `invoice.paid` | Restore status = 'active' if was past_due |

### 12.3 Plan Enforcement

Plan limits are enforced at three levels:
- **Database:** Trigger functions (profile limit, link limit)
- **Server Actions:** Check user plan before premium operations
- **UI:** Disable/hide premium features with upgrade prompts

---

## 13. File Storage & Media

### 13.1 Storage Buckets (Supabase Storage)

| Bucket | Purpose | Access | Max File Size |
|---|---|---|---|
| `avatars` | User/profile avatars | Public read | 2MB |
| `thumbnails` | Link thumbnail images | Public read | 1MB |
| `og-images` | Custom OG images | Public read | 2MB |
| `uploads` | General user uploads | Authenticated | 5MB |

### 13.2 Image Processing Pipeline

```
User uploads image
    │
    ▼
Client-side validation (type, size)
    │
    ▼
Upload to Supabase Storage (original)
    │
    ▼
Server-side processing (Sharp):
    ├── Avatar: Resize to 256x256, WebP, quality 80
    ├── Thumbnail: Resize to 120x120, WebP, quality 75
    ├── OG Image: Resize to 1200x630, WebP, quality 85
    └── Store processed versions
    │
    ▼
Return public URL with CDN prefix
```

### 13.3 Storage Policies

```sql
-- Avatars: authenticated users can upload to their own folder
CREATE POLICY "Users can upload own avatar"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'avatars'
        AND auth.uid()::text = (storage.foldername(name))[1]
    );

-- Public read access for all media buckets
CREATE POLICY "Public avatar access"
    ON storage.objects FOR SELECT
    USING (bucket_id IN ('avatars', 'thumbnails', 'og-images'));
```

---

## 14. Performance & Optimization

### 14.1 Caching Strategy

| Layer | What | TTL | Invalidation |
|---|---|---|---|
| Vercel Edge CDN | Public profile HTML | 60s (ISR) | On-demand via revalidatePath |
| Vercel Edge CDN | Static assets (JS/CSS/images) | 1 year (immutable) | Content hash in filename |
| Supabase | Query results (server-side) | 5–15 min | On data mutation |
| Browser | Service worker (dashboard assets) | Session | On deployment |

### 14.2 Bundle Optimization

| Strategy | Implementation |
|---|---|
| Code Splitting | Next.js automatic + dynamic imports for heavy components |
| Tree Shaking | ESM imports for all libraries |
| Font Optimization | `next/font` with subset + swap display |
| Image Optimization | `next/image` with AVIF/WebP auto-format |
| CSS Optimization | Tailwind purge unused classes in production |
| Analytics Script | Inline < 1KB script, no external dependencies |

### 14.3 Database Optimization

| Optimization | Detail |
|---|---|
| Indexes | Composite indexes on hot query paths (profile_id + created_at) |
| Connection Pooling | Supabase built-in PgBouncer (transaction mode) |
| Query Optimization | Avoid N+1; use joins or batch queries |
| Read Replicas | Supabase read replicas for analytics queries (at scale) |
| Partitioning | Time-based partitioning for analytics_events (at scale) |

---

## 15. Security Specification

### 15.1 Security Layers

| Layer | Implementation |
|---|---|
| Authentication | Supabase Auth (PKCE flow), HTTP-only cookies |
| Authorization | RLS policies on every table, Server Action checks |
| Input Validation | Zod schemas on all inputs (client + server) |
| XSS Prevention | React auto-escaping, CSP headers, DOMPurify for custom CSS |
| CSRF Protection | SameSite cookies + Supabase PKCE |
| SQL Injection | Supabase parameterized queries (no raw SQL from user input) |
| Rate Limiting | Vercel Edge: 100 req/min analytics, 20 req/min auth |
| Headers | Strict-Transport-Security, X-Content-Type-Options, X-Frame-Options |

### 15.2 Content Security Policy

```
default-src 'self';
script-src 'self' 'unsafe-inline' https://js.stripe.com;
style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
font-src 'self' https://fonts.gstatic.com;
img-src 'self' data: blob: https://*.supabase.co https://lh3.googleusercontent.com;
connect-src 'self' https://*.supabase.co https://api.stripe.com https://plausible.io;
frame-src https://js.stripe.com;
```

### 15.3 Custom CSS Sanitization (Pro+ Feature)

```
User inputs custom CSS
    │
    ▼
Server-side sanitization:
    ├── DOMPurify with CSS-only mode
    ├── Block: url(), @import, expression(), javascript:
    ├── Block: position:fixed/absolute (prevent overlay attacks)
    ├── Max length: 5000 characters
    └── Scope all selectors under .profile-custom class
    │
    ▼
Store sanitized CSS in theme_config
```

---

## 16. Testing Strategy

### 16.1 Testing Pyramid

| Level | Tool | Coverage Target | What to Test |
|---|---|---|---|
| Unit | Vitest | > 80% | Utils, helpers, Zod schemas, store logic |
| Integration | Vitest + Supabase local | > 70% | Server Actions, API routes, DB queries |
| Component | Vitest + Testing Library | > 60% | UI components, forms, interactions |
| E2E | Playwright | Critical paths | Auth flow, link CRUD, theme change, checkout |
| Visual | Playwright screenshots | Key pages | Profile page rendering across themes |
| Performance | Lighthouse CI | Per deploy | Score regression detection |

### 16.2 Critical E2E Test Scenarios

| Scenario | Steps |
|---|---|
| User Signup → First Profile | Signup → Onboarding → Create slug → Add links → Preview |
| Link Management | Add link → Edit title → Reorder → Toggle active → Delete |
| Theme Customization | Select theme → Customize colors → Preview → Save |
| Subscription Upgrade | Click upgrade → Stripe checkout → Webhook → Verify plan |
| Public Profile View | Visit slug → Verify content → Click link → Verify analytics |

---

## 17. DevOps & Deployment

### 17.1 Environment Strategy

| Environment | Purpose | Branch | URL |
|---|---|---|---|
| Local | Development | Any | localhost:3000 |
| Preview | PR review | Feature branches | Auto-generated by Vercel |
| Staging | Pre-production testing | `staging` | staging.link2me.app |
| Production | Live | `main` | link2me.app |

### 17.2 CI/CD Pipeline (GitHub Actions)

```
Push to any branch
    │
    ▼
CI Pipeline:
    ├── Install dependencies (pnpm)
    ├── Type check (tsc --noEmit)
    ├── Lint (eslint)
    ├── Format check (prettier --check)
    ├── Unit + Integration tests (vitest)
    ├── Build (next build)
    └── E2E tests (playwright, on PR only)
    │
    ▼
Merge to main
    │
    ▼
CD Pipeline:
    ├── Vercel auto-deploy to production
    ├── Run Supabase migrations (if changed)
    ├── Lighthouse CI audit
    └── Notify team (Slack/Discord)
```

### 17.3 Database Migration Strategy

```
Development:
    supabase db reset          # Reset local DB
    supabase migration new     # Create new migration

Staging:
    supabase db push --linked  # Push to staging project

Production:
    supabase db push --linked  # Push to production project
    (always review migration diff before applying)
```

---

## 18. Monitoring & Observability

### 18.1 Monitoring Stack

| Concern | Tool | Alert Threshold |
|---|---|---|
| Error Tracking | Sentry | Error rate > 1% of requests |
| Performance | Vercel Analytics + Sentry Performance | LCP > 2s, FCP > 1.5s |
| Uptime | Vercel (built-in) + UptimeRobot | Any downtime > 30s |
| Database | Supabase Dashboard | Query time > 500ms, connection pool > 80% |
| API Latency | Sentry Transactions | p95 > 1s |
| Business Metrics | Custom dashboard (Recharts) | Conversion drop > 20% WoW |

### 18.2 Structured Logging

```typescript
// Log format for all server-side operations
{
  "timestamp": "ISO-8601",
  "level": "info | warn | error",
  "service": "link2me",
  "action": "profile.create | link.update | ...",
  "userId": "uuid",
  "duration_ms": 42,
  "metadata": { /* context-specific data */ }
}
```

---

## 19. Third-Party Integrations

### 19.1 MVP Integrations

| Service | Purpose | Integration Method |
|---|---|---|
| Supabase | Auth, DB, Storage | `@supabase/ssr` SDK |
| Stripe | Payments | `stripe` SDK + webhooks |
| Resend | Transactional email | `resend` SDK |
| Sentry | Error tracking | `@sentry/nextjs` |
| Vercel | Hosting + CDN | Git integration |
| Google Fonts | Typography | `next/font/google` |

### 19.2 Phase 2+ Integrations

| Service | Purpose | Priority |
|---|---|---|
| Plausible | Privacy-friendly analytics | Phase 2 |
| Mailchimp / ConvertKit | Email list collection | Phase 2 |
| Cloudflare R2 | Backup file storage | Phase 2 |
| Spotify | Now Playing embed | Phase 3 |
| YouTube | Video embed | Phase 3 |
| Shopify | Product links | Phase 3 |

---

## 20. Environment Configuration

### 20.1 Required Environment Variables

```bash
# ── Supabase ──
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...          # Server-only, never expose

# ── Stripe ──
STRIPE_SECRET_KEY=sk_live_...             # Server-only
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRO_MONTHLY_PRICE_ID=price_...
STRIPE_PRO_YEARLY_PRICE_ID=price_...
STRIPE_BIZ_MONTHLY_PRICE_ID=price_...
STRIPE_BIZ_YEARLY_PRICE_ID=price_...

# ── Resend ──
RESEND_API_KEY=re_...

# ── Sentry ──
SENTRY_DSN=https://xxx@sentry.io/xxx
SENTRY_AUTH_TOKEN=sntrys_...

# ── App ──
NEXT_PUBLIC_APP_URL=https://link2me.app
NEXT_PUBLIC_APP_NAME=Link2Me
```

### 20.2 Environment Validation

```typescript
// src/lib/utils/env.ts
// Validate all required env vars at build time using Zod
// Fail fast if any are missing or malformed
```

---

## 21. Development Standards

### 21.1 Code Conventions

| Convention | Standard |
|---|---|
| Language | TypeScript strict mode (`"strict": true`) |
| Naming | camelCase (vars/functions), PascalCase (components/types), kebab-case (files) |
| Components | Functional only, prefer Server Components |
| Imports | Absolute paths via `@/` alias |
| Error Handling | Try-catch in Server Actions, error boundaries in UI |
| Comments | JSDoc for public APIs, inline for complex logic only |

### 21.2 Git Workflow

| Branch | Purpose | Merge Strategy |
|---|---|---|
| `main` | Production | Squash merge from feature branches |
| `staging` | Pre-production | Merge from feature branches |
| `feature/*` | New features | Branch from `main` |
| `fix/*` | Bug fixes | Branch from `main` |
| `hotfix/*` | Production fixes | Branch from `main`, fast-track review |

### 21.3 Commit Message Convention

```
<type>(<scope>): <description>

Types: feat, fix, docs, style, refactor, perf, test, ci, chore
Scope: auth, profile, links, theme, analytics, payments, ui, db

Examples:
feat(profile): add drag-and-drop link reordering
fix(auth): resolve token refresh loop on expired sessions
perf(public): optimize profile page SSG build time
```

### 21.4 PR Review Checklist

- TypeScript: No `any` types, proper error handling
- Security: RLS check, input validation, no secrets in code
- Performance: No unnecessary re-renders, proper caching
- Accessibility: ARIA labels, keyboard navigation, color contrast
- Testing: Unit tests for logic, E2E for critical paths
- Mobile: Tested on 375px viewport

---

## 22. Appendix

### 22.1 Supabase Local Development Setup

```bash
# Install Supabase CLI
npm install -g supabase

# Initialize project
supabase init

# Start local Supabase (Docker required)
supabase start

# Apply migrations
supabase db reset

# Generate TypeScript types
supabase gen types typescript --local > src/types/database.ts
```

### 22.2 Useful Supabase CLI Commands

| Command | Purpose |
|---|---|
| `supabase start` | Start local development stack |
| `supabase stop` | Stop local stack |
| `supabase db reset` | Reset DB and re-apply all migrations |
| `supabase db diff` | Generate migration from schema changes |
| `supabase migration new <name>` | Create empty migration file |
| `supabase gen types typescript` | Generate TypeScript types from schema |
| `supabase db push` | Push migrations to remote project |

### 22.3 Performance Testing Targets

| Scenario | Concurrent Users | Expected Response Time |
|---|---|---|
| Public profile page (cached) | 10,000 | < 50ms (edge) |
| Public profile page (uncached) | 1,000 | < 200ms |
| Dashboard page load | 500 | < 500ms |
| Link CRUD operation | 500 | < 300ms |
| Analytics query (7-day) | 200 | < 500ms |
| Image upload + process | 100 | < 2s |

### 22.4 Glossary

| Term | Definition |
|---|---|
| RSC | React Server Components — render on server, zero client JS |
| SSG | Static Site Generation — pre-render at build time |
| ISR | Incremental Static Regeneration — update static pages on-demand |
| RLS | Row-Level Security — PostgreSQL policy-based access control |
| PKCE | Proof Key for Code Exchange — secure OAuth flow |
| CSP | Content Security Policy — browser security headers |
| DXA | Document unit (1/20 point, 1440 DXA = 1 inch) |
| Edge Function | Serverless function running at CDN edge locations |

### 22.5 Document History

| Version | Date | Author | Changes |
|---|---|---|---|
| 1.0 | February 28, 2026 | HATHAI | Initial TechSpec creation, aligned with PRD v1.0 |

---

*Link2Me — Confidential*