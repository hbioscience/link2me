'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Link as LinkIcon,
  Palette,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Search,
  Mail,
  Users,
  Heart,
  Code,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useUIStore } from '@/stores/ui-store';
import { signOut } from '@/actions/auth.actions';
import type { DashboardUser } from '@/types/dashboard';

interface SidebarProps {
  user: DashboardUser;
}

const navItems = [
  { href: '/links', label: 'Links', icon: LinkIcon },
  { href: '/appearance', label: 'Appearance', icon: Palette },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/subscribers', label: 'Subscribers', icon: Mail },
  { href: '/tips', label: 'Tips', icon: Heart },
  { href: '/settings/team', label: 'Team', icon: Users },
  { href: '/settings/api', label: 'API', icon: Code },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/settings/seo', label: 'SEO', icon: Search },
] as const;

const springTransition = {
  type: 'spring' as const,
  stiffness: 300,
  damping: 30,
};

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();
  const { sidebarCollapsed, toggleSidebar } = useUIStore();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <motion.aside
      className={cn(
        'fixed left-0 top-0 z-30 hidden h-screen flex-col border-r border-gray-200 bg-white md:flex'
      )}
      animate={{
        width: sidebarCollapsed ? 64 : 240,
      }}
      transition={springTransition}
    >
      {/* Logo */}
      <div className="flex h-16 items-center justify-between border-b border-gray-100 px-4">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600">
            <span className="text-sm font-bold text-white">L</span>
          </div>
          <motion.span
            className="font-display text-lg font-bold text-gray-900"
            animate={{
              opacity: sidebarCollapsed ? 0 : 1,
              width: sidebarCollapsed ? 0 : 'auto',
            }}
            transition={springTransition}
            style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
          >
            Link2Me
          </motion.span>
        </Link>
        <motion.button
          onClick={toggleSidebar}
          className="hidden rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 lg:flex"
          animate={{
            opacity: sidebarCollapsed ? 0 : 1,
            width: sidebarCollapsed ? 0 : 'auto',
          }}
          transition={springTransition}
          style={{ overflow: 'hidden' }}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft className="h-4 w-4" />
        </motion.button>
      </div>

      {/* Expand button when collapsed */}
      {sidebarCollapsed ? (
        <button
          onClick={toggleSidebar}
          className="mx-auto mt-2 hidden rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 lg:flex"
          aria-label="Expand sidebar"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      ) : null}

      {/* Navigation */}
      <nav className="flex-1 space-y-1 px-3 py-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              )}
            >
              <Icon className={cn('h-5 w-5 shrink-0', isActive ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600')} />
              <motion.span
                animate={{
                  opacity: sidebarCollapsed ? 0 : 1,
                  width: sidebarCollapsed ? 0 : 'auto',
                }}
                transition={springTransition}
                style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
              >
                {item.label}
              </motion.span>

              {/* Tooltip for collapsed state */}
              {sidebarCollapsed ? (
                <div className="pointer-events-none absolute left-full ml-2 hidden rounded-md bg-gray-900 px-2 py-1 text-xs text-white opacity-0 shadow-lg transition-opacity group-hover:opacity-100 md:block">
                  {item.label}
                </div>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="mx-3 border-t border-gray-200" />

      {/* User section */}
      <div className="p-3">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-medium text-indigo-600">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt={user.name || 'User avatar'}
                className="h-8 w-8 rounded-full object-cover"
              />
            ) : (
              (user.name?.[0] ?? user.email[0] ?? 'U').toUpperCase()
            )}
          </div>
          <motion.div
            className="min-w-0 flex-1"
            animate={{
              opacity: sidebarCollapsed ? 0 : 1,
              width: sidebarCollapsed ? 0 : 'auto',
            }}
            transition={springTransition}
            style={{ overflow: 'hidden' }}
          >
            <p className="truncate text-sm font-medium text-gray-900">
              {user.name || 'User'}
            </p>
            <p className="truncate text-xs text-gray-500">
              {user.email}
            </p>
          </motion.div>
        </div>

        <button
          onClick={handleSignOut}
          className={cn(
            'mt-1 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-600 transition-colors hover:bg-gray-50 hover:text-gray-900'
          )}
        >
          <LogOut className="h-5 w-5 shrink-0 text-gray-400" />
          <motion.span
            animate={{
              opacity: sidebarCollapsed ? 0 : 1,
              width: sidebarCollapsed ? 0 : 'auto',
            }}
            transition={springTransition}
            style={{ overflow: 'hidden', whiteSpace: 'nowrap' }}
          >
            Sign out
          </motion.span>
        </button>
      </div>
    </motion.aside>
  );
}
