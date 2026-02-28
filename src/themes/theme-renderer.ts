import type { ThemeConfig } from '@/types/theme';

/**
 * Maps spacing enum values to CSS rem values.
 */
function getSpacingValue(spacing: ThemeConfig['spacing']): string {
  const map: Record<ThemeConfig['spacing'], string> = {
    compact: '0.75rem',
    normal: '1rem',
    relaxed: '1.5rem',
  };
  return map[spacing];
}

/**
 * Maps content width to max-width CSS values.
 */
function getContentWidthValue(width: ThemeConfig['contentWidth']): string {
  const map: Record<ThemeConfig['contentWidth'], string> = {
    narrow: '480px',
    medium: '560px',
    wide: '680px',
  };
  return map[width];
}

/**
 * Maps avatar size to pixel values.
 */
function getAvatarSizeValue(size: ThemeConfig['avatar']['size']): string {
  const map: Record<ThemeConfig['avatar']['size'], string> = {
    sm: '64px',
    md: '80px',
    lg: '96px',
    xl: '120px',
  };
  return map[size];
}

/**
 * Maps avatar shape to border-radius CSS values.
 */
function getAvatarRadiusValue(shape: ThemeConfig['avatar']['shape']): string {
  const map: Record<ThemeConfig['avatar']['shape'], string> = {
    circle: '9999px',
    rounded: '16px',
    square: '4px',
  };
  return map[shape];
}

/**
 * Maps button shadow to CSS box-shadow values.
 */
function getButtonShadow(shadow: ThemeConfig['buttons']['shadow']): string {
  const map: Record<ThemeConfig['buttons']['shadow'], string> = {
    none: 'none',
    sm: '0 1px 2px 0 rgba(0,0,0,0.05)',
    md: '0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1)',
    lg: '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1)',
  };
  return map[shadow];
}

/**
 * Maps button padding to CSS padding values.
 */
function getButtonPadding(padding: ThemeConfig['buttons']['padding']): string {
  const map: Record<ThemeConfig['buttons']['padding'], string> = {
    compact: '0.5rem 1rem',
    normal: '0.75rem 1.25rem',
    spacious: '1rem 1.75rem',
  };
  return map[padding];
}

/**
 * Maps social icon size to pixel values.
 */
function getSocialIconSize(size: ThemeConfig['socialIcons']['size']): string {
  const map: Record<ThemeConfig['socialIcons']['size'], string> = {
    sm: '20px',
    md: '24px',
    lg: '32px',
  };
  return map[size];
}

/**
 * Generates button-specific CSS based on button style.
 */
function getButtonStyleCSS(config: ThemeConfig): string {
  const { style } = config.buttons;
  const bg = config.colors.buttonBg;
  const text = config.colors.buttonText;
  const hoverBg = config.colors.buttonHoverBg;

  switch (style) {
    case 'filled':
      return `
        .theme-btn {
          background: ${bg};
          color: ${text};
          border: ${config.buttons.borderWidth}px solid ${config.buttons.borderColor};
        }
        .theme-btn:hover {
          background: ${hoverBg};
        }
      `;
    case 'outlined':
      return `
        .theme-btn {
          background: transparent;
          color: ${text};
          border: ${Math.max(config.buttons.borderWidth, 1)}px solid ${config.buttons.borderColor};
        }
        .theme-btn:hover {
          background: ${hoverBg};
        }
      `;
    case 'ghost':
      return `
        .theme-btn {
          background: transparent;
          color: ${text};
          border: none;
          border-bottom: ${config.buttons.borderWidth}px solid ${config.buttons.borderColor};
          border-radius: 0 !important;
        }
        .theme-btn:hover {
          background: ${hoverBg};
        }
      `;
    case 'shadow':
      return `
        .theme-btn {
          background: ${bg};
          color: ${text};
          border: none;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1), 0 2px 4px -2px rgba(0,0,0,0.1);
        }
        .theme-btn:hover {
          background: ${hoverBg};
          box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -4px rgba(0,0,0,0.1);
          transform: translateY(-1px);
        }
      `;
    default:
      return '';
  }
}

/**
 * Generates background CSS (handles solid, gradient, image, video).
 */
