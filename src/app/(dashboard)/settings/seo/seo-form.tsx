'use client';

import { useState, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Globe, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { seoSchema, type SEOInput } from '@/schemas/seo.schema';
import { updateSEOSettings } from '@/actions/seo.actions';
import { springs, variants } from '@/lib/motion';

interface SEOFormProps {
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  profileTitle: string;
  profileSlug: string;
  profileBio: string;
}

const MAX_TITLE_LENGTH = 60;
const MAX_DESC_LENGTH = 160;

export function SEOForm({
  seoTitle,
  seoDescription,
  ogImageUrl,
  profileTitle,
  profileSlug,
  profileBio,
}: SEOFormProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isDirty },
  } = useForm<SEOInput>({
    resolver: zodResolver(seoSchema),
    defaultValues: {
      seoTitle: seoTitle ?? '',
      seoDescription: seoDescription ?? '',
      ogImageUrl: ogImageUrl ?? '',
    },
  });

  const watchedTitle = watch('seoTitle') ?? '';
  const watchedDescription = watch('seoDescription') ?? '';
  const watchedOgImage = watch('ogImageUrl') ?? '';

  const displayTitle = watchedTitle || `${profileTitle} | Link2Me`;
  const displayDescription =
    watchedDescription || profileBio || `Check out ${profileTitle}'s links on Link2Me`;
  const displayUrl = `link2me.app/${profileSlug}`;

  const onSubmit = useCallback(
    async (data: SEOInput) => {
      setIsSaving(true);
      try {
        const result = await updateSEOSettings({
          seoTitle: data.seoTitle ?? '',
          seoDescription: data.seoDescription ?? '',
          ogImageUrl: data.ogImageUrl ?? '',
        });

        if (!result.success) {
          throw new Error(result.error);
        }

        toast('SEO settings saved', 'success');
      } catch (err) {
        toast(
          err instanceof Error ? err.message : 'Failed to save SEO settings',
          'error'
        );
      } finally {
        setIsSaving(false);
      }
    },
    [toast]
  );

  return (
    <motion.div
      className="space-y-6"
      initial={variants.fadeUp.initial}
      animate={variants.fadeUp.animate}
      transition={springs.smooth}
    >
      <form
        onSubmit={(e) => void handleSubmit(onSubmit)(e)}
        className="space-y-6"
      >
        {/* SEO Fields */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gray-500">
            Search Engine Optimization
          </h2>
          <div className="space-y-4">
            {/* SEO Title */}
            <div className="space-y-1.5">
              <Input
                id="seo-title"
                label="SEO Title"
                placeholder={`${profileTitle} | Link2Me`}
                error={errors.seoTitle?.message}
                {...register('seoTitle')}
              />
              <div className="flex justify-end">
                <span
                  className={`text-xs ${
                    watchedTitle.length > MAX_TITLE_LENGTH
                      ? 'text-red-600'
                      : watchedTitle.length > MAX_TITLE_LENGTH - 10
                        ? 'text-amber-600'
                        : 'text-gray-400'
                  }`}
                >
                  {watchedTitle.length}/{MAX_TITLE_LENGTH}
                </span>
              </div>
            </div>

            {/* Meta Description */}
            <div className="space-y-1.5">
              <label
                htmlFor="seo-description"
                className="block text-sm font-medium text-gray-700"
              >
                Meta Description
              </label>
              <textarea
                id="seo-description"
                rows={3}
                placeholder={`Check out ${profileTitle}'s links on Link2Me`}
                className={`flex w-full rounded-lg border bg-white px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 ${
                  errors.seoDescription
                    ? 'border-red-500 focus:ring-red-500'
                    : 'border-gray-300 focus:ring-gray-900'
                }`}
                {...register('seoDescription')}
              />
              <div className="flex items-center justify-between">
                {errors.seoDescription?.message ? (
                  <p className="text-sm text-red-600">
                    {errors.seoDescription.message}
                  </p>
                ) : (
                  <span />
                )}
                <span
                  className={`text-xs ${
                    watchedDescription.length > MAX_DESC_LENGTH
                      ? 'text-red-600'
                      : watchedDescription.length > MAX_DESC_LENGTH - 20
                        ? 'text-amber-600'
                        : 'text-gray-400'
                  }`}
                >
                  {watchedDescription.length}/{MAX_DESC_LENGTH}
                </span>
              </div>
            </div>

            {/* OG Image URL */}
            <Input
              id="og-image-url"
              label="Social Image URL (OG Image)"
              placeholder="https://example.com/og-image.jpg"
              error={errors.ogImageUrl?.message}
              {...register('ogImageUrl')}
            />
            <p className="text-xs text-gray-400">
              Recommended size: 1200 x 630 pixels. Used when shared on social media.
            </p>
          </div>
        </div>

        {/* Google Search Preview */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Search className="h-4 w-4 text-gray-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              Google Search Preview
            </h2>
          </div>
          <div className="rounded-lg border border-gray-100 bg-gray-50 p-4">
            <div className="space-y-1">
              <p className="text-xs text-green-700">{displayUrl}</p>
              <p className="text-lg text-blue-700 hover:underline">
                {displayTitle.length > MAX_TITLE_LENGTH
                  ? `${displayTitle.slice(0, MAX_TITLE_LENGTH)}...`
                  : displayTitle}
              </p>
              <p className="text-sm text-gray-600">
                {displayDescription.length > MAX_DESC_LENGTH
                  ? `${displayDescription.slice(0, MAX_DESC_LENGTH)}...`
                  : displayDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Social Card Preview */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-4 w-4 text-gray-400" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
              Social Card Preview
            </h2>
          </div>
          <div className="overflow-hidden rounded-lg border border-gray-200">
            {/* OG Image area */}
            <div className="flex h-40 items-center justify-center bg-gray-100">
              {watchedOgImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={watchedOgImage}
                  alt="Social card preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-gray-400">
                  <Globe className="h-8 w-8" />
                  <span className="text-xs">No image set</span>
                </div>
              )}
            </div>
            <div className="border-t border-gray-200 bg-white p-3">
              <p className="text-xs uppercase text-gray-400">{displayUrl}</p>
              <p className="mt-0.5 text-sm font-semibold text-gray-900">
                {displayTitle.length > MAX_TITLE_LENGTH
                  ? `${displayTitle.slice(0, MAX_TITLE_LENGTH)}...`
                  : displayTitle}
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                {displayDescription.length > MAX_DESC_LENGTH
                  ? `${displayDescription.slice(0, MAX_DESC_LENGTH)}...`
                  : displayDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            isLoading={isSaving}
            disabled={!isDirty}
          >
            Save SEO Settings
          </Button>
        </div>
      </form>
    </motion.div>
  );
}
