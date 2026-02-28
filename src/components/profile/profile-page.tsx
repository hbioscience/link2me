'use client';

import { motion } from 'framer-motion';
import type { Profile } from '@/types/profile';
import type { Link } from '@/types/link';
import type { ThemeConfig } from '@/types/theme';
import { renderThemeCSS } from '@/themes/theme-renderer';
import { ProfileAvatar } from '@/components/profile/avatar';
import { LinkButton } from '@/components/profile/link-button';
import { AnimatedBg } from '@/components/profile/animated-bg';
import { BrandingFooter } from '@/components/profile/branding-footer';
import { EmailSignup } from '@/components/profile/email-signup';
import { TipJar } from '@/components/profile/tip-jar';
import { springs } from '@/lib/motion';

interface ProfilePageProps {
  profile: Profile;
  links: Link[];
  themeConfig: ThemeConfig;
  showBranding?: boolean;
}

const entranceVariants = {
  none: {
    initial: {},
    animate: {},
  },
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
  'slide-up': {
    initial: { opacity: 0, y: 40 },
    animate: { opacity: 1, y: 0 },
  },
  stagger: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
  },
};

export function ProfilePage({
  profile,
  links,
  themeConfig,
  showBranding = true,
}: ProfilePageProps) {
  const themeCSS = renderThemeCSS(themeConfig);
  const entrance = themeConfig.animations.pageEntrance;
  const variant = entranceVariants[entrance];
  const activeLinks = links.filter((l) => l.is_active);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: themeCSS }} />

      <AnimatedBg themeConfig={themeConfig}>
        <motion.div
          className="theme-container min-h-screen py-12"
          initial={variant.initial}
          animate={variant.animate}
          transition={springs.smooth}
        >
          {/* Avatar */}
          <ProfileAvatar
            avatarUrl={profile.avatar_url}
            title={profile.title}
            themeConfig={themeConfig}
          />

          {/* Title */}
          <h1 className="theme-title">{profile.title}</h1>

          {/* Bio */}
          {profile.bio ? (
            <p className="theme-bio">{profile.bio}</p>
          ) : null}

          {/* Links */}
          {activeLinks.length > 0 ? (
            <div className="theme-links">
              {activeLinks
                .sort((a, b) => a.position - b.position)
                .map((link, index) => (
                  <LinkButton
                    key={link.id}
                    link={link}
                    themeConfig={themeConfig}
                    index={index}
                  />
                ))}
            </div>
          ) : null}

          {/* Email Signup */}
          <EmailSignup profileId={profile.id} />

          {/* Tip Jar */}
          <TipJar profileId={profile.id} profileTitle={profile.title} />

          {/* Branding Footer (free plan) */}
          {showBranding ? <BrandingFooter /> : null}
        </motion.div>
      </AnimatedBg>
    </>
  );
}
