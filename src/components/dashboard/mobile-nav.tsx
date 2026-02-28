'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Link as LinkIcon,
  Palette,
  BarChart3,
  MoreHorizontal,
  Settings,
  Search,
  Mail,
  Heart,
  Code,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const tabs = [
  { href: '/links', label: 'Links', icon: LinkIcon },
  { href: '/appearance', label: 'Appearance', icon: Palette },
  { href: '/analytics', label: 'Analytics', icon: BarChart3 },
] as const;

const overflowItems = [
  { href: '/subscribers', label: 'Subscribers', icon: Mail },
  { href: '/tips', label: 'Tips', icon: Heart },
  { href: '/settings/api', label: 'API', icon: Code },
  { href: '/settings', label: 'Settings', icon: Settings },
  { href: '/settings/seo', label: 'SEO', icon: Search },
] as const;

export function MobileNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  return (
    <>
      {/* Overflow menu backdrop + panel */}
      <AnimatePresence>
        {showMore ? (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMore(false)}
            />
            <motion.div
              className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-4 right-4 z-50 rounded-xl border border-gray-200 bg-white p-2 shadow-lg md:hidden"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.15 }}
            >
              <div className="mb-2 flex items-center justify-between px-2 pt-1">
                <span className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  More
                </span>
                <button
                  onClick={() => setShowMore(false)}
                  className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {overflowItems.map((item) => {
                const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setShowMore(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-indigo-50 text-indigo-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    )}
                  >
                    <Icon className={cn('h-5 w-5', isActive ? 'text-indigo-600' : 'text-gray-400')} />
                    {item.label}
                  </Link>
                );
              })}
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>

      {/* Bottom tab bar */}
      <nav
        className={cn(
          'fixed bottom-0 left-0 right-0 z-40 border-t border-gray-200/80 bg-white/80 backdrop-blur-lg md:hidden',
          'pb-[env(safe-area-inset-bottom)]'
        )}
      >
        <div className="flex items-center justify-around px-2">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
            const Icon = tab.icon;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={cn(
                  'flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors',
                  isActive ? 'text-indigo-600' : 'text-gray-400'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-indigo-600' : 'text-gray-400')} />
                <span>{tab.label}</span>
              </Link>
            );
          })}

          {/* More button */}
          <button
            onClick={() => setShowMore(!showMore)}
            className={cn(
              'flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors',
              showMore ? 'text-indigo-600' : 'text-gray-400'
            )}
          >
            <MoreHorizontal className={cn('h-5 w-5', showMore ? 'text-indigo-600' : 'text-gray-400')} />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
