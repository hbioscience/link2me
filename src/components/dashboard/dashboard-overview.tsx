'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import {
  Eye,
  MousePointerClick,
  LinkIcon,
  UserCircle,
  ArrowRight,
  Copy,
  Check,
  Palette,
  Share2,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';

interface DashboardOverviewProps {
  userName: string;
  userSlug: string;
}

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  emptyMessage?: string;
}

function StatCard({ icon, label, value, emptyMessage }: StatCardProps) {
  const isEmpty = value === '0';
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50">
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-semibold text-gray-900">{value}</p>
        </div>
      </div>
      {isEmpty && emptyMessage ? (
        <p className="mt-3 text-xs text-gray-400">{emptyMessage}</p>
      ) : null}
    </div>
  );
}

export function DashboardOverview({ userName, userSlug }: DashboardOverviewProps) {
  const [copied, setCopied] = useState(false);

  const profileUrl = userSlug ? `link2me.app/${userSlug}` : '';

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

  const greeting = userName ? `Welcome back, ${userName}` : 'Welcome back';

  return (
    <div className="space-y-6">
      {/* Welcome message */}
      <div>
        <h2 className="text-2xl font-semibold text-gray-900 md:text-3xl">
          {greeting}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Here is an overview of your Link2Me profile.
        </p>
      </div>

      {/* Profile URL banner */}
      {profileUrl ? (
        <div className="flex flex-col gap-3 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm font-medium text-gray-700">Your profile</p>
            <p className="truncate text-sm text-indigo-600">
              https://{profileUrl}
            </p>
          </div>
          <button
            onClick={handleCopy}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all',
              copied
                ? 'border-green-200 bg-green-50 text-green-700'
                : 'border-indigo-200 bg-white text-indigo-600 hover:bg-indigo-50'
            )}
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy link
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="rounded-xl border border-amber-100 bg-amber-50/50 p-4">
          <p className="text-sm text-amber-700">
            Complete your onboarding to get your profile URL.
          </p>
          <Link href="/onboarding" className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-amber-800 hover:underline">
            Set up profile <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={<Eye className="h-5 w-5 text-indigo-600" />}
          label="Total Views"
          value="0"
          emptyMessage="Set up your profile to start tracking"
        />
        <StatCard
          icon={<MousePointerClick className="h-5 w-5 text-indigo-600" />}
          label="Total Clicks"
          value="0"
          emptyMessage="Add links to see click data"
        />
        <StatCard
          icon={<LinkIcon className="h-5 w-5 text-indigo-600" />}
          label="Total Links"
          value="0"
          emptyMessage="Add your first link below"
        />
        <StatCard
          icon={<UserCircle className="h-5 w-5 text-indigo-600" />}
          label="Profile Views (7d)"
          value="0"
          emptyMessage="Share your profile to get views"
        />
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="mb-4 text-lg font-semibold text-gray-900">
          Quick actions
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Add first link */}
          <Link
            href="/links"
            className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 transition-colors group-hover:bg-indigo-100">
              <LinkIcon className="h-5 w-5 text-indigo-600" />
            </div>
            <h4 className="mt-3 text-sm font-semibold text-gray-900">
              Add your first link
            </h4>
            <p className="mt-1 text-xs text-gray-500">
              Start building your link-in-bio by adding links to your social profiles, website, or content.
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs font-medium text-indigo-600">
              Go to Links <ArrowRight className="h-3 w-3" />
            </div>
          </Link>

          {/* Customize appearance */}
          <Link
            href="/appearance"
            className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 transition-colors group-hover:bg-purple-100">
              <Palette className="h-5 w-5 text-purple-600" />
            </div>
            <h4 className="mt-3 text-sm font-semibold text-gray-900">
              Customize your appearance
            </h4>
            <p className="mt-1 text-xs text-gray-500">
              Choose a theme, update your colors, and make your profile uniquely yours.
            </p>
            <div className="mt-3 flex items-center gap-1 text-xs font-medium text-purple-600">
              Go to Appearance <ArrowRight className="h-3 w-3" />
            </div>
          </Link>

          {/* Share profile */}
          <div className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-200 hover:shadow-md">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 transition-colors group-hover:bg-emerald-100">
              <Share2 className="h-5 w-5 text-emerald-600" />
            </div>
            <h4 className="mt-3 text-sm font-semibold text-gray-900">
              Share your profile
            </h4>
            <p className="mt-1 text-xs text-gray-500">
              {profileUrl
                ? 'Copy your profile URL and share it on social media, email signatures, and more.'
                : 'Set up your profile first, then share it everywhere.'}
            </p>
            {profileUrl ? (
              <Button
                variant="ghost"
                size="sm"
                className="mt-3 h-auto px-0 py-0 text-xs font-medium text-emerald-600 hover:bg-transparent hover:text-emerald-700"
                onClick={handleCopy}
              >
                {copied ? 'Copied!' : 'Copy URL'} <ArrowRight className="ml-1 h-3 w-3" />
              </Button>
            ) : (
              <Link
                href="/onboarding"
                className="mt-3 flex items-center gap-1 text-xs font-medium text-emerald-600"
              >
                Set up profile <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