function getBackgroundCSS(config: ThemeConfig): string {
  const { backgroundType, background, backgroundValue } = config.colors;

  switch (backgroundType) {
    case 'solid':
      return `background-color: ${background};`;
    case 'gradient':
      return `background: ${backgroundValue ?? `linear-gradient(135deg, ${background}, ${config.colors.accent})`};`;
    case 'image':
      return `
        background-color: ${background};
        background-image: url(${backgroundValue ?? ''});
        background-size: cover;
        background-position: center;
      `;
    case 'video':
      return `background-color: ${background};`;
    default:
      return `background-color: ${background};`;
  }
}

/**
 * Generates keyframe animations for background effects.
 */
function getBackgroundAnimationCSS(
  animation: ThemeConfig['animations']['backgroundAnimation']
): string {
  switch (animation) {
    case 'gradient-shift':
      return `
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .theme-bg {
          background-size: 200% 200%;
          animation: gradient-shift 8s ease infinite;
        }
      `;
    case 'particles':
      return `
        @keyframes float-particles {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .theme-bg::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: radial-gradient(circle at 20% 80%, rgba(255,255,255,0.1) 1px, transparent 1px),
                            radial-gradient(circle at 80% 20%, rgba(255,255,255,0.08) 1px, transparent 1px),
                            radial-gradient(circle at 50% 50%, rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 60px 60px, 80px 80px, 100px 100px;
          animation: float-particles 6s ease-in-out infinite;
          pointer-events: none;
        }
      `;
    case 'waves':
      return `
        @keyframes wave-move {
          0% { background-position: 0% 50%; }
          100% { background-position: 100% 50%; }
        }
        .theme-bg::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 120px;
          background: repeating-linear-gradient(
            90deg,
            transparent,
            transparent 40px,
            rgba(255,255,255,0.05) 40px,
            rgba(255,255,255,0.05) 80px
          );
          animation: wave-move 12s linear infinite;
          pointer-events: none;
        }
      `;
    case 'none':
    default:
      return '';
  }
}

/**
 * Renders a ThemeConfig into a complete CSS string for inline <style> injection.
 * Uses CSS custom properties (variables) for maximum flexibility.
 */
export function renderThemeCSS(config: ThemeConfig): string {
  const cssVars = `
    :root {
      --theme-bg: ${config.colors.background};
      --theme-bg-type: ${config.colors.backgroundType};
      --theme-bg-value: ${config.colors.backgroundValue ?? config.colors.background};
      --theme-text: ${config.colors.text};
      --theme-text-secondary: ${config.colors.textSecondary};
      --theme-accent: ${config.colors.accent};
      --theme-btn-bg: ${config.colors.buttonBg};
      --theme-btn-text: ${config.colors.buttonText};
      --theme-btn-hover-bg: ${config.colors.buttonHoverBg};

      --theme-font-family: '${config.typography.fontFamily}', system-ui, sans-serif;
      --theme-title-size: ${config.typography.titleSize}px;
      --theme-bio-size: ${config.typography.bioSize}px;
      --theme-link-size: ${config.typography.linkSize}px;
      --theme-font-weight: ${config.typography.fontWeight};

      --theme-btn-radius: ${config.buttons.borderRadius}px;
      --theme-btn-border-width: ${config.buttons.borderWidth}px;
      --theme-btn-border-color: ${config.buttons.borderColor};
      --theme-btn-shadow: ${getButtonShadow(config.buttons.shadow)};
      --theme-btn-padding: ${getButtonPadding(config.buttons.padding)};

      --theme-avatar-size: ${getAvatarSizeValue(config.avatar.size)};
      --theme-avatar-radius: ${getAvatarRadiusValue(config.avatar.shape)};
      --theme-avatar-border: ${config.avatar.border ? `3px solid ${config.avatar.borderColor}` : 'none'};

      --theme-spacing: ${getSpacingValue(config.spacing)};
      --theme-content-width: ${getContentWidthValue(config.contentWidth)};
      --theme-content-align: ${config.contentAlignment};

      --theme-social-size: ${getSocialIconSize(config.socialIcons.size)};
    }
  `;

  const baseStyles = `
    .theme-bg {
      ${getBackgroundCSS(config)}
      color: var(--theme-text);
      font-family: var(--theme-font-family);
      min-height: 100%;
      position: relative;
    }

    .theme-container {
      max-width: var(--theme-content-width);
      margin: 0 auto;
      padding: var(--theme-spacing);
      text-align: var(--theme-content-align);
      display: flex;
      flex-direction: column;
      align-items: ${config.contentAlignment === 'center' ? 'center' : 'flex-start'};
      gap: var(--theme-spacing);
    }

    .theme-avatar {
      width: var(--theme-avatar-size);
      height: var(--theme-avatar-size);
      border-radius: var(--theme-avatar-radius);
      border: var(--theme-avatar-border);
      object-fit: cover;
      flex-shrink: 0;
    }

    .theme-title {
      font-size: var(--theme-title-size);
      font-weight: var(--theme-font-weight);
      color: var(--theme-text);
      line-height: 1.2;
      margin: 0;
    }

    .theme-bio {
      font-size: var(--theme-bio-size);
      color: var(--theme-text-secondary);
      line-height: 1.5;
      margin: 0;
    }

    .theme-links {
      display: flex;
      flex-direction: column;
      gap: calc(var(--theme-spacing) * 0.75);
      width: 100%;
    }

    .theme-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      padding: var(--theme-btn-padding);
      border-radius: var(--theme-btn-radius);
      font-size: var(--theme-link-size);
      font-weight: var(--theme-font-weight);
      font-family: var(--theme-font-family);
      cursor: pointer;
      transition: all 0.2s ease;
      text-decoration: none;
      box-sizing: border-box;
    }

    .theme-social-icons {
      display: flex;
      gap: 12px;
      justify-content: ${config.contentAlignment === 'center' ? 'center' : 'flex-start'};
    }

    .theme-social-icon {
      width: var(--theme-social-size);
      height: var(--theme-social-size);
    }
  `;

  const buttonStyles = getButtonStyleCSS(config);
  const bgAnimation = getBackgroundAnimationCSS(config.animations.backgroundAnimation);

  return [cssVars, baseStyles, buttonStyles, bgAnimation].join('\n');
}

