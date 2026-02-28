'use client';

import { type ReactNode } from 'react';
import type { ThemeConfig } from '@/types/theme';

interface AnimatedBgProps {
  themeConfig: ThemeConfig;
  children: ReactNode;
}

export function AnimatedBg({ themeConfig, children }: AnimatedBgProps) {
  const { backgroundType, backgroundValue } = themeConfig.colors;
  const { backgroundAnimation } = themeConfig.animations;

  // For video backgrounds, render a video element behind the content
  if (backgroundType === 'video' && backgroundValue) {
    return (
      <div className="theme-bg relative min-h-screen">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 h-full w-full object-cover"
          aria-hidden="true"
        >
          <source src={backgroundValue} type="video/mp4" />
        </video>
        <div className="relative z-10">{children}</div>
      </div>
    );
  }

  // CSS class toggles for animation
  const animationClass =
    backgroundAnimation !== 'none' ? 'theme-bg' : 'theme-bg';

  return (
    <div className={`${animationClass} relative min-h-screen`}>
      {children}
    </div>
  );
}
