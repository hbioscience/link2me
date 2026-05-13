'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles } from 'lucide-react';
import { cn } from '@/lib/h2o/utils';
import { navItems, sectionLabels, type NavItem } from './nav-config';

const sectionsOrder: NavItem['section'][] = [
  'cockpit',
  'finance',
  'operations',
  'intel',
  'system',
];

export function Sidebar() {
  const pathname = usePathname();

  const grouped = sectionsOrder.map((s) => ({
    section: s,
    items: navItems.filter((n) => n.section === s),
  }));

  return (
    <aside className="hidden h-screen w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-slate-200 lg:flex">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-sky-500 to-indigo-600 shadow-lg shadow-sky-500/30">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight text-white">H2O CFO OS</div>
          <div className="text-[10px] uppercase tracking-wider text-slate-400">Pond-to-Wealth</div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {grouped.map(({ section, items }) => (
          <div key={section} className="mb-5">
            <div className="px-3 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              {sectionLabels[section]}
            </div>
            <ul className="space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/h2o'
                    ? pathname === '/h2o'
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        active
                          ? 'bg-gradient-to-r from-indigo-600/40 to-sky-600/20 text-white ring-1 ring-inset ring-indigo-500/40'
                          : 'text-slate-300 hover:bg-slate-800/70 hover:text-white',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          active ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200',
                        )}
                      />
                      <span className="flex-1 truncate">{item.labelTh}</span>
                      {item.badge ? (
                        <span className="rounded-full bg-rose-500/90 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {item.badge}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <div className="rounded-xl bg-slate-900/80 p-3 ring-1 ring-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-400 to-pink-500 text-xs font-bold text-white">
              ว
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-xs font-semibold text-white">คุณวีระชัย</div>
              <div className="truncate text-[10px] text-slate-400">CEO • Siam Aqua Wealth</div>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
