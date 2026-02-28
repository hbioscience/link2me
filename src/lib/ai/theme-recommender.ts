import type { ThemeConfig } from '@/types/theme';
import { defaultThemes, type DefaultTheme } from '@/themes/default-themes';

// ─── Types ────────────────────────────────────────────────────────────────────

type ProfileCategory =
  | 'creative'
  | 'business'
  | 'tech'
  | 'lifestyle'
  | 'education'
  | 'entertainment'
  | 'personal';

type ColorMood = 'warm' | 'cool' | 'vibrant' | 'muted' | 'dark' | 'light';
type StyleVibe = 'minimal' | 'bold' | 'playful' | 'professional' | 'elegant';

export interface ProfileAnalysis {
  primaryCategory: ProfileCategory;
  secondaryCategory: ProfileCategory | null;
  colorMood: ColorMood;
  styleVibe: StyleVibe;
  keywords: string[];
}

export interface ThemeSuggestion {
  themeId: string;
  themeName: string;
  matchScore: number;
  reason: string;
  config: ThemeConfig;
}

interface ProfileData {
  title: string;
  bio: string;
  links: Array<{ title: string; url: string }>;
}

// ─── Keyword dictionaries ─────────────────────────────────────────────────────

const categoryKeywords: Record<ProfileCategory, string[]> = {
  creative: [
    'artist', 'design', 'designer', 'illustrator', 'photographer', 'creative',
    'portfolio', 'art', 'music', 'musician', 'painter', 'filmmaker', 'writer',
    'author', 'studio', 'craft', 'animation', 'graphic', 'visual', 'draw',
    'sketch', 'canvas', 'gallery', 'exhibit', 'dribbble', 'behance', 'deviantart',
  ],
  business: [
    'ceo', 'founder', 'entrepreneur', 'startup', 'business', 'company',
    'consultant', 'advisor', 'investor', 'marketing', 'brand', 'agency',
    'corporate', 'professional', 'manager', 'director', 'executive', 'sales',
    'strategy', 'finance', 'linkedin', 'calendly',
  ],
  tech: [
    'developer', 'engineer', 'software', 'code', 'coding', 'programmer',
    'web', 'app', 'tech', 'data', 'ai', 'machine learning', 'devops',
    'frontend', 'backend', 'fullstack', 'react', 'python', 'javascript',
    'github', 'gitlab', 'stackoverflow', 'npm', 'hackathon', 'api',
  ],
  lifestyle: [
    'travel', 'food', 'fitness', 'health', 'wellness', 'yoga', 'fashion',
    'beauty', 'style', 'blog', 'blogger', 'influencer', 'vlog', 'recipe',
    'cooking', 'gym', 'workout', 'mindfulness', 'meditation', 'lifestyle',
    'instagram', 'pinterest', 'tiktok',
  ],
  education: [
    'teacher', 'professor', 'tutor', 'course', 'learn', 'education',
    'student', 'university', 'school', 'academy', 'lecture', 'training',
    'mentor', 'coach', 'workshop', 'curriculum', 'research', 'scholar',
    'udemy', 'coursera', 'teachable',
  ],
  entertainment: [
    'streamer', 'gamer', 'gaming', 'youtube', 'youtuber', 'twitch',
    'podcast', 'podcaster', 'content creator', 'video', 'stream', 'live',
    'comedy', 'comedian', 'actor', 'actress', 'performer', 'dj', 'rapper',
    'singer', 'band', 'spotify', 'soundcloud', 'discord',
  ],
  personal: [
    'personal', 'about me', 'links', 'connect', 'contact', 'hi',
    'hello', 'welcome', 'bio', 'my', 'me', 'profile',
  ],
};

// Map profile categories to best-matching default theme categories and slugs
const categoryThemeMap: Record<ProfileCategory, { slugs: string[]; mood: ColorMood; vibe: StyleVibe }> = {
  creative: { slugs: ['pastel-dream', 'sunset-glow', 'candy'], mood: 'vibrant', vibe: 'playful' },
  business: { slugs: ['corporate-blue', 'clean-slate', 'monochrome'], mood: 'light', vibe: 'professional' },
  tech: { slugs: ['midnight', 'neon-pop', 'monochrome'], mood: 'dark', vibe: 'minimal' },
  lifestyle: { slugs: ['sunset-glow', 'ocean-breeze', 'candy'], mood: 'warm', vibe: 'playful' },
  education: { slugs: ['ocean-breeze', 'clean-slate', 'corporate-blue'], mood: 'cool', vibe: 'professional' },
  entertainment: { slugs: ['neon-pop', 'candy', 'sunset-glow'], mood: 'vibrant', vibe: 'bold' },
  personal: { slugs: ['clean-slate', 'ocean-breeze', 'forest'], mood: 'light', vibe: 'minimal' },
};

