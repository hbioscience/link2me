# Link2Me — AI-Powered Link-in-Bio SaaS

## What This Project Is

Link2Me is a next-generation link-in-bio platform (Linktree competitor) built for creators, SMEs, freelancers, and mass market. It differentiates through superior design quality, 60fps animations, and sub-200ms page loads.

**Tech Stack:** Next.js 14+ (App Router) · TypeScript (strict) · Tailwind CSS · Framer Motion · Supabase (Auth + PostgreSQL + Storage) · Stripe · Vercel

## ⚠️ MANDATORY: Read Docs Before Every Session

**At the start of EVERY coding session, read these files in order:**

1. `docs/prd.md` — Product requirements, features, user personas, revenue model
2. `docs/techspec.md` — Architecture, DB schema, API design, security, testing
3. `docs/Features.json` — Feature registry with task status, priorities, and file mappings
4. `docs/design-master.md` — Design system tokens, color/typography/spacing/motion, component architecture

**Do NOT begin any implementation without reading all four docs first.** They contain acceptance criteria, file paths, design tokens, and task dependencies you need.

## ⚠️ MANDATORY: Update After Every Session

**Before ending EVERY coding session, you MUST update these files:**

1. **docs/Features.json** — Update task `status` for any tasks worked on (backlog → in-progress → review → done). Add new tasks if scope changed. Update `estimated_hours` if actual differs significantly.
2. **claude.md** — Update the "Current Status" section at the bottom of this file with what was completed, what's next, and any blockers discovered.
3. **docs/prd.md / docs/techspec.md** — If any requirement or architecture decision changed during the session, update the relevant section and bump the version in Document History.

**Commit message format for doc updates:** `docs: update status after [brief description]`

## Project Structure

```
CCC1.1/
├── claude.md                ← You are here (project root)
├── docs/
│   ├── prd.md               ← Product Requirements Document
│   ├── techspec.md          ← Technical Specification
│   ├── Features.json        ← Feature & Task Registry
│   └── design-master.md     ← Design System & Visual Guidelines
├── src/
│   ├── app/                 ← Next.js App Router pages
│   │   ├── (auth)/          ← Login, signup
│   │   ├── (dashboard)/     ← Protected dashboard pages
│   │   ├── [slug]/          ← Public profile (SSG/ISR)
│   │   └── api/             ← API routes (webhooks, analytics)
│   ├── components/
│   │   ├── ui/              ← Shared primitives (Button, Input, Modal)
│   │   ├── dashboard/       ← Dashboard components
│   │   ├── profile/         ← Public profile components
│   │   └── marketing/       ← Landing page components
│   ├── lib/                 ← Core libraries (supabase, stripe, analytics, utils)
│   ├── hooks/               ← Custom React hooks
│   ├── stores/              ← Zustand state stores
│   ├── types/               ← TypeScript type definitions
│   ├── schemas/             ← Zod validation schemas
│   ├── actions/             ← Next.js Server Actions
│   └── themes/              ← Theme configs and renderer
├── supabase/
│   ├── migrations/          ← SQL migrations (numbered)
│   └── config.toml
├── tests/
│   ├── unit/                ← Vitest
│   ├── integration/         ← API + DB tests
│   └── e2e/                 ← Playwright
└── .github/workflows/       ← CI/CD
```

## How to Work on This Project

### Commands

- `pnpm dev` — Start dev server (localhost:3000)
- `pnpm build` — Production build
- `pnpm lint` — ESLint
- `pnpm typecheck` — TypeScript check (`tsc --noEmit`)
- `pnpm test` — Vitest unit/integration tests
- `pnpm test:e2e` — Playwright E2E tests
- `supabase start` — Local Supabase (Docker required)
- `supabase db reset` — Reset local DB + apply all migrations
- `supabase gen types typescript --local > src/types/database.ts` — Regenerate DB types

### Verification (Run Before Every Commit)

1. `pnpm typecheck` — Zero errors
2. `pnpm lint` — Pass
3. `pnpm test` — All tests pass
4. `pnpm build` — Successful build

### Database Changes

- Always create new numbered migration: `supabase migration new <name>`
- Never modify existing applied migrations
- Regenerate TypeScript types after every schema change
- Add RLS policies for every new table

## Code Standards

### TypeScript

