import { z } from 'zod/v4';

export const themeConfigSchema = z.object({
  layout: z.enum(['stack', 'grid', 'bento', 'minimal']),
  contentWidth: z.enum(['narrow', 'medium', 'wide']),
  contentAlignment: z.enum(['center', 'left']),
  spacing: z.enum(['compact', 'normal', 'relaxed']),
  colors: z.object({
    background: z.string(),
    backgroundType: z.enum(['solid', 'gradient', 'image', 'video']),
    backgroundValue: z.string().optional(),
    text: z.string(),
    textSecondary: z.string(),
    accent: z.string(),
    buttonBg: z.string(),
    buttonText: z.string(),
    buttonHoverBg: z.string(),
  }),
  typography: z.object({
    fontFamily: z.string(),
    titleSize: z.number(),
    bioSize: z.number(),
    linkSize: z.number(),
    fontWeight: z.union([z.literal(300), z.literal(400), z.literal(500), z.literal(600), z.literal(700)]),
  }),
  buttons: z.object({
    style: z.enum(['filled', 'outlined', 'ghost', 'shadow']),
    borderRadius: z.number(),
    borderWidth: z.number(),
    borderColor: z.string(),
    shadow: z.enum(['none', 'sm', 'md', 'lg']),
    padding: z.enum(['compact', 'normal', 'spacious']),
  }),
  avatar: z.object({
    size: z.enum(['sm', 'md', 'lg', 'xl']),
    shape: z.enum(['circle', 'rounded', 'square']),
    border: z.boolean(),
    borderColor: z.string(),
  }),
  animations: z.object({
    pageEntrance: z.enum(['none', 'fade', 'slide-up', 'stagger']),
    linkHover: z.enum(['none', 'lift', 'glow', 'scale', 'shake']),
    backgroundAnimation: z.enum(['none', 'gradient-shift', 'particles', 'waves']),
  }),
  socialIcons: z.object({
    style: z.enum(['filled', 'outlined', 'minimal']),
    position: z.enum(['top', 'bottom']),
    size: z.enum(['sm', 'md', 'lg']),
  }),
  customCSS: z.string().max(5000).optional(),
});

export type ThemeConfigInput = z.infer<typeof themeConfigSchema>;