/**
 * Returns a record of Tailwind-compatible class strings for common theme elements.
 * Useful for components that need both Tailwind and theme-aware styling.
 */
export function getThemeClasses(config: ThemeConfig): Record<string, string> {
  const spacingClasses: Record<ThemeConfig['spacing'], string> = {
    compact: 'gap-3 p-4',
    normal: 'gap-4 p-5',
    relaxed: 'gap-6 p-6',
  };

  const widthClasses: Record<ThemeConfig['contentWidth'], string> = {
    narrow: 'max-w-sm',
    medium: 'max-w-md',
    wide: 'max-w-xl',
  };

  const alignClasses: Record<ThemeConfig['contentAlignment'], string> = {
    center: 'items-center text-center',
    left: 'items-start text-left',
  };

  const avatarSizeClasses: Record<ThemeConfig['avatar']['size'], string> = {
    sm: 'h-16 w-16',
    md: 'h-20 w-20',
    lg: 'h-24 w-24',
    xl: 'h-28 w-28',
  };

  const avatarShapeClasses: Record<ThemeConfig['avatar']['shape'], string> = {
    circle: 'rounded-full',
    rounded: 'rounded-2xl',
    square: 'rounded',
  };

  const paddingClasses: Record<ThemeConfig['buttons']['padding'], string> = {
    compact: 'px-4 py-2',
    normal: 'px-5 py-3',
    spacious: 'px-7 py-4',
  };

  return {
    container: `flex flex-col mx-auto w-full ${widthClasses[config.contentWidth]} ${spacingClasses[config.spacing]} ${alignClasses[config.contentAlignment]}`,
    title: 'leading-tight',
    bio: 'leading-relaxed',
    button: `w-full flex items-center justify-center transition-all duration-200 ${paddingClasses[config.buttons.padding]}`,
    avatar: `object-cover flex-shrink-0 ${avatarSizeClasses[config.avatar.size]} ${avatarShapeClasses[config.avatar.shape]}`,
    linkList: `flex flex-col w-full ${config.spacing === 'compact' ? 'gap-2' : config.spacing === 'normal' ? 'gap-3' : 'gap-4'}`,
  };
}
