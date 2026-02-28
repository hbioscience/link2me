'use client';

import { PreviewProfile } from '@/components/dashboard/preview-profile';

interface PhonePreviewProps {
  title?: string;
  bio?: string;
  avatarUrl?: string | null;
  /** If true, renders at full size (for modal). Otherwise scales to fit the sidebar panel. */
  fullSize?: boolean;
}

/**
 * Premium phone device mockup that renders a live preview of the user's profile.
 * Features a realistic smartphone frame with dynamic island, status bar, and home indicator.
 */
export function PhonePreview({
  title,
  bio,
  avatarUrl,
  fullSize = false,
}: PhonePreviewProps) {
  return (
    <div
      className="flex items-center justify-center"
      style={{
        transform: fullSize ? 'none' : 'scale(0.72)',
        transformOrigin: 'top center',
      }}
    >
      {/* Outer device frame */}
      <div
        className="relative flex flex-col overflow-hidden"
        style={{
          width: 280,
          height: 580,
          borderRadius: 40,
          background: 'linear-gradient(145deg, #2a2a2e 0%, #1a1a1e 50%, #0a0a0e 100%)',
          padding: 3,
          boxShadow: [
            '0 0 0 1px rgba(255,255,255,0.08)',
            '0 20px 60px -10px rgba(0,0,0,0.5)',
            '0 8px 24px -4px rgba(0,0,0,0.3)',
            'inset 0 1px 0 rgba(255,255,255,0.1)',
          ].join(', '),
        }}
      >
        {/* Inner bezel */}
        <div
          className="relative flex flex-1 flex-col overflow-hidden"
          style={{
            borderRadius: 37,
            background: '#000',
          }}
        >
          {/* Status bar area */}
          <div
            className="relative z-10 flex items-center justify-between px-6"
            style={{ height: 44, flexShrink: 0 }}
          >
            {/* Time */}
            <span
              className="text-xs font-semibold text-white"
              style={{ fontSize: 11, letterSpacing: 0.2 }}
            >
              9:41
            </span>

            {/* Dynamic Island */}
            <div
              className="absolute left-1/2 top-2.5"
              style={{
                transform: 'translateX(-50%)',
                width: 80,
                height: 22,
                borderRadius: 20,
                background: '#000',
                zIndex: 20,
              }}
            />

            {/* Status icons (signal, wifi, battery) */}
            <div className="flex items-center gap-1">
              {/* Signal bars */}
              <svg width="14" height="10" viewBox="0 0 14 10" className="text-white">
                <rect x="0" y="7" width="2" height="3" rx="0.5" fill="currentColor" />
                <rect x="3" y="5" width="2" height="5" rx="0.5" fill="currentColor" />
                <rect x="6" y="3" width="2" height="7" rx="0.5" fill="currentColor" />
                <rect x="9" y="0" width="2" height="10" rx="0.5" fill="currentColor" />
              </svg>
              {/* WiFi */}
              <svg width="12" height="10" viewBox="0 0 12 10" className="text-white">
                <path
                  d="M6 8.5a1 1 0 100 2 1 1 0 000-2zM2.5 6.5a5 5 0 017 0"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  fill="none"
                  strokeLinecap="round"
                />
                <path
                  d="M0.5 4a8 8 0 0111 0"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
              {/* Battery */}
              <div className="flex items-center">
                <div
                  className="relative overflow-hidden rounded-sm border border-white/60"
                  style={{ width: 20, height: 9 }}
                >
                  <div
                    className="h-full rounded-sm bg-white"
                    style={{ width: '75%' }}
                  />
                </div>
                <div
                  className="rounded-r-sm bg-white/60"
                  style={{ width: 1.5, height: 4, marginLeft: 0.5 }}
                />
              </div>
            </div>
          </div>

          {/* Screen content area */}
          <div
            className="relative flex-1 overflow-hidden"
            style={{
              borderRadius: '0 0 34px 34px',
            }}
          >
            <div className="absolute inset-0 overflow-y-auto overflow-x-hidden">
              <PreviewProfile
                title={title}
                bio={bio}
                avatarUrl={avatarUrl}
              />
            </div>
          </div>

          {/* Home indicator */}
          <div
            className="relative z-10 flex items-center justify-center"
            style={{ height: 24, flexShrink: 0, background: 'transparent' }}
          >
            <div
              className="rounded-full bg-white/30"
              style={{ width: 100, height: 4 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
