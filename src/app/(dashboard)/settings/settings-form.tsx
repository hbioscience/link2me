'use client';

import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { AvatarUpload } from '@/components/dashboard/avatar-upload';
import { PublishToggle } from '@/components/dashboard/publish-toggle';
import {
  profileSchema,
  type ProfileInput,
} from '@/schemas/profile.schema';
import {
  updateProfile,
  checkSlugAvailability,
} from '@/actions/profile.actions';
import { MAX_BIO_LENGTH } from '@/lib/utils/constants';
import type { Profile } from '@/types/profile';

interface SettingsFormProps {
  profile: Profile;
  userId: string;
}

export function SettingsForm({ profile, userId }: SettingsFormProps) {
  const { toast } = useToast();
  const [slugStatus, setSlugStatus] = useState<
    'idle' | 'checking' | 'available' | 'taken'
  >('idle');
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      title: profile.title,
      bio: profile.bio,
      slug: profile.slug,
    },
  });

  const bioValue = watch('bio');
  const slugValue = watch('slug');
  const bioLength = bioValue?.length ?? 0;

  const profileUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/${slugValue || profile.slug}`
      : `/${slugValue || profile.slug}`;

  const handleSlugCheck = useCallback(async () => {
    if (!slugValue || slugValue === profile.slug) {
      setSlugStatus('idle');
      return;
    }

    setSlugStatus('checking');
    try {
      const result = await checkSlugAvailability(slugValue);
      setSlugStatus(result.available ? 'available' : 'taken');
    } catch {
      setSlugStatus('idle');
    }
  }, [slugValue, profile.slug]);

  const handleCopyUrl = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      toast('URL copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Failed to copy URL', 'error');
    }
  }, [profileUrl, toast]);

  const onSubmit = useCallback(
    async (data: ProfileInput) => {
      if (slugStatus === 'taken') {
        toast('This username is already taken', 'error');
        return;
      }

      try {
        const formData = new FormData();
        formData.set('title', data.title);
        formData.set('bio', data.bio);
        formData.set('slug', data.slug);

        const result = await updateProfile(formData);
        if (!result.success) {
          throw new Error(result.error);
        }

        toast('Profile updated successfully', 'success');
        setSlugStatus('idle');
      } catch (err) {
        toast(
          err instanceof Error ? err.message : 'Failed to update profile',
          'error'
        );
      }
    },
    [slugStatus, toast]
  );

  return (
    <div className="space-y-6">
      {/* Avatar Section */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
          Avatar
        </h2>
        <AvatarUpload currentAvatarUrl={profile.avatar_url} userId={userId} />
      </div>

      {/* Profile Details Form */}
      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="space-y-6"
      >
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Profile Details
          </h2>
          <div className="space-y-4">
            {/* Title */}
            <Input
              id="profile-title"
              label="Display Name"
              placeholder="Your name or brand"
              error={errors.title?.message}
              {...register('title')}
            />

            {/* Bio */}
            <div className="space-y-1.5">
              <label
                htmlFor="profile-bio"
                className="block text-sm font-medium text-gray-700"
              >
                Bio
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                placeholder="Tell the world about yourself..."
                className={`flex w-full rounded-lg border bg-white px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.bio
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-gray-900'
                }`}
                {...register('bio')}
              />
              <div className="flex items-center justify-between">
                {errors.bio?.message ? (
                  <p className="text-sm text-red-600">{errors.bio.message}</p>
                ) : (
                  <span />
                )}
                <span
                  className={`text-xs ${
                    bioLength > MAX_BIO_LENGTH
                      ? 'text-red-600'
                      : 'text-gray-400'
                  }`}
                >
                  {bioLength}/{MAX_BIO_LENGTH}
                </span>
              </div>
            </div>

            {/* Slug / Username */}
            <div className="space-y-1.5">
              <Input
                id="profile-slug"
                label="Username"
                placeholder="your-username"
                error={
                  errors.slug?.message ??
                  (slugStatus === 'taken'
                    ? 'This username is already taken'
                    : undefined)
                }
                {...register('slug', {
                  onBlur: () => void handleSlugCheck(),
                })}
              />
              {slugStatus === 'checking' ? (
                <p className="text-xs text-gray-500">Checking availability...</p>
              ) : null}
              {slugStatus === 'available' ? (
                <p className="text-xs text-green-600">Username is available!</p>
              ) : null}
            </div>
          </div>
        </div>

        {/* Profile URL */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Your Link
          </h2>
          <div className="flex items-center gap-2">
            <div className="flex min-w-0 flex-1 items-center rounded-lg border border-gray-200 bg-gray-50 px-3 py-2">
              <span className="truncate text-sm text-gray-600">
                {profileUrl}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleCopyUrl()}
              aria-label="Copy profile URL"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
            <a
              href={profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-700 transition-colors hover:bg-gray-50"
              aria-label="Open profile in new tab"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            isLoading={isSubmitting}
            disabled={!isDirty || slugStatus === 'taken'}
          >
            Save Changes
          </Button>
        </div>
      </form>

      {/* Publish Toggle */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
          Visibility
        </h2>
        <PublishToggle isPublished={profile.is_published} />
      </div>
    </div>
  );
}
