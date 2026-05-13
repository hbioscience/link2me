'use client';

import { Bell, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/h2o/ui/button';

interface TopbarProps {
  title: string;
  subtitle?: string;
}

export function Topbar({ title, subtitle }: TopbarProps) {
  const today = new Date().toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/85 px-6 backdrop-blur">
      <div className="min-w-0">
        <h1 className="truncate text-lg font-semibold tracking-tight text-slate-900">
          {title}
        </h1>
        {subtitle ? (
          <p className="truncate text-xs text-slate-500">{subtitle}</p>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-500 md:flex">
          <Search className="h-4 w-4" />
          <span>ค้นหา…</span>
          <kbd className="ml-2 rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[10px] text-slate-500">⌘K</kbd>
        </div>

        <div className="hidden text-xs text-slate-500 md:block">{today}</div>

        <Button variant="ghost" size="sm" className="relative h-9 w-9 px-0">
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
        </Button>

        <Button variant="primary" size="sm" className="gap-1.5">
          <Sparkles className="h-4 w-4" />
          ถาม AI CFO
        </Button>
      </div>
    </header>
  );
}
