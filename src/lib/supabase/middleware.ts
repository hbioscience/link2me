import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Validate that a redirect URL is safe (same-origin only).
 * Prevents open redirect attacks by ensuring the redirect target
 * is a relative path on the same host.
 */
function isSafeRedirect(url: string, request: NextRequest): boolean {
  // Only allow relative paths (starting with /)
  if (!url.startsWith('/')) return false;
  // Block protocol-relative URLs
  if (url.startsWith('//')) return false;

  try {
    const resolved = new URL(url, request.nextUrl.origin);
    return resolved.origin === request.nextUrl.origin;
  } catch {
    return false;
  }
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, searchParams } = request.nextUrl;

  const isAuthPage = pathname.startsWith('/login') ||
    pathname.startsWith('/signup');
  const isDashboardPage = pathname.startsWith('/dashboard') ||
    pathname.startsWith('/links') ||
    pathname.startsWith('/appearance') ||
    pathname.startsWith('/analytics') ||
    pathname.startsWith('/settings') ||
    pathname.startsWith('/onboarding');

  // Protect dashboard routes — redirect unauthenticated users to login
  if (!user && isDashboardPage) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    // Preserve the intended destination for post-login redirect
    const redirectTo = pathname;
    if (isSafeRedirect(redirectTo, request)) {
      url.searchParams.set('redirect_to', redirectTo);
    }
    return NextResponse.redirect(url);
  }

  // Redirect authenticated users away from auth pages
  if (user && isAuthPage) {
    const url = request.nextUrl.clone();
    // Support safe redirect_to param for post-login navigation
    const redirectTo = searchParams.get('redirect_to');
    if (redirectTo && isSafeRedirect(redirectTo, request)) {
      url.pathname = redirectTo;
    } else {
      url.pathname = '/dashboard';
    }
    url.searchParams.delete('redirect_to');
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
