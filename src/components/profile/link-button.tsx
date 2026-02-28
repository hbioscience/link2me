'use client';

import { motion, type TargetAndTransition } from 'framer-motion';
import type { Link } from '@/types/link';
import type { ThemeConfig } from '@/types/theme';

interface LinkButtonProps {
  link: Link;
  themeConfig: ThemeConfig;
  index: number;
}

function getHoverAnimation(
  hover: ThemeConfig['animations']['linkHover']
): TargetAndTransition | undefined {
  switch (hover) {
    case 'lift':
      return { y: -4, boxShadow: '0 10px 25px -5px rgba(0,0,0,0.15)' };
    case 'glow':
      return { boxShadow: '0 0 20px rgba(255,255,255,0.3)' };
    case 'scale':
      return { scale: 1.03 };
    case 'shake':
      return { x: [0, -3, 3, -3, 3, 0] };
    case 'none':
    default:
      return undefined;
  }
}

export function LinkButton({ link, themeConfig, index }: LinkButtonProps) {
  const hoverEffect = getHoverAnimation(themeConfig.animations.linkHover);
  const url = link.url ?? '#';

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="theme-btn"
      data-link-id={link.id}
      whileHover={hoverEffect}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.3 }}
    >
      {link.icon ? (
        <span className="mr-3 flex-shrink-0 text-base">{link.icon}</span>
      ) : null}
      <span className="truncate">{link.title}</span>
    </motion.a>
  );
}
