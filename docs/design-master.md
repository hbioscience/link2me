# Link2Me — Design Master

**The Definitive Design System & Visual Guideline for Link2Me**

| Field | Detail |
|---|---|
| Version | 1.0 |
| Date | February 28, 2026 |
| Status | Active |
| References | PRD v1.0, TechSpec v1.0 |
| Stack | Tailwind CSS v4 + shadcn/ui + Framer Motion |

---

## Table of Contents

1. [Design Philosophy](#1-design-philosophy)
2. [Design Tokens](#2-design-tokens)
3. [Color System](#3-color-system)
4. [Typography](#4-typography)
5. [Spacing & Layout](#5-spacing--layout)
6. [Elevation & Shadows](#6-elevation--shadows)
7. [Border Radius](#7-border-radius)
8. [Motion & Animation](#8-motion--animation)
9. [Component Architecture](#9-component-architecture)
10. [Component Library](#10-component-library)
11. [Icons](#11-icons)
12. [Dashboard Design](#12-dashboard-design)
13. [Public Profile Design](#13-public-profile-design)
14. [Dark Mode](#14-dark-mode)
15. [Responsive Strategy](#15-responsive-strategy)
16. [Accessibility](#16-accessibility)
17. [Performance Budgets](#17-performance-budgets)
18. [File Structure](#18-file-structure)

---

## 1. Design Philosophy

### 1.1 Core Principles

| Principle | Implementation |
|---|---|
| **Design Excellence** | Every pixel intentional. No default-looking UI. Premium feel at every tier. |
| **Performance is Design** | Sub-200ms loads. 60fps animations. Speed IS the feature. |
| **Progressive Disclosure** | Simple defaults, power revealed on demand. Never overwhelm. |
| **Consistent Rhythm** | 4px base grid, 8px spacing scale, predictable visual rhythm. |
| **Accessible by Default** | WCAG 2.1 AA minimum. Contrast ratios enforced in tokens. |

### 1.2 Design Personality

Link2Me should feel:

- **Premium but approachable** — Not sterile or corporate. Warm, inviting, polished.
- **Energetic but not chaotic** — Motion is purposeful, not decorative.
- **Modern but timeless** — Follow trends selectively. Avoid anything that will feel dated in 6 months.
- **Simple but powerful** — The interface adapts to the user's skill level.

### 1.3 Competitive Positioning

| Competitor | Their Feel | Link2Me's Advantage |
|---|---|---|
| Linktree | Clean but generic | Superior animation quality + theme depth |
| Beacons | Rich but overwhelming | Simplicity + progressive disclosure |
| Stan Store | Functional but plain | Design excellence + visual delight |
| bio.link | Simple but limited | Customization depth with simple defaults |

### 1.4 Inspiration Sources

- **Tailwind CSS** — Token-based design, utility-first approach, `@theme` directive
- **shadcn/ui** — Component architecture (CVA variants, CSS variable theming, Radix primitives)
- **Dribbble/Modern SaaS** — Bento grids, glassmorphism, saturated gradients, micro-interactions
- **Apple HIG** — Motion principles, progressive disclosure, premium feel
- **Material Design 3** — Systematic tokens, shape scale, dynamic color

---

## 2. Design Tokens

### 2.1 Three-Layer Token Architecture

Following the W3C Design Tokens specification (v2025.10), Link2Me uses a three-layer token system:

```
Layer 1: PRIMITIVE TOKENS (raw values)
  ├── color.indigo.600 = oklch(0.55 0.2 260)
  ├── spacing.4 = 16px
  └── font.size.base = 1rem

Layer 2: SEMANTIC TOKENS (purpose-driven)
  ├── color.primary = {color.indigo.600}
  ├── spacing.component.padding = {spacing.4}
  └── text.body.size = {font.size.base}

Layer 3: COMPONENT TOKENS (scoped)
  ├── button.background = {color.primary}
  ├── button.padding-x = {spacing.4}
  └── card.border-radius = {radius.lg}
```

### 2.2 Implementation via Tailwind v4 `@theme`

All design tokens live in CSS using Tailwind v4's `@theme` directive. This generates both utility classes AND CSS custom properties simultaneously.

**Token file:** `src/app/globals.css`

```css
@import "tailwindcss";

@theme {
  /* All tokens defined here — see sections below */
}
```

Every token becomes:
- A Tailwind utility class (e.g., `bg-primary`, `text-lg`, `p-4`)
- A CSS custom property (e.g., `var(--color-primary)`)
- Available in the theme engine for public profiles

---

## 3. Color System

### 3.1 Why OKLCH

Link2Me uses **OKLCH** (Oklch Lightness Chroma Hue) instead of HSL/HEX because:
- Perceptually uniform — lightness 0.5 looks equally bright across ALL hues
- Better for generating palettes — consistent visual weight
- Better for dark mode — predictable lightness adjustments
- Native CSS support in all modern browsers

### 3.2 Brand Colors

```css
@theme {
  /* ─── PRIMARY: Indigo (Brand Identity) ─── */
  --color-primary: oklch(0.55 0.2 260);
  --color-primary-foreground: oklch(0.985 0 0);
  --color-primary-50: oklch(0.97 0.02 260);
  --color-primary-100: oklch(0.93 0.04 260);
  --color-primary-200: oklch(0.87 0.08 260);
  --color-primary-300: oklch(0.78 0.12 260);
  --color-primary-400: oklch(0.68 0.16 260);
  --color-primary-500: oklch(0.55 0.2 260);
  --color-primary-600: oklch(0.48 0.2 260);
  --color-primary-700: oklch(0.4 0.18 260);
  --color-primary-800: oklch(0.33 0.15 260);
  --color-primary-900: oklch(0.27 0.12 260);
  --color-primary-950: oklch(0.2 0.09 260);
}
```

### 3.3 Semantic Color Tokens

Following shadcn/ui's five-layer organization:

```css
@theme {
  /* ─── FOUNDATION LAYER (canvas) ─── */
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.145 0 0);

  /* ─── SURFACE LAYER (containers) ─── */
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.145 0 0);
  --color-popover: oklch(1 0 0);
  --color-popover-foreground: oklch(0.145 0 0);

  /* ─── INTERACTIVE LAYER (actions) ─── */
  --color-primary: oklch(0.55 0.2 260);
  --color-primary-foreground: oklch(0.985 0 0);
  --color-secondary: oklch(0.97 0.01 260);
  --color-secondary-foreground: oklch(0.205 0 0);

  /* ─── UTILITY LAYER (states) ─── */
  --color-muted: oklch(0.97 0.01 260);
  --color-muted-foreground: oklch(0.556 0 0);
  --color-accent: oklch(0.97 0.01 260);
  --color-accent-foreground: oklch(0.205 0 0);
  --color-destructive: oklch(0.577 0.245 27.325);
  --color-destructive-foreground: oklch(0.985 0 0);

  /* ─── FUNCTIONAL COLORS ─── */
  --color-success: oklch(0.6 0.19 145);
  --color-success-foreground: oklch(0.985 0 0);
  --color-warning: oklch(0.75 0.18 85);
  --color-warning-foreground: oklch(0.2 0.05 85);
  --color-info: oklch(0.6 0.15 240);
  --color-info-foreground: oklch(0.985 0 0);

  /* ─── STRUCTURAL LAYER (layout) ─── */
  --color-border: oklch(0.922 0 0);
  --color-input: oklch(0.922 0 0);
  --color-ring: oklch(0.55 0.2 260);
}
```

### 3.4 Contrast Ratios

All color pairings must meet WCAG AA:

| Pairing | Minimum Ratio | Check |
|---|---|---|
| `foreground` on `background` | 7:1 | Body text |
| `primary-foreground` on `primary` | 4.5:1 | Button labels |
| `muted-foreground` on `background` | 4.5:1 | Secondary text |
| `destructive-foreground` on `destructive` | 4.5:1 | Error buttons |
| Any text on `card` | 4.5:1 | Card content |

### 3.5 Gradient Presets

```css
/* Hero/CTA gradients */
--gradient-brand: linear-gradient(135deg, oklch(0.55 0.2 260), oklch(0.6 0.22 290));
--gradient-warm: linear-gradient(135deg, oklch(0.65 0.2 25), oklch(0.6 0.22 350));
--gradient-ocean: linear-gradient(135deg, oklch(0.6 0.15 240), oklch(0.55 0.18 195));

/* Subtle background gradients */
--gradient-surface: linear-gradient(180deg, oklch(1 0 0), oklch(0.97 0.01 260));
```

---

## 4. Typography

### 4.1 Font Stack

```css
@theme {
  /* Primary: Used for body text and UI */
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;

  /* Display: Used for headings and marketing */
  --font-display: "Poppins", sans-serif;

  /* Mono: Used for code, slugs, data */
  --font-mono: "Fira Code", "JetBrains Mono", ui-monospace, monospace;
}
```

**Why Inter:** Optimized for screens, excellent at small sizes, variable font for minimal bundle, strong multilingual support.

**Why Poppins:** Geometric, modern, friendly personality. Perfect for headings and marketing. Provides visual contrast with Inter body text.

### 4.2 Type Scale

Based on a **4px baseline grid** (all line-heights are multiples of 4px):

```css
@theme {
  --text-xs: 0.75rem;      /* 12px — captions, badges */
  --text-xs--line-height: 1rem;        /* 16px */

  --text-sm: 0.875rem;     /* 14px — labels, helper text */
  --text-sm--line-height: 1.25rem;     /* 20px */

  --text-base: 1rem;       /* 16px — body text */
  --text-base--line-height: 1.5rem;    /* 24px */

  --text-lg: 1.125rem;     /* 18px — emphasized body */
  --text-lg--line-height: 1.75rem;     /* 28px */

  --text-xl: 1.25rem;      /* 20px — card titles */
  --text-xl--line-height: 1.75rem;     /* 28px */

  --text-2xl: 1.5rem;      /* 24px — section headings */
  --text-2xl--line-height: 2rem;       /* 32px */

  --text-3xl: 1.875rem;    /* 30px — page titles */
  --text-3xl--line-height: 2.25rem;    /* 36px */

  --text-4xl: 2.25rem;     /* 36px — hero headings */
  --text-4xl--line-height: 2.5rem;     /* 40px */

  --text-5xl: 3rem;        /* 48px — display (landing) */
  --text-5xl--line-height: 1;

  --text-6xl: 3.75rem;     /* 60px — display large */
  --text-6xl--line-height: 1;
}
```

### 4.3 Type Roles (Semantic Usage)

| Role | Size | Weight | Font | Usage |
|---|---|---|---|---|
| Display | 4xl–6xl | 700 | Poppins | Landing page headlines |
| Heading | 2xl–3xl | 600 | Poppins | Page/section titles |
| Title | xl–2xl | 600 | Inter | Card headers, dialog titles |
| Body | base–lg | 400 | Inter | Paragraphs, descriptions |
| Caption | xs–sm | 400 | Inter | Helper text, timestamps |
| Label | sm | 500 | Inter | Form labels, badges, nav items |
| Mono | sm–base | 400 | Fira Code | Slugs, URLs, code, data |

### 4.4 Font Weight Scale

```css
/* Weights used in Link2Me */
--font-weight-normal: 400;    /* Body text */
--font-weight-medium: 500;    /* Labels, nav, emphasis */
--font-weight-semibold: 600;  /* Headings, titles */
--font-weight-bold: 700;      /* Display, strong emphasis */
```

### 4.5 Letter Spacing

```css
--tracking-tight: -0.025em;   /* Display/heading text */
--tracking-normal: 0em;        /* Body text */
--tracking-wide: 0.025em;      /* Uppercase labels, buttons */
```

---

## 5. Spacing & Layout

### 5.1 Base Grid

Link2Me uses an **8px grid** with **4px sub-grid** for tight spaces, following Material Design and Apple HIG conventions.

```css
@theme {
  --spacing: 0.25rem;  /* 4px base unit */
  /* Tailwind generates: spacing-1 = 4px, spacing-2 = 8px, etc. */
}
```

### 5.2 Spacing Scale

| Token | Value | Rem | Usage |
|---|---|---|---|
| `spacing-0` | 0px | 0 | No gap |
| `spacing-px` | 1px | — | Borders, hairlines |
| `spacing-0.5` | 2px | 0.125rem | Micro adjustments |
| `spacing-1` | 4px | 0.25rem | Icon padding, tight gaps |
| `spacing-2` | 8px | 0.5rem | Inline element gaps, small padding |
| `spacing-3` | 12px | 0.75rem | Input padding-y, list item gap |
| `spacing-4` | 16px | 1rem | Standard component padding |
| `spacing-5` | 20px | 1.25rem | Card padding (compact) |
| `spacing-6` | 24px | 1.5rem | Card padding (normal), section gap |
| `spacing-8` | 32px | 2rem | Section padding, large gaps |
| `spacing-10` | 40px | 2.5rem | Page section padding |
| `spacing-12` | 48px | 3rem | Major section gap |
| `spacing-16` | 64px | 4rem | Page vertical rhythm |
| `spacing-20` | 80px | 5rem | Hero section padding |
| `spacing-24` | 96px | 6rem | Maximum section padding |

### 5.3 Layout Tokens

```css
/* Content widths */
--width-content-narrow: 400px;   /* Public profile narrow */
--width-content-medium: 500px;   /* Public profile default */
--width-content-wide: 600px;     /* Public profile wide */
--width-dashboard-max: 1280px;   /* Dashboard max width */
--width-landing-max: 1440px;     /* Landing page max width */

/* Sidebar */
--width-sidebar: 240px;          /* Dashboard sidebar */
--width-sidebar-collapsed: 64px; /* Collapsed sidebar */

/* Mobile breakpoints */
--breakpoint-sm: 640px;
--breakpoint-md: 768px;
--breakpoint-lg: 1024px;
--breakpoint-xl: 1280px;
```

### 5.4 Grid System

**Dashboard:** CSS Grid with sidebar + main + optional preview

```
Desktop (1024px+):
┌──────────┬──────────────────┬────────────┐
│  Sidebar │   Main Content   │  Preview   │
│  240px   │      1fr         │   360px    │
└──────────┴──────────────────┴────────────┘

Tablet (768px–1023px):
┌──────────┬─────────────────────────────┐
│  Sidebar │        Main Content         │
│  64px    │           1fr               │
└──────────┴─────────────────────────────┘

Mobile (<768px):
┌───────────────────────────────────────┐
│           Main Content                │
│              1fr                      │
├───────────────────────────────────────┤
│  ● Links  ● Look  ● Stats  ● More    │  ← Bottom tab bar
└───────────────────────────────────────┘
```

**Cards / Bento Grid:**

```css
/* Standard card grid */
.grid-bento {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--spacing-6); /* 24px */
}
```

---

## 6. Elevation & Shadows

### 6.1 Shadow Scale

Using Josh W. Comeau's multi-layer shadow technique for realistic depth. Shadows are subtly tinted toward the brand hue rather than pure black.

```css
@theme {
  --shadow-xs: 0 1px 2px 0 oklch(0.3 0.02 260 / 0.05);

  --shadow-sm: 0 1px 3px 0 oklch(0.3 0.02 260 / 0.08),
               0 1px 2px -1px oklch(0.3 0.02 260 / 0.08);

  --shadow-md: 0 4px 6px -1px oklch(0.3 0.02 260 / 0.08),
               0 2px 4px -2px oklch(0.3 0.02 260 / 0.06);

  --shadow-lg: 0 10px 15px -3px oklch(0.3 0.02 260 / 0.08),
               0 4px 6px -4px oklch(0.3 0.02 260 / 0.06);

  --shadow-xl: 0 20px 25px -5px oklch(0.3 0.02 260 / 0.1),
               0 8px 10px -6px oklch(0.3 0.02 260 / 0.06);

  --shadow-2xl: 0 25px 50px -12px oklch(0.3 0.02 260 / 0.2);
}
```

### 6.2 Elevation Usage

| Level | Shadow | Usage |
|---|---|---|
| 0 | `none` | Flat surfaces, inline elements |
| 1 | `shadow-xs` | Subtle distinction (table rows, list items) |
| 2 | `shadow-sm` | Cards at rest, input fields |
| 3 | `shadow-md` | Cards on hover, dropdowns, popovers |
| 4 | `shadow-lg` | Modals, dialogs, floating panels |
| 5 | `shadow-xl` | Toasts, notifications, command palette |
| 6 | `shadow-2xl` | Spotlight/focused element (onboarding highlight) |

### 6.3 Interactive Shadow Transitions

Cards should lift on hover:

```tsx
// Card hover pattern
<div className="shadow-sm transition-shadow duration-200 hover:shadow-md" />

// Button press pattern (shadow reduces on press)
<div className="shadow-sm hover:shadow-md active:shadow-xs" />
```

---

## 7. Border Radius

### 7.1 Radius Scale

Following the shadcn/ui derived-radius pattern: one base `--radius` value, all others calculated from it.

```css
@theme inline {
  --radius-none: 0px;
  --radius-sm: calc(var(--radius) - 4px);    /* 6px  — badges, tags, small chips */
  --radius-md: calc(var(--radius) - 2px);    /* 8px  — inputs, small buttons */
  --radius-lg: var(--radius);                 /* 10px — cards, modals, medium buttons */
  --radius-xl: calc(var(--radius) + 4px);    /* 14px — large cards, sheets */
  --radius-2xl: calc(var(--radius) + 8px);   /* 18px — hero cards, large containers */
  --radius-full: 9999px;                      /* pills, avatars, FABs */
}

:root {
  --radius: 0.625rem; /* 10px — the single source of truth */
}
```

### 7.2 Radius Usage Rules

| Element | Radius | Token |
|---|---|---|
| Badges, tags | 6px | `rounded-sm` |
| Inputs, small buttons | 8px | `rounded-md` |
| Cards, modals, buttons | 10px | `rounded-lg` |
| Large cards, bottom sheets | 14px | `rounded-xl` |
| Hero cards, containers | 18px | `rounded-2xl` |
| Avatars, pills, toggles | 9999px | `rounded-full` |

### 7.3 Nested Radius Rule

**Inner radius = outer radius - gap.** When nesting rounded elements:

```
Card (rounded-xl = 14px, padding = 16px)
  └── Inner element (14px - 16px → use rounded-none or rounded-sm)

Card (rounded-xl = 14px, padding = 8px)
  └── Inner element (14px - 8px = 6px → use rounded-sm)
```

---

## 8. Motion & Animation

### 8.1 Motion Philosophy

- **Every animation must have purpose.** No animation for decoration.
- **Speed > smoothness.** A fast transition that skips frames feels better than a slow smooth one.
- **Enter slow, exit fast.** Give users time to see what appeared, but dismiss quickly.
- **Respect `prefers-reduced-motion`.** Always provide instant fallbacks.

### 8.2 Duration Tokens

```css
@theme {
  --duration-instant: 0ms;
  --duration-fast: 100ms;      /* Tooltips, toggles, micro-feedback */
  --duration-normal: 200ms;    /* Buttons, inputs, state changes */
  --duration-moderate: 300ms;  /* Modals, page transitions, reveals */
  --duration-slow: 500ms;      /* Large reveals, celebrations */
}
```

### 8.3 Easing Curves

```css
@theme {
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);   /* Energetic overshoot */
  --ease-smooth: cubic-bezier(0.16, 1, 0.3, 1);        /* Gentle deceleration */
  --ease-snappy: cubic-bezier(0.4, 0, 0.2, 1);         /* Standard Material */
  --ease-in: cubic-bezier(0.4, 0, 1, 1);                /* Exit animations */
  --ease-out: cubic-bezier(0, 0, 0.2, 1);               /* Enter animations */
}
```

### 8.4 Framer Motion Spring Presets

```typescript
// src/lib/motion.ts — Shared animation presets

export const springs = {
  /** Snappy button/toggle feedback */
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const,

  /** Smooth modal/dialog entrance */
  smooth: { type: "spring", stiffness: 300, damping: 25, mass: 0.8 } as const,

  /** Bouncy/playful element */
  bouncy: { type: "spring", stiffness: 200, damping: 15, mass: 0.5 } as const,

  /** Gentle settle (list items, cards) */
  gentle: { type: "spring", stiffness: 100, damping: 10, mass: 1 } as const,
} as const;

export const transitions = {
  /** Standard fade */
  fade: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } as const,

  /** Page/section transition */
  page: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } as const,

  /** Theme crossfade */
  theme: { duration: 0.4, ease: [0.4, 0, 0.2, 1] } as const,
} as const;

export const variants = {
  /** Fade + slide up */
  fadeUp: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
  },

  /** Scale from center */
  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },

  /** Stagger children */
  staggerContainer: {
    animate: { transition: { staggerChildren: 0.05 } },
  },

  /** Individual stagger child */
  staggerChild: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
  },
} as const;
```

### 8.5 Animation Reference Table

| Element | Animation | Duration | Easing | Properties |
|---|---|---|---|---|
| Button hover | Scale + shadow lift | 150ms | `ease-out` | `transform`, `box-shadow` |
| Button press | Scale down | 80ms | `ease-out` | `transform` |
| Tooltip appear | Fade + slight slide | 100ms | `ease-out` | `opacity`, `transform` |
| Dropdown open | Scale from origin | 200ms | `ease-smooth` | `opacity`, `transform` |
| Modal entrance | Scale + fade | 250ms | `spring.smooth` | `opacity`, `transform` |
| Modal exit | Fade + scale down | 150ms | `ease-in` | `opacity`, `transform` |
| Page transition | Fade + slide up | 300ms | `ease-smooth` | `opacity`, `transform` |
| Link reorder (DnD) | Spring physics | 250ms | `spring.gentle` | `transform` |
| Theme change | Cross-fade | 400ms | `ease-snappy` | `opacity` |
| Toast enter | Slide from right | 300ms | `spring.smooth` | `transform` |
| Skeleton shimmer | Pulse | 1500ms loop | `ease-in-out` | `opacity` |
| Success celebration | Scale + bounce | 500ms | `spring.bouncy` | `transform` |

### 8.6 GPU-Accelerated Properties Only

**SAFE** (composite-only, 60fps guaranteed):
- `transform`: translate(), scale(), rotate(), skew()
- `opacity`: 0 to 1

**NEVER animate** (triggers layout recalculation):
- `width`, `height`, `padding`, `margin`
- `top`, `left`, `right`, `bottom`
- `border-width`, `font-size`

```tsx
// GOOD — GPU accelerated
<motion.div animate={{ x: 100, scale: 1.05, opacity: 1 }} />

// BAD — triggers layout
<motion.div animate={{ width: "200px", marginLeft: "100px" }} />
```

### 8.7 LazyMotion for Bundle Size

```tsx
// src/app/providers.tsx
import { LazyMotion, domAnimation } from "framer-motion";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  );
}
```

Use `m` instead of `motion` with `LazyMotion` for tree-shaking:

```tsx
import { m } from "framer-motion";
<m.div animate={{ opacity: 1 }} />
```

### 8.8 Reduced Motion Support

```tsx
import { useReducedMotion } from "framer-motion";

function AnimatedCard({ children }: { children: React.ReactNode }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <m.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={shouldReduceMotion ? { duration: 0 } : springs.smooth}
    >
      {children}
    </m.div>
  );
}
```

---

## 9. Component Architecture

### 9.1 Architecture Pattern: shadcn/ui Style

Link2Me follows the shadcn/ui component architecture:

```
┌─────────────────────────────────────────────┐
│  STRUCTURE & BEHAVIOR (Headless)            │
│  Radix UI primitives → keyboard nav,        │
│  ARIA, state management                     │
├─────────────────────────────────────────────┤
│  STYLE (Visual Presentation)                │
│  Tailwind CSS + CVA → variants,             │
│  sizes, states                              │
├─────────────────────────────────────────────┤
│  COMPOSITION (Consumer)                     │
│  cn() utility → className override,         │
│  no specificity wars                        │
└─────────────────────────────────────────────┘
```

### 9.2 The `cn()` Utility

```typescript
// src/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

- `clsx`: Conditional class concatenation
- `tailwind-merge`: Resolves conflicting Tailwind classes (last wins)
- Enables consumers to override any style via `className` prop

### 9.3 CVA (Class Variance Authority) Pattern

Every component with visual variants uses CVA:

```typescript
import { cva, type VariantProps } from "class-variance-authority";

const buttonVariants = cva(
  // Base classes (always applied)
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-9 px-3 text-xs",
        default: "h-10 px-4 py-2",
        lg: "h-11 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
```

### 9.4 Component Template

Every UI component follows this structure:

```typescript
// src/components/ui/button.tsx
import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(/* ... */);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
```

### 9.5 Component Rules

| Rule | Rationale |
|---|---|
| Server Components by default | Minimize client JS bundle |
| `'use client'` only when needed | Interactive forms, DnD, animations, client state |
| `React.forwardRef` on every UI component | Focus management, ref forwarding |
| `asChild` via Radix `Slot` | Polymorphic rendering (render as `<a>`, `<Link>`, etc.) |
| Export variants AND component | Allow consumers to use variants independently |
| `cn()` for all className merging | Prevent specificity issues |
| No hardcoded colors or sizes | All values from design tokens |

---

## 10. Component Library

### 10.1 Primitives (src/components/ui/)

These are the foundational building blocks. Built on Radix UI + CVA + Tailwind.

| Component | Radix Primitive | Variants | Notes |
|---|---|---|---|
| `Button` | — | default, destructive, outline, secondary, ghost, link × sm, default, lg, icon | Primary CTA element |
| `Input` | — | default, error × default, sm, lg | With label/error integration |
| `Textarea` | — | default, error | Auto-resize option |
| `Select` | `@radix-ui/react-select` | default × default, sm | Native keyboard nav |
| `Checkbox` | `@radix-ui/react-checkbox` | — | Animated check |
| `Switch` | `@radix-ui/react-switch` | — | Toggle with spring animation |
| `Slider` | `@radix-ui/react-slider` | — | For theme customization |
| `Dialog` | `@radix-ui/react-dialog` | — | Modal with backdrop blur |
| `Sheet` | `@radix-ui/react-dialog` | top, right, bottom, left | Slide-out panels |
| `Dropdown` | `@radix-ui/react-dropdown-menu` | — | Context menus |
| `Tooltip` | `@radix-ui/react-tooltip` | — | 100ms delay default |
| `Tabs` | `@radix-ui/react-tabs` | — | Animated underline |
| `Accordion` | `@radix-ui/react-accordion` | — | Animated expand/collapse |
| `Avatar` | `@radix-ui/react-avatar` | sm, md, lg, xl × circle, rounded, square | With fallback initials |
| `Badge` | — | default, secondary, destructive, outline | Status indicators |
| `Card` | — | — | Surface container |
| `Separator` | `@radix-ui/react-separator` | horizontal, vertical | Dividers |
| `Skeleton` | — | — | Loading placeholder |
| `Toast` | — | default, destructive, success | Notification system |
| `Progress` | `@radix-ui/react-progress` | — | Animated fill |
| `Label` | `@radix-ui/react-label` | — | Form label |

### 10.2 Composite Components (src/components/dashboard/)

| Component | Description |
|---|---|
| `LinkCard` | Draggable link item with edit/delete actions |
| `LinkEditor` | Inline edit form for link title, URL, icon |
| `ThemePicker` | Grid of theme thumbnails with live preview |
| `ThemeCustomizer` | Sliders/pickers for theme customization |
| `AnalyticsChart` | Recharts wrapper with consistent styling |
| `PhonePreview` | iPhone frame with live profile preview |
| `ProfileHeader` | Avatar + name + bio editor |
| `SidebarNav` | Dashboard sidebar navigation |
| `TopBar` | Dashboard top bar with breadcrumbs |

### 10.3 Profile Components (src/components/profile/)

| Component | Description |
|---|---|
| `ProfileLayout` | Server component that applies theme |
| `ProfileAvatar` | Themed avatar with configurable shape/size |
| `ProfileBio` | Title + bio with theme typography |
| `LinkButton` | Themed link button with hover animation |
| `SocialIcons` | Social media icon row |
| `ProfileFooter` | "Powered by Link2Me" (free tier) |

---

## 11. Icons

### 11.1 Icon Library: Lucide React

```tsx
import { Link, Settings, BarChart3, Palette } from "lucide-react";
```

| Property | Value |
|---|---|
| Library | `lucide-react` |
| Default size | 20px (inline), 24px (standalone) |
| Stroke width | 2px (default), 1.5px (small icons) |
| Color | `currentColor` (inherits from text color) |
| Tree-shakable | Yes — only imported icons are bundled |

### 11.2 Social Icons

For social platform icons (Instagram, TikTok, YouTube, etc.), use a custom set or `simple-icons` to match brand guidelines. These are separate from the UI icon set.

### 11.3 Icon Sizing Rules

| Context | Size | Class |
|---|---|---|
| Inside buttons (sm) | 16px | `h-4 w-4` |
| Inside buttons (default) | 18px | `h-[18px] w-[18px]` |
| Inside buttons (lg) | 20px | `h-5 w-5` |
| Standalone (navigation) | 20px | `h-5 w-5` |
| Feature/empty state | 24px | `h-6 w-6` |
| Large illustration | 32px+ | `h-8 w-8` |

---

## 12. Dashboard Design

### 12.1 Visual Language

The dashboard uses a **Bento Grid** layout with card-based UI:

- Background: `--color-background` (very light gray / white)
- Cards: White surfaces with `shadow-sm`, `rounded-lg`
- Cards on hover: `shadow-md` transition
- Gaps between cards: `spacing-6` (24px)
- Card padding: `spacing-6` (24px)

### 12.2 Navigation

**Sidebar (Desktop):**
- Width: 240px
- Background: white with right border
- Nav items: 40px height, `rounded-md`, icon + label
- Active state: `bg-primary/10` with `text-primary`
- Hover: `bg-muted`

**Bottom Tab Bar (Mobile):**
- Fixed bottom, 64px height
- 4-5 items: icon + small label
- Active: `text-primary`, inactive: `text-muted-foreground`

### 12.3 Dashboard Color Accents

While the dashboard is primarily neutral, use color strategically:

| Element | Color | Usage |
|---|---|---|
| Primary actions | `bg-primary` | Save, Create, Publish buttons |
| Destructive actions | `bg-destructive` | Delete, Remove |
| Stats cards | Color-coded | Views: blue, Clicks: green, CTR: amber |
| Status badges | Semantic colors | Active: green, Inactive: gray, Scheduled: blue |
| Empty states | `text-muted-foreground` | Illustrations + helper text |

### 12.4 Glassmorphism Usage

Use sparingly for premium feel:

```css
.glass-panel {
  background: oklch(1 0 0 / 0.7);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid oklch(1 0 0 / 0.2);
}
```

Apply to: floating toolbar, phone preview frame, command palette overlay.

**Do NOT apply to:** data tables, form fields, primary content areas.

---

## 13. Public Profile Design

### 13.1 Profile Layout Structure

```
┌──────────────────────────────┐
│      Background              │ ← Full viewport, theme-controlled
│  ┌────────────────────────┐  │
│  │        Avatar          │  │ ← Configurable size/shape
│  │      Display Name      │  │ ← Theme typography
│  │         Bio            │  │
│  │   [Social Icons Row]   │  │ ← Optional, top or bottom
│  │                        │  │
│  │   ┌──────────────┐    │  │
│  │   │   Link 1      │    │  │ ← Theme button style
│  │   └──────────────┘    │  │
│  │   ┌──────────────┐    │  │
│  │   │   Link 2      │    │  │
│  │   └──────────────┘    │  │
│  │   ┌──────────────┐    │  │
│  │   │   Link 3      │    │  │
│  │   └──────────────┘    │  │
│  │         ...            │  │
│  │                        │  │
│  │  Powered by Link2Me   │  │ ← Free tier branding
│  └────────────────────────┘  │
└──────────────────────────────┘
```

### 13.2 Theme-to-CSS Pipeline

All public profile styling flows through design tokens:

```
ThemeConfig (JSON from DB)
    │
    ▼
Theme Renderer (server-side)
    │
    ├── Map to CSS Custom Properties
    │   --l2m-bg, --l2m-text, --l2m-accent, --l2m-btn-bg, etc.
    │
    ├── Generate Google Fonts <link> tag
    │
    ├── Compute animation keyframes
    │
    └── Inject into <head> as inline <style>
    │
    ▼
Profile HTML (fully styled, zero external CSS requests)
```

### 13.3 Profile Animation Classes

| Animation | Properties | Trigger |
|---|---|---|
| `fade` | opacity 0→1 | Page load |
| `slide-up` | opacity + translateY(20px→0) | Page load |
| `stagger` | Staggered fade+slide per element | Page load, 50ms between |
| `lift` | translateY(-2px) + shadow increase | Link hover |
| `glow` | box-shadow glow in accent color | Link hover |
| `scale` | scale(1.02) | Link hover |
| `shake` | rotateZ micro-shake | Link hover (playful) |

### 13.4 Performance Constraints for Profiles

- Total page weight: **< 100KB gzipped** (HTML + CSS + JS)
- Zero external CSS files (inline `<style>` only)
- Google Fonts loaded via `<link rel="preconnect">` + display=swap
- Analytics script: **< 1KB** inline
- No client-side React hydration on public profiles (pure HTML + minimal JS)

---

## 14. Dark Mode

### 14.1 Implementation: Class-Based Toggle

```css
/* Light mode (default) */
:root {
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.145 0 0);
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.145 0 0);
  --color-primary: oklch(0.55 0.2 260);
  --color-primary-foreground: oklch(0.985 0 0);
  --color-muted: oklch(0.97 0.01 260);
  --color-muted-foreground: oklch(0.556 0 0);
  --color-border: oklch(0.922 0 0);
  /* ... all tokens ... */
}

/* Dark mode */
.dark {
  --color-background: oklch(0.145 0.01 260);
  --color-foreground: oklch(0.985 0 0);
  --color-card: oklch(0.19 0.01 260);
  --color-card-foreground: oklch(0.985 0 0);
  --color-primary: oklch(0.7 0.18 260);
  --color-primary-foreground: oklch(0.145 0 0);
  --color-muted: oklch(0.22 0.01 260);
  --color-muted-foreground: oklch(0.65 0 0);
  --color-border: oklch(0.28 0.01 260);
  /* ... all tokens ... */
}
```

### 14.2 Dark Mode Rules

| Rule | Detail |
|---|---|
| Background | Near-black with subtle brand tint, NEVER pure `#000000` |
| Surfaces | Progressively lighter layers (background < card < popover) |
| Shadows | Reduced opacity, darker values (shadows barely visible on dark) |
| Primary | Lighten the primary color for dark backgrounds |
| Borders | Lighter than surface but still subtle |
| Images | Consider `brightness(0.9)` filter to reduce eye strain |

### 14.3 Dashboard-Only

Dark mode applies to the **dashboard only** (authenticated area). Public profiles use their own theme-controlled colors and do not follow the system dark mode.

---

## 15. Responsive Strategy

### 15.1 Mobile-First Breakpoints

Design for **375px** first, then enhance upward:

```css
@theme {
  --breakpoint-sm: 40rem;    /* 640px  — Large phones, small tablets */
  --breakpoint-md: 48rem;    /* 768px  — Tablets */
  --breakpoint-lg: 64rem;    /* 1024px — Laptops */
  --breakpoint-xl: 80rem;    /* 1280px — Desktops */
}
```

### 15.2 Responsive Patterns

| Pattern | Mobile | Tablet | Desktop |
|---|---|---|---|
| Dashboard nav | Bottom tab bar | Collapsed sidebar (64px) | Full sidebar (240px) |
| Phone preview | Hidden (toggle button) | Hidden (toggle button) | Always visible |
| Card grid | Single column | 2 columns | 3-4 columns |
| Modals | Full-screen sheet | Centered dialog | Centered dialog |
| Tables | Card list view | Scrollable table | Full table |
| Typography | Base scale | Base scale | Slightly larger |

### 15.3 Touch Targets

All interactive elements must meet minimum touch target sizes:

| Element | Minimum Size | Padding |
|---|---|---|
| Buttons | 44x44px | Achieved via padding, not width/height |
| Nav items | 44x44px | `py-3 px-4` minimum |
| Links in lists | 44px height | `py-3` minimum |
| Icon buttons | 44x44px | `p-2.5` with 20px icon |
| Checkboxes/Radio | 44x44px | Clickable label area |

---

## 16. Accessibility

### 16.1 Standards

| Standard | Requirement |
|---|---|
| WCAG | 2.1 AA minimum |
| Color contrast | 4.5:1 (normal text), 3:1 (large text, UI) |
| Focus indicators | Visible ring on all interactive elements |
| Keyboard navigation | Full tab-through, Enter/Space activation |
| Screen readers | Semantic HTML + ARIA via Radix primitives |
| Motion | `prefers-reduced-motion` respected everywhere |

### 16.2 Focus Styling

```css
/* Global focus ring */
*:focus-visible {
  outline: 2px solid var(--color-ring);
  outline-offset: 2px;
}

/* Tailwind class pattern */
.focus-ring {
  @apply focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2;
}
```

### 16.3 Semantic HTML Requirements

| Element | Requirement |
|---|---|
| Navigation | `<nav>` with `aria-label` |
| Main content | `<main>` landmark |
| Headings | Hierarchical (h1 → h2 → h3), one `<h1>` per page |
| Buttons | `<button>` (never `<div onClick>`), descriptive text |
| Links | `<a>` with meaningful text (never "click here") |
| Forms | `<label>` associated, error descriptions linked with `aria-describedby` |
| Images | `alt` text always (empty `alt=""` for decorative) |
| Loading | `aria-busy`, skeleton placeholders, status announcements |

---

## 17. Performance Budgets

### 17.1 Core Web Vitals Targets

| Metric | Target | Tool |
|---|---|---|
| FCP (First Contentful Paint) | < 0.8s | Lighthouse |
| LCP (Largest Contentful Paint) | < 1.2s | Lighthouse |
| CLS (Cumulative Layout Shift) | < 0.05 | Lighthouse |
| TBT (Total Blocking Time) | < 100ms | Lighthouse |
| TTI (Time to Interactive) | < 1.5s | Lighthouse |
| Lighthouse Score | > 95 | Lighthouse CI |

### 17.2 Bundle Budgets

| Asset | Budget | Notes |
|---|---|---|
| Public profile page | < 100KB gzipped | HTML + inline CSS + analytics JS |
| Dashboard initial load | < 250KB JS gzipped | Split by route |
| Individual component | < 15KB JS | Tree-shake aggressively |
| Framer Motion (lazy) | < 40KB | LazyMotion + domAnimation only |
| Total images per page | < 500KB | WebP/AVIF, lazy-loaded |
| Google Fonts per profile | < 50KB | Variable font, display=swap |

### 17.3 Animation Performance

| Requirement | Target |
|---|---|
| Frame rate | 60fps (16.7ms/frame) |
| Animated properties | `transform` and `opacity` ONLY |
| Layout thrashing | Zero (no read-write cycles in animation loop) |
| `will-change` elements | Max 5 per viewport |
| Main thread blocking | < 50ms during any animation |

---

## 18. File Structure

### 18.1 Design System Files

```
src/
├── app/
│   └── globals.css              ← @theme tokens + CSS variables + dark mode
│
├── components/
│   └── ui/                      ← Primitive UI components
│       ├── button.tsx
│       ├── input.tsx
│       ├── dialog.tsx
│       ├── card.tsx
│       ├── badge.tsx
│       ├── avatar.tsx
│       ├── skeleton.tsx
│       ├── toast.tsx
│       ├── tooltip.tsx
│       ├── tabs.tsx
│       ├── select.tsx
│       ├── switch.tsx
│       ├── slider.tsx
│       ├── dropdown-menu.tsx
│       ├── sheet.tsx
│       ├── separator.tsx
│       ├── progress.tsx
│       ├── label.tsx
│       └── accordion.tsx
│
├── lib/
│   ├── utils.ts                 ← cn() utility
│   └── motion.ts                ← Framer Motion presets (springs, transitions, variants)
│
└── themes/
    ├── theme-renderer.ts        ← ThemeConfig → CSS custom properties
    ├── theme-schema.ts          ← Zod schema for ThemeConfig
    └── presets/                  ← 10 default theme JSON configs
        ├── clean-slate.json
        ├── midnight.json
        ├── sunset-glow.json
        ├── ocean-breeze.json
        ├── neon-pop.json
        ├── pastel-dream.json
        ├── corporate-blue.json
        ├── forest.json
        ├── candy.json
        └── monochrome.json
```

### 18.2 Naming Conventions

| Item | Convention | Example |
|---|---|---|
| Component files | kebab-case.tsx | `link-card.tsx` |
| Component names | PascalCase | `LinkCard` |
| CSS variables | kebab-case with prefix | `--color-primary`, `--l2m-bg` |
| Tailwind classes | standard utility | `bg-primary text-foreground` |
| Motion presets | camelCase | `springs.snappy`, `variants.fadeUp` |
| Theme files | kebab-case.json | `neon-pop.json` |

---

## Appendix A: Complete `globals.css` Template

```css
@import "tailwindcss";

/* ============================================
   DESIGN TOKENS — Tailwind v4 @theme
   ============================================ */

@theme {
  /* ─── FONTS ─── */
  --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-display: "Poppins", sans-serif;
  --font-mono: "Fira Code", "JetBrains Mono", ui-monospace, monospace;

  /* ─── SPACING (4px base) ─── */
  --spacing: 0.25rem;

  /* ─── BORDER RADIUS ─── */
  --radius-sm: calc(var(--radius) - 4px);
  --radius-md: calc(var(--radius) - 2px);
  --radius-lg: var(--radius);
  --radius-xl: calc(var(--radius) + 4px);
  --radius-2xl: calc(var(--radius) + 8px);
  --radius-full: 9999px;

  /* ─── SHADOWS (brand-tinted) ─── */
  --shadow-xs: 0 1px 2px 0 oklch(0.3 0.02 260 / 0.05);
  --shadow-sm: 0 1px 3px 0 oklch(0.3 0.02 260 / 0.08),
               0 1px 2px -1px oklch(0.3 0.02 260 / 0.08);
  --shadow-md: 0 4px 6px -1px oklch(0.3 0.02 260 / 0.08),
               0 2px 4px -2px oklch(0.3 0.02 260 / 0.06);
  --shadow-lg: 0 10px 15px -3px oklch(0.3 0.02 260 / 0.08),
               0 4px 6px -4px oklch(0.3 0.02 260 / 0.06);
  --shadow-xl: 0 20px 25px -5px oklch(0.3 0.02 260 / 0.1),
               0 8px 10px -6px oklch(0.3 0.02 260 / 0.06);
  --shadow-2xl: 0 25px 50px -12px oklch(0.3 0.02 260 / 0.2);

  /* ─── EASINGS ─── */
  --ease-spring: cubic-bezier(0.34, 1.56, 0.64, 1);
  --ease-smooth: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-snappy: cubic-bezier(0.4, 0, 0.2, 1);

  /* ─── ANIMATIONS ─── */
  --animate-fade-in: fade-in 0.3s var(--ease-smooth);
  --animate-scale-in: scale-in 0.2s var(--ease-spring);
  --animate-slide-up: slide-up 0.3s var(--ease-smooth);
  --animate-shimmer: shimmer 1.5s ease-in-out infinite;

  @keyframes fade-in {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes scale-in {
    from { opacity: 0; transform: scale(0.95); }
    to { opacity: 1; transform: scale(1); }
  }

  @keyframes slide-up {
    from { opacity: 0; transform: translateY(8px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes shimmer {
    0%, 100% { opacity: 0.4; }
    50% { opacity: 0.8; }
  }

  /* ─── BREAKPOINTS ─── */
  --breakpoint-sm: 40rem;
  --breakpoint-md: 48rem;
  --breakpoint-lg: 64rem;
  --breakpoint-xl: 80rem;
}

/* ============================================
   CSS VARIABLES — Light Mode (Default)
   ============================================ */

:root {
  --radius: 0.625rem;

  /* Foundation */
  --color-background: oklch(0.985 0 0);
  --color-foreground: oklch(0.145 0 0);

  /* Surfaces */
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.145 0 0);
  --color-popover: oklch(1 0 0);
  --color-popover-foreground: oklch(0.145 0 0);

  /* Interactive */
  --color-primary: oklch(0.55 0.2 260);
  --color-primary-foreground: oklch(0.985 0 0);
  --color-secondary: oklch(0.97 0.01 260);
  --color-secondary-foreground: oklch(0.205 0 0);

  /* Utility */
  --color-muted: oklch(0.97 0.01 260);
  --color-muted-foreground: oklch(0.556 0 0);
  --color-accent: oklch(0.97 0.01 260);
  --color-accent-foreground: oklch(0.205 0 0);
  --color-destructive: oklch(0.577 0.245 27.325);
  --color-destructive-foreground: oklch(0.985 0 0);

  /* Functional */
  --color-success: oklch(0.6 0.19 145);
  --color-success-foreground: oklch(0.985 0 0);
  --color-warning: oklch(0.75 0.18 85);
  --color-warning-foreground: oklch(0.2 0.05 85);
  --color-info: oklch(0.6 0.15 240);
  --color-info-foreground: oklch(0.985 0 0);

  /* Structural */
  --color-border: oklch(0.922 0 0);
  --color-input: oklch(0.922 0 0);
  --color-ring: oklch(0.55 0.2 260);

  /* Sidebar */
  --color-sidebar: oklch(0.985 0 0);
  --color-sidebar-foreground: oklch(0.145 0 0);
  --color-sidebar-border: oklch(0.922 0 0);
  --color-sidebar-accent: oklch(0.97 0.01 260);
  --color-sidebar-accent-foreground: oklch(0.205 0 0);
}

/* ============================================
   CSS VARIABLES — Dark Mode
   ============================================ */

.dark {
  --color-background: oklch(0.145 0.01 260);
  --color-foreground: oklch(0.985 0 0);

  --color-card: oklch(0.19 0.01 260);
  --color-card-foreground: oklch(0.985 0 0);
  --color-popover: oklch(0.19 0.01 260);
  --color-popover-foreground: oklch(0.985 0 0);

  --color-primary: oklch(0.7 0.18 260);
  --color-primary-foreground: oklch(0.145 0 0);
  --color-secondary: oklch(0.22 0.01 260);
  --color-secondary-foreground: oklch(0.985 0 0);

  --color-muted: oklch(0.22 0.01 260);
  --color-muted-foreground: oklch(0.65 0 0);
  --color-accent: oklch(0.22 0.01 260);
  --color-accent-foreground: oklch(0.985 0 0);
  --color-destructive: oklch(0.704 0.191 22.216);
  --color-destructive-foreground: oklch(0.985 0 0);

  --color-success: oklch(0.7 0.17 145);
  --color-success-foreground: oklch(0.145 0 0);
  --color-warning: oklch(0.8 0.16 85);
  --color-warning-foreground: oklch(0.145 0 0);
  --color-info: oklch(0.7 0.13 240);
  --color-info-foreground: oklch(0.145 0 0);

  --color-border: oklch(0.28 0.01 260);
  --color-input: oklch(0.28 0.01 260);
  --color-ring: oklch(0.7 0.18 260);

  --color-sidebar: oklch(0.17 0.01 260);
  --color-sidebar-foreground: oklch(0.985 0 0);
  --color-sidebar-border: oklch(0.28 0.01 260);
  --color-sidebar-accent: oklch(0.22 0.01 260);
  --color-sidebar-accent-foreground: oklch(0.985 0 0);
}

/* ============================================
   BASE STYLES
   ============================================ */

@layer base {
  * {
    border-color: var(--color-border);
  }

  body {
    background-color: var(--color-background);
    color: var(--color-foreground);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
}
```

---

## Appendix B: Motion Presets File Template

```typescript
// src/lib/motion.ts

import type { Transition, Variants } from "framer-motion";

// ─── SPRING PRESETS ───

export const springs = {
  snappy: { type: "spring", stiffness: 400, damping: 30 } as const,
  smooth: { type: "spring", stiffness: 300, damping: 25, mass: 0.8 } as const,
  bouncy: { type: "spring", stiffness: 200, damping: 15, mass: 0.5 } as const,
  gentle: { type: "spring", stiffness: 100, damping: 10, mass: 1 } as const,
} satisfies Record<string, Transition>;

// ─── DURATION PRESETS ───

export const durations = {
  instant: 0,
  fast: 0.1,
  normal: 0.2,
  moderate: 0.3,
  slow: 0.5,
} as const;

// ─── EASING PRESETS ───

export const easings = {
  spring: [0.34, 1.56, 0.64, 1] as const,
  smooth: [0.16, 1, 0.3, 1] as const,
  snappy: [0.4, 0, 0.2, 1] as const,
  easeIn: [0.4, 0, 1, 1] as const,
  easeOut: [0, 0, 0.2, 1] as const,
};

// ─── TRANSITION PRESETS ───

export const transitions = {
  fade: { duration: durations.normal, ease: easings.smooth } as const,
  page: { duration: durations.moderate, ease: easings.smooth } as const,
  theme: { duration: 0.4, ease: easings.snappy } as const,
  micro: { duration: durations.fast, ease: easings.smooth } as const,
} satisfies Record<string, Transition>;

// ─── VARIANT PRESETS ───

export const variants = {
  fadeUp: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -4 },
  },

  fadeDown: {
    initial: { opacity: 0, y: -8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 4 },
  },

  scaleIn: {
    initial: { opacity: 0, scale: 0.95 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },

  slideRight: {
    initial: { opacity: 0, x: -16 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 16 },
  },

  slideLeft: {
    initial: { opacity: 0, x: 16 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -16 },
  },

  staggerContainer: {
    animate: {
      transition: { staggerChildren: 0.05, delayChildren: 0.1 },
    },
  },

  staggerChild: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
  },
} satisfies Record<string, Variants>;

// ─── HOVER/TAP PRESETS ───

export const interactions = {
  /** Standard button/card hover */
  lift: {
    whileHover: { y: -2, transition: springs.snappy },
    whileTap: { scale: 0.97, transition: { duration: 0.08 } },
  },

  /** Subtle scale hover */
  scale: {
    whileHover: { scale: 1.02, transition: springs.snappy },
    whileTap: { scale: 0.98, transition: { duration: 0.08 } },
  },

  /** Glow effect (combine with CSS shadow transition) */
  glow: {
    whileHover: { scale: 1.01, transition: springs.snappy },
    whileTap: { scale: 0.99, transition: { duration: 0.08 } },
  },
} as const;
```

---

## Appendix C: Quick Reference Card

### Token Cheat Sheet

| What | Tailwind Class | CSS Variable |
|---|---|---|
| Primary background | `bg-primary` | `var(--color-primary)` |
| Primary text | `text-primary-foreground` | `var(--color-primary-foreground)` |
| Card surface | `bg-card` | `var(--color-card)` |
| Muted text | `text-muted-foreground` | `var(--color-muted-foreground)` |
| Destructive | `bg-destructive` | `var(--color-destructive)` |
| Border | `border-border` | `var(--color-border)` |
| Focus ring | `ring-ring` | `var(--color-ring)` |
| Standard radius | `rounded-lg` | `var(--radius-lg)` |
| Small shadow | `shadow-sm` | `var(--shadow-sm)` |
| Sans font | `font-sans` | `var(--font-sans)` |
| Display font | `font-display` | `var(--font-display)` |

### Decision Framework

```
Need a new color? → Add to semantic tokens, not hardcode
Need a new component? → Check Radix UI for headless primitive first
Need animation? → Use transform + opacity ONLY → check presets in motion.ts
Need spacing? → Use spacing scale (multiples of 4px)
Need responsiveness? → Mobile-first → sm: → md: → lg:
Need dark mode? → Update .dark {} CSS variables
```

---

*Link2Me Design Master v1.0 — The single source of truth for visual implementation.*
