import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod/v4';
import { createUntypedClient } from '@/lib/supabase/db';

// In-memory rate limiting map: IP -> { count, resetAt }
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_MAX = 100;
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  entry.count += 1;
  if (entry.count > RATE_LIMIT_MAX) {
    return true;
  }

  return false;
}

// Periodically clean up expired entries to prevent memory leaks
if (typeof globalThis !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of rateLimitMap) {
      if (now > entry.resetAt) {
        rateLimitMap.delete(ip);
      }
    }
  }, 60_000);
}

const trackingSchema = z.object({
  profile_id: z.string().min(1),
  event_type: z.enum(['page_view', 'link_click', 'cta_click']),
  link_id: z.string().optional(),
  referrer: z.string().nullable().optional(),
  device_hint: z.string().optional(),
  screen_width: z.number().optional(),
});

function parseDeviceType(
  userAgent: string,
  screenWidth?: number
): 'mobile' | 'tablet' | 'desktop' {
  // Use screen_width from the client if available (most reliable)
  if (screenWidth !== undefined) {
    if (screenWidth < 768) return 'mobile';
    if (screenWidth < 1024) return 'tablet';
    return 'desktop';
  }

  // Fallback to User-Agent parsing
  const ua = userAgent.toLowerCase();
  if (/mobile|android.*mobile|iphone|ipod/.test(ua)) return 'mobile';
  if (/ipad|android(?!.*mobile)|tablet/.test(ua)) return 'tablet';
  return 'desktop';
}

function parseBrowser(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (ua.includes('firefox')) return 'Firefox';
  if (ua.includes('edg/')) return 'Edge';
  if (ua.includes('opr/') || ua.includes('opera')) return 'Opera';
  if (ua.includes('chrome') && !ua.includes('edg/')) return 'Chrome';
  if (ua.includes('safari') && !ua.includes('chrome')) return 'Safari';
  return 'Other';
}

function parseOS(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (ua.includes('windows')) return 'Windows';
  if (ua.includes('mac os') || ua.includes('macos')) return 'macOS';
  if (ua.includes('linux') && !ua.includes('android')) return 'Linux';
  if (ua.includes('android')) return 'Android';
  if (ua.includes('iphone') || ua.includes('ipad')) return 'iOS';
  return 'Other';
}

export async function POST(request: NextRequest) {
  try {
    // Extract IP
    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip = forwardedFor?.split(',')[0]?.trim() ?? 'unknown';

    // Rate limiting
    if (isRateLimited(ip)) {
      return new NextResponse(null, { status: 429 });
    }

    // Parse body
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return new NextResponse(null, { status: 400 });
    }

    const parsed = trackingSchema.safeParse(body);
    if (!parsed.success) {
      return new NextResponse(null, { status: 400 });
    }

    const { profile_id, event_type, link_id, referrer, screen_width } =
      parsed.data;

    // Extract metadata from headers
    const userAgent = request.headers.get('user-agent') ?? '';
    const headerReferrer = request.headers.get('referer') ?? referrer ?? null;
    const country = request.headers.get('x-vercel-ip-country') ?? null;
    const city = request.headers.get('x-vercel-ip-city') ?? null;

    const deviceType = parseDeviceType(
      userAgent,
      screen_width
    );
    const browser = parseBrowser(userAgent);
    const os = parseOS(userAgent);

    // Insert analytics event
    const db = await createUntypedClient();

    const { error: insertError } = await db.from('analytics_events').insert({
      profile_id,
      event_type,
      link_id: link_id ?? null,
      referrer: headerReferrer,
      country,
      city,
      device_type: deviceType,
      browser,
      os,
      session_id: null,
      utm_source: null,
      utm_medium: null,
      utm_campaign: null,
    });

    if (insertError) {
      console.error('Analytics insert failed:', insertError.message);
    }

    return new NextResponse(null, { status: 200 });
  } catch {
    // Silently fail — analytics should never break the user experience
    return new NextResponse(null, { status: 200 });
  }
}