const categoryReasons: Record<ProfileCategory, string> = {
  creative: 'Great for creative portfolios and artistic profiles',
  business: 'Professional and clean, perfect for business profiles',
  tech: 'Modern and sleek, ideal for tech professionals',
  lifestyle: 'Vibrant and inviting, great for lifestyle content',
  education: 'Clear and trustworthy, perfect for educators',
  entertainment: 'Bold and eye-catching, ideal for content creators',
  personal: 'Clean and versatile, works for any personal page',
};

// ─── Analysis ─────────────────────────────────────────────────────────────────

function tokenize(text: string): string[] {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
}

function countCategoryMatches(tokens: string[]): Record<ProfileCategory, number> {
  const text = tokens.join(' ');
  const scores: Record<ProfileCategory, number> = {
    creative: 0,
    business: 0,
    tech: 0,
    lifestyle: 0,
    education: 0,
    entertainment: 0,
    personal: 0,
  };

  for (const [category, keywords] of Object.entries(categoryKeywords)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        // Multi-word keywords get a bonus
        scores[category as ProfileCategory] += keyword.includes(' ') ? 2 : 1;
      }
    }
  }

  return scores;
}

export function analyzeProfile(profileData: ProfileData): ProfileAnalysis {
  const allText = [
    profileData.title,
    profileData.bio,
    ...profileData.links.map((l) => `${l.title} ${l.url}`),
  ].join(' ');

  const tokens = tokenize(allText);
  const scores = countCategoryMatches(tokens);

  // Sort categories by score descending
  const sorted = (Object.entries(scores) as Array<[ProfileCategory, number]>)
    .sort((a, b) => b[1] - a[1]);

  const primary = sorted[0]?.[1] && sorted[0][1] > 0
    ? sorted[0][0]
    : 'personal';

  const secondary = sorted[1]?.[1] && sorted[1][1] > 0
    ? sorted[1][0]
    : null;

  const mapping = categoryThemeMap[primary];

  // Collect matched keywords for display
  const matchedKeywords: string[] = [];
  for (const keyword of categoryKeywords[primary]) {
    if (allText.toLowerCase().includes(keyword)) {
      matchedKeywords.push(keyword);
    }
  }

  return {
    primaryCategory: primary,
    secondaryCategory: secondary,
    colorMood: mapping.mood,
    styleVibe: mapping.vibe,
    keywords: matchedKeywords.slice(0, 5),
  };
}

// ─── Recommendations ──────────────────────────────────────────────────────────

function findThemeBySlug(slug: string): DefaultTheme | undefined {
  return defaultThemes.find((t) => t.slug === slug);
}

function computeMatchScore(
  themeSlug: string,
  analysis: ProfileAnalysis
): number {
  const primarySlugs = categoryThemeMap[analysis.primaryCategory].slugs;
  const secondarySlugs = analysis.secondaryCategory
    ? categoryThemeMap[analysis.secondaryCategory].slugs
    : [];

  let score = 50; // Base score

  // Primary category match
  const primaryIndex = primarySlugs.indexOf(themeSlug);
  if (primaryIndex === 0) score += 40;
  else if (primaryIndex === 1) score += 30;
  else if (primaryIndex === 2) score += 20;

  // Secondary category bonus
  const secondaryIndex = secondarySlugs.indexOf(themeSlug);
  if (secondaryIndex >= 0) score += 10 - secondaryIndex * 3;

  // Cap at 98 — only a human can get 100
  return Math.min(score, 98);
}

export function recommendThemes(analysis: ProfileAnalysis): ThemeSuggestion[] {
  const primarySlugs = categoryThemeMap[analysis.primaryCategory].slugs;
  const suggestions: ThemeSuggestion[] = [];

  for (const slug of primarySlugs) {
    const theme = findThemeBySlug(slug);
    if (!theme) continue;

    const matchScore = computeMatchScore(slug, analysis);
    suggestions.push({
      themeId: `default-${theme.slug}`,
      themeName: theme.name,
      matchScore,
      reason: categoryReasons[analysis.primaryCategory],
      config: theme.config,
    });
  }

  // Sort by score descending, take top 3
  return suggestions
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3);
}

// ─── Custom theme generation ──────────────────────────────────────────────────

