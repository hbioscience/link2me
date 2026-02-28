'use client';

import { useCallback, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  Copy,
  Check,
  ExternalLink,
  Settings,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Dropdown, DropdownItem } from '@/components/ui/dropdown';
import { LanguageSwitcher } from '@/components/ui/language-switcher';
import { useUIStore } from '@/stores/ui-store';
import { signOut } from '@/actions/auth.actions';
import type { DashboardUser } from '@/types/dashboard';

interface HeaderProps {
  user: DashboardUser;
}

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/links': 'Links',
  '/appearance': 'Appearance',
  '/analytics': 'Analytics',
  '/settings': 'Settings',
  '/onboarding': 'Onboarding',
};

function getPageTitle(pathname: string): string {
  // Check exact match first
  if (pageTitles[pathname]) {
    return pageTitles[pathname];
  }
  // Check prefix match
  for (const [path, title] of Object.entries(pageTitles)) {
    if (pathname.startsWith(path)) {
      return title;
    }
  }
  return 'Dashboard';
}

export function Header({ user }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { setMobileMenu, mobileMenuOpen } = useUIStore();
  const [copied, setCopied] = useState(false);

  const profileUrl = user.slug ? `link2me.app/${user.slug}` : '';
  const pageTitle = getPageTitle(pathname);

  const handleCopy = useCallback(async () => {
    if (!profileUrl) return;
    try {
      await navigator.clipboard.writeText(`https://${profileUrl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API not available
    }
  }, [profileUrl]);

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-20 flex h-16 items-center justify-between border-b border-gray-200/80 bg-white/80 px-4 backdrop-blur-lg',
        'md:px-6 lg:px-8'
      )}
    >
      {/* Left side */}
      <div className="flex items-center gap-3">
        {/* Mobile hamburger */}
        <button
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 md:hidden"
          onClick={() => setMobileMenu(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <h1 className="text-lg font-semibold text-gray-900 md:text-xl">
          {pageTitle}
        </h1>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Profile URL chip */}
        {profileUrl ? (
          <button
            onClick={handleCopy}
            className={cn(
              'hidden items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-600 transition-all hover:border-gray-300 hover:bg-gray-100 sm:flex',
              copied && 'border-green-200 bg-green-50 text-green-600'
            )}
          >
            <span className="max-w-[200px] truncate">{profileUrl}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-green-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        ) : null}

        {/* Language switcher */}
        <LanguageSwitcher compact />

        {/* Avatar dropdown */}
        <Dropdown
          trigger={
            <button
              className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-medium text-indigo-600 transition-colors hover:bg-indigo-200"
              aria-label="User menu"
            >
              {user.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={user.avatarUrl}
                  alt={user.name || 'User avatar'}
                  className="h-9 w-9 rounded-full object-cover"
                />
              ) : (
                (user.name?.[0] ?? user.email[0] ?? 'U').toUpperCase()
              )}
            </button>
          }
          align="right"
        >
          {/* User info in dropdown */}
          <div className="border-b border-gray-100 px-4 py-3">
            <p className="text-sm font-medium text-gray-900">
              {user.name || 'User'}
            </p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
          </div>

          {user.slug ? (
            <DropdownItem
              onClick={() => {
                window.open(`https://link2me.app/${user.slug}`, '_blank');
              }}
            >
              <ExternalLink className="mr-2 h-4 w-4 text-gray-400" />
              View Profile
            </DropdownItem>
          ) : null}

          <DropdownItem onClick={() => router.push('/settings')}>
            <Settings className="mr-2 h-4 w-4 text-gray-400" />
            Settings
          </DropdownItem>

          <div className="my-1 border-t border-gray-100" />

          <DropdownItem onClick={handleSignOut} destructive>
            <LogOut className="mr-2 h-4 w-4" />
            Sign out
          </DropdownItem>
        </Dropdown>
      </div>
    </header>
  );
}
