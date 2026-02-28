export const APP_NAME = 'Link2Me';

export const PLAN_LIMITS = {
  free: {
    maxProfiles: 1,
    maxLinksPerProfile: 10,
    analyticsRetentionDays: 7,
    premiumThemes: false,
    customDomain: false,
  },
  pro: {
    maxProfiles: 5,
    maxLinksPerProfile: Infinity,
    analyticsRetentionDays: 90,
    premiumThemes: true,
    customDomain: true,
  },
  business: {
    maxProfiles: 20,
    maxLinksPerProfile: Infinity,
    analyticsRetentionDays: Infinity,
    premiumThemes: true,
    customDomain: true,
  },
} as const;

export type PlanType = keyof typeof PLAN_LIMITS;

export const ANIMATION_DURATION = {
  fast: 0.15,
  normal: 0.3,
  slow: 0.4,
} as const;

export const ISR_REVALIDATE_SECONDS = 60;

export const MAX_BIO_LENGTH = 500;
export const MAX_LINK_TITLE_LENGTH = 200;
export const MAX_LINK_URL_LENGTH = 2000;

export const AVATAR_MAX_SIZE = 2 * 1024 * 1024; // 2MB
export const THUMBNAIL_MAX_SIZE = 1 * 1024 * 1024; // 1MB
