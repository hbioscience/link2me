'use client';

import { useMemo } from 'react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import { ExternalLink, User } from 'lucide-react';
import { renderThemeCSS } from '@/themes/theme-renderer';
import { useEditorStore } from '@/stores/editor-store';
import { useThemeStore } from '@/stores/theme-store';
import type { ThemeConfig } from '@/types/theme';
import type { Link } from '@/types/link';

/** Fallback mock links when the editor store is empty */
const mockLinks: Link[] = [
  {
    id: 'mock-1',
    profile_id: 'mock',
    title: 'My Website',
    url: 'https://example.com',
    icon: null,
    thumbnail_url: null,
    position: 0,
    is_active: true,
    click_count: 42,
    link_type: 'url',
    schedule_start: null,
    schedule_end: null,
    metadata: {},
    created_at: '',
    updated_at: '',
  },
  {
    id: 'mock-2',
    profile_id: 'mock',
    title: 'Follow me on Twitter',
    url: 'https://twitter.com',
    icon: null,
    thumbnail_url: null,
    position: 1,
    is_active: true,
    click_count: 28,
    link_type: 'social',
    schedule_start: null,
    schedule_end: null,
    metadata: {},
    created_at: '',
    updated_at: '',
  },
  {
    id: 'mock-3',
    profile_id: 'mock',
    title: 'Latest YouTube Video',
    url: 'https://youtube.com',
    icon: null,
    thumbnail_url: null,
    position: 2,
    is_active: true,
    click_count: 15,
    link_type: 'url',
    schedule_start: null,
    schedule_end: null,
    metadata: {},
    created_at: '',
    updated_at: '',
  },
  {
    id: 'mock-4',
    profile_id: 'mock',
    title: 'Get in Touch',
    url: 'mailto:hello@example.com',
    icon: null,
    thumbnail_url: null,
    position: 3,
    is_active: true,
    click_count: 8,
    link_type: 'email',
    schedule_start: null,
    schedule_end: null,
    metadata: {},
    created_at: '',
    updated_at: '',
  },
];

/**
 * Returns Framer Motion props for page entrance animation.
 */
function getEntranceVariants(entrance: ThemeConfig['animations']['pageEntrance']) {
  switch (entrance) {
    case 'fade':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.4 },
      };
    case 'slide-up':
      return {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
      };
    case 'stagger':
      return {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.3 },
      };
    case 'none':
    default:
      return {
        initial: { opacity: 1 },
        animate: { opacity: 1 },
        transition: { duration: 0 },
      };
  }
}

/**
 * Returns Framer Motion variants for link button hover effects.
 */
