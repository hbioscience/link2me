import type { ThemeConfig } from '@/types/theme';

export interface DefaultTheme {
  name: string;
  slug: string;
  category: 'minimal' | 'bold' | 'artistic' | 'corporate' | 'dark' | 'colorful';
  config: ThemeConfig;
}

export const defaultThemes: DefaultTheme[] = [
  // 1. Clean Slate — minimal
  {
    name: 'Clean Slate',
    slug: 'clean-slate',
    category: 'minimal',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'normal',
      colors: {
        background: '#ffffff',
        backgroundType: 'solid',
        text: '#111827',
        textSecondary: '#6b7280',
        accent: '#4f46e5',
        buttonBg: '#f3f4f6',
        buttonText: '#111827',
        buttonHoverBg: '#e5e7eb',
      },
      typography: {
        fontFamily: 'Inter',
        titleSize: 24,
        bioSize: 15,
        linkSize: 15,
        fontWeight: 500,
      },
      buttons: {
        style: 'shadow',
        borderRadius: 12,
        borderWidth: 0,
        borderColor: 'transparent',
        shadow: 'sm',
        padding: 'normal',
      },
      avatar: {
        size: 'lg',
        shape: 'circle',
        border: false,
        borderColor: 'transparent',
      },
      animations: {
        pageEntrance: 'fade',
        linkHover: 'lift',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'minimal',
        position: 'bottom',
        size: 'md',
      },
    },
  },

  // 2. Midnight — dark
  {
    name: 'Midnight',
    slug: 'midnight',
    category: 'dark',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'normal',
      colors: {
        background: '#0f172a',
        backgroundType: 'solid',
        text: '#f8fafc',
        textSecondary: '#94a3b8',
        accent: '#818cf8',
        buttonBg: '#1e293b',
        buttonText: '#f8fafc',
        buttonHoverBg: '#334155',
      },
      typography: {
        fontFamily: 'Inter',
        titleSize: 26,
        bioSize: 15,
        linkSize: 15,
        fontWeight: 500,
      },
      buttons: {
        style: 'filled',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#334155',
        shadow: 'none',
        padding: 'normal',
      },
      avatar: {
        size: 'lg',
        shape: 'circle',
        border: true,
        borderColor: '#818cf8',
      },
      animations: {
        pageEntrance: 'fade',
        linkHover: 'glow',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'outlined',
        position: 'bottom',
        size: 'md',
      },
    },
  },

  // 3. Sunset Glow — colorful
  {
    name: 'Sunset Glow',
    slug: 'sunset-glow',
    category: 'colorful',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'normal',
      colors: {
        background: '#f97316',
        backgroundType: 'gradient',
        backgroundValue: 'linear-gradient(135deg, #f97316 0%, #ec4899 50%, #a855f7 100%)',
        text: '#ffffff',
        textSecondary: 'rgba(255,255,255,0.8)',
        accent: '#fbbf24',
        buttonBg: 'rgba(255,255,255,0.2)',
        buttonText: '#ffffff',
        buttonHoverBg: 'rgba(255,255,255,0.3)',
      },
      typography: {
        fontFamily: 'Inter',
        titleSize: 28,
        bioSize: 16,
        linkSize: 15,
        fontWeight: 600,
      },
      buttons: {
        style: 'filled',
        borderRadius: 50,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
        shadow: 'none',
        padding: 'normal',
      },
      avatar: {
        size: 'lg',
        shape: 'circle',
        border: true,
        borderColor: 'rgba(255,255,255,0.6)',
      },
      animations: {
        pageEntrance: 'slide-up',
        linkHover: 'scale',
        backgroundAnimation: 'gradient-shift',
      },
      socialIcons: {
        style: 'filled',
        position: 'bottom',
        size: 'md',
      },
    },
  },

  // 4. Ocean Breeze — minimal
  {
    name: 'Ocean Breeze',
    slug: 'ocean-breeze',
    category: 'minimal',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'relaxed',
      colors: {
        background: '#f0f9ff',
        backgroundType: 'solid',
        text: '#0c4a6e',
        textSecondary: '#0369a1',
        accent: '#0ea5e9',
        buttonBg: '#ffffff',
        buttonText: '#0c4a6e',
        buttonHoverBg: '#e0f2fe',
      },
      typography: {
        fontFamily: 'Inter',
        titleSize: 24,
        bioSize: 15,
        linkSize: 15,
        fontWeight: 400,
      },
      buttons: {
        style: 'shadow',
        borderRadius: 14,
        borderWidth: 0,
        borderColor: 'transparent',
        shadow: 'md',
        padding: 'normal',
      },
      avatar: {
        size: 'lg',
        shape: 'circle',
        border: true,
        borderColor: '#0ea5e9',
      },
      animations: {
        pageEntrance: 'stagger',
        linkHover: 'lift',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'minimal',
        position: 'bottom',
        size: 'md',
      },
    },
  },

  // 5. Neon Pop — bold
  {
    name: 'Neon Pop',
    slug: 'neon-pop',
    category: 'bold',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'normal',
      colors: {
        background: '#000000',
        backgroundType: 'solid',
        text: '#39ff14',
        textSecondary: '#22c55e',
        accent: '#39ff14',
        buttonBg: 'transparent',
        buttonText: '#39ff14',
        buttonHoverBg: 'rgba(57,255,20,0.1)',
      },
      typography: {
        fontFamily: 'Space Grotesk',
        titleSize: 28,
        bioSize: 15,
        linkSize: 15,
        fontWeight: 600,
      },
      buttons: {
        style: 'outlined',
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#39ff14',
        shadow: 'none',
        padding: 'normal',
      },
      avatar: {
        size: 'lg',
        shape: 'rounded',
        border: true,
        borderColor: '#39ff14',
      },
      animations: {
        pageEntrance: 'stagger',
        linkHover: 'glow',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'outlined',
        position: 'bottom',
        size: 'md',
      },
    },
  },

  // 6. Pastel Dream — artistic
  {
    name: 'Pastel Dream',
    slug: 'pastel-dream',
    category: 'artistic',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'relaxed',
      colors: {
        background: '#f5f3ff',
        backgroundType: 'solid',
        text: '#4c1d95',
        textSecondary: '#7c3aed',
        accent: '#a78bfa',
        buttonBg: '#ede9fe',
        buttonText: '#5b21b6',
        buttonHoverBg: '#ddd6fe',
      },
      typography: {
        fontFamily: 'DM Sans',
        titleSize: 26,
        bioSize: 15,
        linkSize: 15,
        fontWeight: 500,
      },
      buttons: {
        style: 'filled',
        borderRadius: 20,
        borderWidth: 0,
        borderColor: 'transparent',
        shadow: 'sm',
        padding: 'spacious',
      },
      avatar: {
        size: 'xl',
        shape: 'circle',
        border: true,
        borderColor: '#c4b5fd',
      },
      animations: {
        pageEntrance: 'slide-up',
        linkHover: 'scale',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'filled',
        position: 'bottom',
        size: 'lg',
      },
    },
  },

  // 7. Corporate Blue — corporate
  {
    name: 'Corporate Blue',
    slug: 'corporate-blue',
    category: 'corporate',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'normal',
      colors: {
        background: '#ffffff',
        backgroundType: 'solid',
        text: '#1e3a5f',
        textSecondary: '#4b6a8f',
        accent: '#2563eb',
        buttonBg: '#2563eb',
        buttonText: '#ffffff',
        buttonHoverBg: '#1d4ed8',
      },
      typography: {
        fontFamily: 'Inter',
        titleSize: 24,
        bioSize: 14,
        linkSize: 14,
        fontWeight: 500,
      },
      buttons: {
        style: 'filled',
        borderRadius: 6,
        borderWidth: 0,
        borderColor: 'transparent',
        shadow: 'sm',
        padding: 'normal',
      },
      avatar: {
        size: 'md',
        shape: 'rounded',
        border: false,
        borderColor: 'transparent',
      },
      animations: {
        pageEntrance: 'fade',
        linkHover: 'lift',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'minimal',
        position: 'top',
        size: 'sm',
      },
    },
  },

  // 8. Forest — dark
  {
    name: 'Forest',
    slug: 'forest',
    category: 'dark',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'relaxed',
      colors: {
        background: '#1a2e1a',
        backgroundType: 'solid',
        text: '#d9f99d',
        textSecondary: '#a3e635',
        accent: '#4ade80',
        buttonBg: '#2d4a2d',
        buttonText: '#d9f99d',
        buttonHoverBg: '#3d5e3d',
      },
      typography: {
        fontFamily: 'DM Sans',
        titleSize: 26,
        bioSize: 15,
        linkSize: 15,
        fontWeight: 400,
      },
      buttons: {
        style: 'filled',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#4ade80',
        shadow: 'none',
        padding: 'normal',
      },
      avatar: {
        size: 'lg',
        shape: 'circle',
        border: true,
        borderColor: '#4ade80',
      },
      animations: {
        pageEntrance: 'fade',
        linkHover: 'lift',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'outlined',
        position: 'bottom',
        size: 'md',
      },
    },
  },

  // 9. Candy — colorful
  {
    name: 'Candy',
    slug: 'candy',
    category: 'colorful',
    config: {
      layout: 'stack',
      contentWidth: 'medium',
      contentAlignment: 'center',
      spacing: 'normal',
      colors: {
        background: '#ec4899',
        backgroundType: 'gradient',
        backgroundValue: 'linear-gradient(135deg, #ec4899 0%, #f472b6 30%, #c084fc 70%, #818cf8 100%)',
        text: '#ffffff',
        textSecondary: 'rgba(255,255,255,0.85)',
        accent: '#fde68a',
        buttonBg: 'rgba(255,255,255,0.25)',
        buttonText: '#ffffff',
        buttonHoverBg: 'rgba(255,255,255,0.4)',
      },
      typography: {
        fontFamily: 'DM Sans',
        titleSize: 28,
        bioSize: 16,
        linkSize: 15,
        fontWeight: 700,
      },
      buttons: {
        style: 'filled',
        borderRadius: 50,
        borderWidth: 0,
        borderColor: 'transparent',
        shadow: 'md',
        padding: 'spacious',
      },
      avatar: {
        size: 'xl',
        shape: 'circle',
        border: true,
        borderColor: 'rgba(255,255,255,0.7)',
      },
      animations: {
        pageEntrance: 'stagger',
        linkHover: 'scale',
        backgroundAnimation: 'gradient-shift',
      },
      socialIcons: {
        style: 'filled',
        position: 'bottom',
        size: 'lg',
      },
    },
  },

  // 10. Monochrome — minimal
  {
    name: 'Monochrome',
    slug: 'monochrome',
    category: 'minimal',
    config: {
      layout: 'minimal',
      contentWidth: 'narrow',
      contentAlignment: 'center',
      spacing: 'compact',
      colors: {
        background: '#ffffff',
        backgroundType: 'solid',
        text: '#000000',
        textSecondary: '#525252',
        accent: '#000000',
        buttonBg: 'transparent',
        buttonText: '#000000',
        buttonHoverBg: '#f5f5f5',
      },
      typography: {
        fontFamily: 'Inter',
        titleSize: 22,
        bioSize: 14,
        linkSize: 14,
        fontWeight: 300,
      },
      buttons: {
        style: 'ghost',
        borderRadius: 0,
        borderWidth: 1,
        borderColor: '#e5e5e5',
        shadow: 'none',
        padding: 'normal',
      },
      avatar: {
        size: 'md',
        shape: 'square',
        border: true,
        borderColor: '#000000',
      },
      animations: {
        pageEntrance: 'fade',
        linkHover: 'none',
        backgroundAnimation: 'none',
      },
      socialIcons: {
        style: 'minimal',
        position: 'bottom',
        size: 'sm',
      },
    },
  },
];
