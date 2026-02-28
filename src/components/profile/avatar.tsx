import Image from 'next/image';
import type { ThemeConfig } from '@/types/theme';

interface ProfileAvatarProps {
  avatarUrl: string | null;
  title: string;
  themeConfig: ThemeConfig;
}

const sizeMap: Record<ThemeConfig['avatar']['size'], number> = {
  sm: 64,
  md: 80,
  lg: 96,
  xl: 120,
};

export function ProfileAvatar({ avatarUrl, title, themeConfig }: ProfileAvatarProps) {
  const size = sizeMap[themeConfig.avatar.size];
  const initial = title.charAt(0).toUpperCase() || '?';

  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt={title}
        width={size}
        height={size}
        className="theme-avatar"
        priority
      />
    );
  }

  // Fallback: show initials
  return (
    <div
      className="theme-avatar flex items-center justify-center"
      style={{
        width: size,
        height: size,
        backgroundColor: themeConfig.colors.accent,
        color: themeConfig.colors.background,
        fontSize: size * 0.4,
        fontWeight: 700,
        fontFamily: `'${themeConfig.typography.fontFamily}', system-ui, sans-serif`,
      }}
      aria-label={title}
    >
      {initial}
    </div>
  );
}