function getLinkHoverVariants(hover: ThemeConfig['animations']['linkHover']) {
  switch (hover) {
    case 'lift':
      return { y: -2, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' };
    case 'glow':
      return { boxShadow: '0 0 20px rgba(255,255,255,0.2)' };
    case 'scale':
      return { scale: 1.02 };
    case 'shake':
      return { x: [0, -2, 2, -2, 0], transition: { duration: 0.3 } };
    case 'none':
    default:
      return {};
  }
}

/**
 * Returns stagger container/child variants for link items.
 */
function getStaggerVariants(entrance: ThemeConfig['animations']['pageEntrance']): {
  container: Variants | undefined;
  child: Variants | undefined;
} {
  if (entrance !== 'stagger') {
    return {
      container: undefined,
      child: undefined,
    };
  }

  return {
    container: {
      initial: {},
      animate: {
        transition: {
          staggerChildren: 0.08,
          delayChildren: 0.2,
        },
      },
    },
    child: {
      initial: { opacity: 0, y: 12 },
      animate: { opacity: 1, y: 0 },
    },
  };
}

interface PreviewProfileProps {
  title?: string;
  bio?: string;
  avatarUrl?: string | null;
}

/**
 * Renders a mini version of the public profile inside the phone preview.
 * Uses real links from editor store (or fallback mock data) and
 * theme from the theme store's previewConfig.
 */
export function PreviewProfile({
  title = 'Your Name',
  bio = 'Your bio goes here. Share a little about yourself.',
  avatarUrl,
}: PreviewProfileProps) {
  const previewConfig = useThemeStore((s) => s.previewConfig);
  const editorLinks = useEditorStore((s) => s.links);

  // Use real links if available, otherwise mock data
  const links = editorLinks.length > 0 ? editorLinks : mockLinks;
  const activeLinks = links.filter((l) => l.is_active);

  // Default theme config (Clean Slate) if nothing is set
  const config: ThemeConfig = useMemo(
    () =>
      previewConfig ?? {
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
    [previewConfig]
  );

  const themeCSS = useMemo(() => renderThemeCSS(config), [config]);
  const entrance = getEntranceVariants(config.animations.pageEntrance);
  const hoverEffect = getLinkHoverVariants(config.animations.linkHover);
  const stagger = getStaggerVariants(config.animations.pageEntrance);

  // Build inline background style
  const bgStyle: React.CSSProperties = useMemo(() => {
    if (
      config.colors.backgroundType === 'gradient' &&
      config.colors.backgroundValue
    ) {
      return {
        background: config.colors.backgroundValue,
        backgroundSize: config.animations.backgroundAnimation === 'gradient-shift' ? '200% 200%' : undefined,
      };
    }
    return { backgroundColor: config.colors.background };
  }, [config.colors.background, config.colors.backgroundType, config.colors.backgroundValue, config.animations.backgroundAnimation]);

  // Avatar sizing
  const avatarSizeMap: Record<string, number> = {
    sm: 48,
    md: 64,
    lg: 80,
    xl: 96,
  };
  const avatarPx = avatarSizeMap[config.avatar.size] ?? 80;

  // Avatar shape
  const avatarRadiusMap: Record<string, string> = {
    circle: '9999px',
    rounded: '12px',
    square: '4px',
  };
  const avatarRadius = avatarRadiusMap[config.avatar.shape] ?? '9999px';

  // Button padding
  const btnPaddingMap: Record<string, string> = {
    compact: '6px 12px',
    normal: '10px 16px',
    spacious: '14px 24px',
  };
  const btnPadding = btnPaddingMap[config.buttons.padding] ?? '10px 16px';

  return (
    <>
      {/* Inject scoped theme CSS */}
      <style dangerouslySetInnerHTML={{ __html: themeCSS }} />

      <AnimatePresence mode="wait">
        <motion.div
          key={config.colors.background + config.colors.accent}
          className="theme-bg relative flex min-h-full flex-col overflow-y-auto overflow-x-hidden"
          style={{
            ...bgStyle,
            fontFamily: `'${config.typography.fontFamily}', system-ui, sans-serif`,
            color: config.colors.text,
          }}
          initial={entrance.initial}
          animate={entrance.animate}
          transition={entrance.transition}
        >
          <div
            className="mx-auto flex w-full flex-col px-4 py-6"
            style={{
              alignItems:
                config.contentAlignment === 'center' ? 'center' : 'flex-start',
              textAlign: config.contentAlignment,
              gap: config.spacing === 'compact' ? '12px' : config.spacing === 'normal' ? '16px' : '24px',
            }}
          >
            {/* Avatar */}
            <div
              className="flex-shrink-0 overflow-hidden"
              style={{
                width: avatarPx,
                height: avatarPx,
                borderRadius: avatarRadius,
                border: config.avatar.border
                  ? `3px solid ${config.avatar.borderColor}`
                  : 'none',
              }}
            >
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt="Avatar"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center"
                  style={{
                    backgroundColor: config.colors.accent,
                    opacity: 0.2,
                  }}
                >
                  <User
                    style={{ color: config.colors.accent, opacity: 1 }}
                    className="h-1/2 w-1/2"
                  />
                </div>
              )}
            </div>

            {/* Title */}
            <h1
              style={{
                fontSize: `${config.typography.titleSize * 0.75}px`,
                fontWeight: config.typography.fontWeight,
                color: config.colors.text,
                lineHeight: 1.2,
                margin: 0,
              }}
            >
              {title}
            </h1>

            {/* Bio */}
            <p
              style={{
                fontSize: `${config.typography.bioSize * 0.85}px`,
                color: config.colors.textSecondary,
                lineHeight: 1.5,
                margin: 0,
                maxWidth: '90%',
              }}
            >
              {bio}
            </p>

            {/* Links */}
            <motion.div
              className="flex w-full flex-col"
              style={{
                gap: config.spacing === 'compact' ? '6px' : config.spacing === 'normal' ? '8px' : '12px',
                paddingLeft: 0,
                paddingRight: 0,
              }}
              variants={stagger.container}
              initial="initial"
              animate="animate"
            >
              {activeLinks.map((link) => (
                <motion.div
                  key={link.id}
                  variants={stagger.child}
                  whileHover={hoverEffect}
                  className="w-full"
                  style={{ cursor: 'pointer' }}
                >
                  <div
                    className="flex w-full items-center justify-center"
                    style={{
                      padding: btnPadding,
                      borderRadius: `${config.buttons.borderRadius}px`,
                      fontSize: `${config.typography.linkSize * 0.85}px`,
                      fontWeight: config.typography.fontWeight,
                      backgroundColor:
                        config.buttons.style === 'outlined' || config.buttons.style === 'ghost'
                          ? 'transparent'
                          : config.colors.buttonBg,
                      color: config.colors.buttonText,
                      border:
                        config.buttons.style === 'outlined'
                          ? `${Math.max(config.buttons.borderWidth, 1)}px solid ${config.buttons.borderColor}`
                          : config.buttons.style === 'ghost'
                            ? `none`
                            : config.buttons.borderWidth > 0
                              ? `${config.buttons.borderWidth}px solid ${config.buttons.borderColor}`
                              : 'none',
                      borderBottom:
                        config.buttons.style === 'ghost'
                          ? `${Math.max(config.buttons.borderWidth, 1)}px solid ${config.buttons.borderColor}`
                          : undefined,
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <span className="flex-1 truncate text-center">
                      {link.title}
                    </span>
                    {link.link_type !== 'header' ? (
                      <ExternalLink
                        className="ml-2 flex-shrink-0 opacity-40"
                        style={{
                          width: `${(config.typography.linkSize * 0.7)}px`,
                          height: `${(config.typography.linkSize * 0.7)}px`,
                        }}
                      />
                    ) : null}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