- Strict mode. No `any` — use `unknown` + type guards
- `interface` for object shapes, `type` for unions/intersections
- All function params and returns must be typed

### Components

- Server Components by default. `'use client'` only when needed
- File naming: `kebab-case.tsx` (e.g., `link-card.tsx`)
- Component naming: `PascalCase` (e.g., `LinkCard`)
- Imports: always use `@/` alias (e.g., `@/components/ui/button`)

### Data Flow

- **Read:** React Server Components → Supabase server client
- **Mutate:** Server Actions + Zod validation → Supabase
- **Client state:** Zustand (minimal — don't duplicate server state)
- **Forms:** react-hook-form + Zod resolver
- **Optimistic UI:** `useOptimistic` for instant feedback

### Styling

- Tailwind utility classes only. No custom CSS files (except theme engine + globals.css)
- All colors/spacing/radius/shadows from design tokens — never hardcode values
- Mobile-first: design for 375px, enhance upward
- Animation: Framer Motion only. Target 60fps. Use presets from `src/lib/motion.ts`
- Component variants via CVA (class-variance-authority). See `docs/design-master.md` §9

### Security (Every PR)

- [ ] RLS policies cover new tables/columns
- [ ] Input validated with Zod on client AND server
- [ ] No secrets in client components (check `NEXT_PUBLIC_` prefix)
- [ ] Server Actions verify user ownership before mutations

## Task Workflow

When picking a task from `docs/Features.json`:

1. **Read** the task description, acceptance criteria, and file list
2. **Check** dependencies — does this task require other tasks done first?
3. **Implement** following patterns in this file
4. **Test** — write tests matching the task type
5. **Verify** — run all verification commands above
6. **Update** — `docs/Features.json` status + this file's Current Status

For **[TEMPLATE] tasks** (modify/change/update): follow the step-by-step runbook in the task description.

## Architecture Decisions

- **Auth:** Supabase Auth (PKCE), HTTP-only cookies via `@supabase/ssr`
- **Public pages:** SSG + ISR (revalidate 60s) for sub-200ms loads
- **Payments:** Stripe Checkout (hosted) → webhooks → sync DB
- **Analytics:** Inline script (<1KB), server-side aggregation, plan-based retention
- **Themes:** JSON config → CSS custom properties → inline `<style>` server-rendered

## Current Status

### Last Updated: 2026-02-28

**Phase:** ALL PHASES COMPLETE (1-4)

**Completed:**
- [x] docs/prd.md v1.0
- [x] docs/techspec.md v1.0
- [x] docs/Features.json v1.0
- [x] docs/design-master.md v1.0 — Design system (tokens, colors, typography, spacing, motion, components)
- [x] claude.md v1.0
- [x] F-1.INFR.012 — Infrastructure & DevOps Setup (85 files, all 8 tasks done)
  - Next.js 16 + TypeScript 5.9 (strict) + Tailwind CSS 4 + Framer Motion
  - All dependencies installed (Supabase, Stripe, Zustand, Zod, DnD, Recharts, etc.)
  - Full project structure with placeholder pages for all 13 routes
  - 4 SQL migrations (schema, RLS, functions, seed themes)
  - CI/CD pipelines (GitHub Actions)
  - 6 UI components (Button, Input, Modal, Dropdown, Toast, Skeleton)
  - Env validation, Supabase clients (browser/server/middleware/admin), Stripe client
  - Vitest + Playwright configured
- [x] F-1.AUTH.001 — User Authentication (all implementation tasks done)
  - Server actions: signUp, signIn, signInWithOAuth, signOut with Zod validation
  - OAuth callback route handler (/api/auth/callback)
  - Branded split-panel auth layout (indigo gradient left, form right, responsive)
  - Login page: email/password form, show/hide password, Google+GitHub OAuth, error handling
  - Signup page: name/email/password, password strength indicator, Google+GitHub OAuth
  - New UI: PasswordInput (show/hide toggle), OAuthButton (provider icons + hover states)
  - Shared Framer Motion presets (src/lib/motion.ts)
  - Supabase clients, middleware route protection, Zod schemas
  - DB trigger for new user row creation
- [x] F-1.DASH.008 — Dashboard Layout & Navigation (all 4 core tasks done)
  - Sidebar: collapsible (240px → 64px), nav items with active state, user info, sign out
  - Mobile nav: bottom tab bar with glassmorphism, overflow menu for Settings
  - Header: sticky glassmorphic, dynamic page title, profile URL chip, avatar dropdown
  - Dashboard overview: welcome banner, stat cards, quick actions, copy profile URL
  - Responsive: mobile (bottom tabs), tablet (collapsed sidebar), desktop (full sidebar)
- [x] F-1.ONBD.002 — User Onboarding (all core tasks done)
  - 4-step wizard: choose slug → profile info → add links → success
  - Real-time slug availability check with 500ms debounce
  - Avatar upload to Supabase Storage with validation
  - Animated step transitions (Framer Motion AnimatePresence)
  - Server action: completeOnboarding (creates profile + links)
- [x] F-1.PROF.003 — Profile Builder (all core tasks done)
  - Profile CRUD server actions (create, update, delete)
  - Settings page with form, avatar upload, publish toggle
  - Slug availability checker, Zod validation
- [x] F-1.LINK.004 — Link Management (all core tasks done)
  - Link CRUD server actions with plan limit enforcement
  - Drag-and-drop reordering with optimistic updates (Zustand editor-store)
  - Link editor modal, link card, upgrade prompt
- [x] F-1.THEM.005 — Theme System MVP (all core tasks done)
  - 10 default themes (Clean Slate, Midnight, Sunset Glow, Ocean Breeze, Neon Pop, Pastel Dream, Corporate Blue, Forest, Candy, Monochrome)
  - Theme renderer: ThemeConfig → CSS custom properties + inline styles
  - Theme picker UI, theme Zustand store, theme server actions
  - Theme registry with category filtering
- [x] F-1.PUB.006 — Public Profile Page (all core tasks done)
  - SSG/ISR at /[slug] with revalidate=60
  - Full theme rendering (backgrounds, colors, typography, buttons, avatars, animations)
  - ProfilePage, LinkButton, ProfileAvatar, AnimatedBg, BrandingFooter components
  - SEO: generateMetadata, OG tags, JSON-LD structured data
  - Inline analytics script (<1KB) with page_view + link_click tracking
  - Custom 404 page with animated design
- [x] F-1.PREV.007 — Live Phone Preview (all tasks done)
  - Phone preview component, preview toggle, preview-profile
- [x] F-1.ANLY.009 — Basic Analytics Dashboard (all implementation tasks done)
  - Analytics ingestion API route (POST /api/analytics/track)
  - Server-side aggregation queries (views over time, top links, traffic sources, devices)
  - Analytics dashboard page with charts (Recharts)
  - Custom hooks for analytics data fetching with date range
  - IP-based rate limiting for analytics endpoint
  - Data retention cron job (pg_cron)
- [x] F-1.PAY.010 — Stripe Subscription (all implementation tasks done)
  - Stripe products/prices configuration (Pro Monthly/Yearly)
  - Stripe Checkout server action with customer creation/lookup
  - Stripe webhook handler (checkout.completed, subscription.updated/deleted, invoice.payment_failed)
  - Pricing page with plan comparison, monthly/annual toggle
  - Subscription settings UI (current plan, cancel, upgrade/downgrade)
  - Subscription status sync and graceful downgrade logic
- [x] F-1.LAND.011 — Landing Page (all tasks done)
  - Hero section with animated gradient, phone mockup, CTAs
  - Features grid (6 cards, scroll-triggered reveal)
  - Pricing section (Free/Pro/Business, monthly/yearly toggle, Stripe checkout)
  - Pricing FAQ, Landing Nav (glassmorphic sticky), Footer
  - All using Framer Motion, mobile-first responsive
- [x] F-1.SEC.013 — Security Hardening (all implementation tasks done)
  - CSP, HSTS, X-Content-Type-Options, X-Frame-Options headers in next.config.js
  - RLS policies applied on all tables
  - Input validation with Zod on all Server Actions and API routes
- Typecheck: PASS | Build: PASS | Lint: PASS

**QC Session — Bug Fixes Applied:**
- Fixed Stripe client crash during build (lazy initialization via Proxy)
- Fixed Framer Motion type error in link-button.tsx (TargetAndTransition typing)
- Fixed admin Supabase client using empty Database type (switched to untyped)
- Fixed Stripe webhook type errors (current_period_start/end, invoice.subscription)
- Fixed ESLint errors: replaced `<a>` with `<Link>` for internal routes
- Removed unused imports

**Phase 2 — Growth (4/5 features complete):**
- [x] F-2.ADVT.015 — Advanced Theme Engine (done)
  - Theme customizer: 5-tab panel (Colors, Typography, Buttons, Animations, Custom CSS)
  - New UI: ColorPicker, FontSelector, AnimationPicker, CSSEditor
  - Real-time Zustand preview, Pro feature gating
- [x] F-2.ADVA.016 — Advanced Analytics (done)
  - Geographic heatmap (top 10 countries with flag emojis)
  - Date range picker with presets + custom range
  - CSV data export with auth verification
  - Extended aggregation queries
- [x] F-2.SEO.017 — SEO Optimization Tools (done)
  - SEO settings page (title, description, OG image with Google/social preview)
  - Dynamic sitemap.xml generation for all published profiles
- [x] F-2.EMAIL.018 — Email Collection Widget (done)
  - email_subscribers migration with RLS policies
  - Public email signup widget (theme-aware, Framer Motion)
  - Subscribers dashboard with CSV export
  - Email subscribe server action with admin client
- [ ] F-2.CDOM.014 — Custom Domain Support (P1, backlog)

**Remaining backlog (tests & templates):**
- Phase 1 test tasks: auth E2E, profile CRUD, link management, theme rendering, public page perf, analytics, payments, security audit
- Phase 2 has no test tasks defined yet

**Phase 3 — Monetize (3/3 features complete):**
- [x] F-3.TIPS.019 — Tip Jar / Donations (done)
  - Tips migration with RLS, Stripe Checkout for one-time payments
  - Tip jar widget on public profiles (preset amounts + custom, donor name/message)
  - Tips dashboard with stats (total earned, count, average)
  - Webhook handler for tip checkout completion
- [x] F-3.TEAM.020 — Team Collaboration (done)
  - Teams + team_members migration with role-based RLS
  - Team manager UI: create team, invite members, manage roles, remove
  - Role hierarchy: owner > admin > editor > viewer
  - Business plan gating
- [x] F-3.API.021 — Public API (done)
  - API keys migration with SHA-256 hashing
  - API auth middleware + response helpers
  - REST endpoints: GET/PATCH profiles, GET/POST/PATCH/DELETE links
  - API key manager UI (generate once, list, revoke)
  - Business plan gating

**Phase 4 — Scale (3/3 features complete):**
- [x] F-4.MOBILE.022 — PWA Mobile App (done)
  - PWA manifest, service worker (Network First API, Cache First static)
  - Install prompt with 7-day dismiss cooldown
  - Offline banner, usePwa hook
  - Service worker auto-registration
- [x] F-4.AI.023 — AI-Powered Theme Suggestions (done)
  - Rule-based theme recommender (7 categories, keyword matching)
  - Top 3 theme recommendations with match scores
  - Custom AI-generated ThemeConfig based on profile analysis
  - AI suggestions panel on appearance page with stagger reveal
- [x] F-4.I18N.024 — Multi-Language Support (done)
  - 5 languages: English, Thai, Spanish, Japanese, Chinese
  - Client-side i18n with lazy-loaded dictionaries
  - Zustand locale store with localStorage persistence
  - Language switcher in header + footer
  - Browser language auto-detection

**ALL PHASES COMPLETE — 23/24 features done.**

**Remaining backlog:**
- F-2.CDOM.014 — Custom Domain Support (needs Vercel Domains API)
- T-3.API.021.03 — API documentation page (OpenAPI spec)
- Phase 1-2 test suites (8 test tasks)

**Blockers:** None

**Notes:** Next.js 16 deprecated `middleware` in favor of `proxy` — may need migration when stabilized. STRIPE_SECRET_KEY env var needed for Stripe (lazy-loaded, won't crash build if missing). NEXT_PUBLIC_APP_URL env var needed for OAuth redirect URL. Build outputs 22 routes across all phases. Custom Domains (F-2.CDOM.014) deferred as it requires Vercel Domains API integration. PWA replaces native mobile app approach — installable via browser. i18n uses client-side approach (no route restructuring).