const moodPalettes: Record<ColorMood, ThemeConfig['colors']> = {
  warm: {
    background: '#fff7ed',
    backgroundType: 'solid',
    text: '#7c2d12',
    textSecondary: '#c2410c',
    accent: '#f97316',
    buttonBg: '#fed7aa',
    buttonText: '#7c2d12',
    buttonHoverBg: '#fdba74',
  },
  cool: {
    background: '#f0f9ff',
    backgroundType: 'solid',
    text: '#0c4a6e',
    textSecondary: '#0369a1',
    accent: '#0ea5e9',
    buttonBg: '#e0f2fe',
    buttonText: '#0c4a6e',
    buttonHoverBg: '#bae6fd',
  },
  vibrant: {
    background: '#fdf4ff',
    backgroundType: 'gradient',
    backgroundValue: 'linear-gradient(135deg, #c084fc 0%, #818cf8 50%, #38bdf8 100%)',
    text: '#ffffff',
    textSecondary: 'rgba(255,255,255,0.85)',
    accent: '#e879f9',
    buttonBg: 'rgba(255,255,255,0.2)',
    buttonText: '#ffffff',
    buttonHoverBg: 'rgba(255,255,255,0.35)',
  },
  muted: {
    background: '#f5f5f4',
    backgroundType: 'solid',
    text: '#44403c',
    textSecondary: '#78716c',
    accent: '#a8a29e',
    buttonBg: '#e7e5e4',
    buttonText: '#44403c',
    buttonHoverBg: '#d6d3d1',
  },
  dark: {
    background: '#0a0a0a',
    backgroundType: 'solid',
    text: '#fafafa',
    textSecondary: '#a3a3a3',
    accent: '#818cf8',
    buttonBg: '#1c1c1c',
    buttonText: '#fafafa',
    buttonHoverBg: '#2a2a2a',
  },
  light: {
    background: '#ffffff',
    backgroundType: 'solid',
    text: '#171717',
    textSecondary: '#525252',
    accent: '#4f46e5',
    buttonBg: '#f5f5f5',
    buttonText: '#171717',
    buttonHoverBg: '#e5e5e5',
  },
};

const vibeStyles: Record<StyleVibe, Pick<ThemeConfig, 'buttons' | 'typography' | 'animations'>> = {
  minimal: {
    typography: { fontFamily: 'Inter', titleSize: 22, bioSize: 14, linkSize: 14, fontWeight: 400 },
    buttons: { style: 'ghost', borderRadius: 8, borderWidth: 1, borderColor: '#e5e5e5', shadow: 'none', padding: 'normal' },
    animations: { pageEntrance: 'fade', linkHover: 'lift', backgroundAnimation: 'none' },
  },
  bold: {
    typography: { fontFamily: 'Space Grotesk', titleSize: 28, bioSize: 16, linkSize: 16, fontWeight: 700 },
    buttons: { style: 'filled', borderRadius: 12, borderWidth: 0, borderColor: 'transparent', shadow: 'md', padding: 'spacious' },
    animations: { pageEntrance: 'stagger', linkHover: 'scale', backgroundAnimation: 'none' },
  },
  playful: {
    typography: { fontFamily: 'DM Sans', titleSize: 26, bioSize: 15, linkSize: 15, fontWeight: 600 },
    buttons: { style: 'filled', borderRadius: 50, borderWidth: 0, borderColor: 'transparent', shadow: 'sm', padding: 'spacious' },
    animations: { pageEntrance: 'slide-up', linkHover: 'scale', backgroundAnimation: 'gradient-shift' },
  },
  professional: {
    typography: { fontFamily: 'Inter', titleSize: 24, bioSize: 14, linkSize: 14, fontWeight: 500 },
    buttons: { style: 'filled', borderRadius: 6, borderWidth: 0, borderColor: 'transparent', shadow: 'sm', padding: 'normal' },
    animations: { pageEntrance: 'fade', linkHover: 'lift', backgroundAnimation: 'none' },
  },
  elegant: {
    typography: { fontFamily: 'DM Sans', titleSize: 24, bioSize: 15, linkSize: 15, fontWeight: 400 },
    buttons: { style: 'outlined', borderRadius: 0, borderWidth: 1, borderColor: '#d4d4d4', shadow: 'none', padding: 'normal' },
    animations: { pageEntrance: 'fade', linkHover: 'lift', backgroundAnimation: 'none' },
  },
};

export function generateCustomConfig(analysis: ProfileAnalysis): ThemeConfig {
  const palette = moodPalettes[analysis.colorMood];
  const style = vibeStyles[analysis.styleVibe];

  // For outlined buttons, use accent as border color
  const buttonBorderColor = style.buttons.style === 'outlined'
    ? palette.accent
    : style.buttons.borderColor;

  return {
    layout: 'stack',
    contentWidth: 'medium',
    contentAlignment: 'center',
    spacing: 'normal',
    colors: { ...palette },
    typography: { ...style.typography },
    buttons: { ...style.buttons, borderColor: buttonBorderColor },
    avatar: {
      size: 'lg',
      shape: 'circle',
      border: true,
      borderColor: palette.accent,
    },
    animations: { ...style.animations },
    socialIcons: {
      style: style.buttons.style === 'outlined' ? 'outlined' : 'minimal',
      position: 'bottom',
      size: 'md',
    },
  };
}
