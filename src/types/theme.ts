export interface ThemeConfig {
  layout: 'stack' | 'grid' | 'bento' | 'minimal';
  contentWidth: 'narrow' | 'medium' | 'wide';
  contentAlignment: 'center' | 'left';
  spacing: 'compact' | 'normal' | 'relaxed';
  colors: {
    background: string;
    backgroundType: 'solid' | 'gradient' | 'image' | 'video';
    backgroundValue?: string;
    text: string;
    textSecondary: string;
    accent: string;
    buttonBg: string;
    buttonText: string;
    buttonHoverBg: string;
  };
  typography: {
    fontFamily: string;
    titleSize: number;
    bioSize: number;
    linkSize: number;
    fontWeight: 300 | 400 | 500 | 600 | 700;
  };
  buttons: {
    style: 'filled' | 'outlined' | 'ghost' | 'shadow';
    borderRadius: number;
    borderWidth: number;
    borderColor: string;
    shadow: 'none' | 'sm' | 'md' | 'lg';
    padding: 'compact' | 'normal' | 'spacious';
  };
  avatar: {
    size: 'sm' | 'md' | 'lg' | 'xl';
    shape: 'circle' | 'rounded' | 'square';
    border: boolean;
    borderColor: string;
  };
  animations: {
    pageEntrance: 'none' | 'fade' | 'slide-up' | 'stagger';
    linkHover: 'none' | 'lift' | 'glow' | 'scale' | 'shake';
    backgroundAnimation: 'none' | 'gradient-shift' | 'particles' | 'waves';
  };
  socialIcons: {
    style: 'filled' | 'outlined' | 'minimal';
    position: 'top' | 'bottom';
    size: 'sm' | 'md' | 'lg';
  };
  customCSS?: string;
}

export interface Theme {
  id: string;
  name: string;
  slug: string;
  category: 'minimal' | 'bold' | 'artistic' | 'corporate' | 'dark' | 'colorful';
  config: ThemeConfig;
  preview_url: string | null;
  is_premium: boolean;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}
