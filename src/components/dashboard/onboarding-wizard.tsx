'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, ChevronRight, ChevronLeft, Plus, Trash2, Sparkles, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/toast';
import { checkSlugAvailability } from '@/actions/profile.actions';
import { completeOnboarding } from '@/actions/onboarding.actions';
import { slugSchema } from '@/schemas/profile.schema';
import { MAX_BIO_LENGTH, APP_NAME } from '@/lib/utils/constants';
import { springs, transitions } from '@/lib/motion';

const TOTAL_STEPS = 4;

interface StarterLink {
  id: string;
  title: string;
  url: string;
}

interface OnboardingWizardProps {
  userId: string;
}

type SlugStatus = 'idle' | 'checking' | 'available' | 'taken' | 'invalid';

const stepVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 300 : -300,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction > 0 ? -300 : 300,
    opacity: 0,
  }),
};

export function OnboardingWizard({ userId }: OnboardingWizardProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Username
  const [slug, setSlug] = useState('');
  const [slugStatus, setSlugStatus] = useState<SlugStatus>('idle');
  const [slugError, setSlugError] = useState('');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Step 2: Profile Info
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Step 3: Links
  const [starterLinks, setStarterLinks] = useState<StarterLink[]>([
    { id: '1', title: '', url: '' },
  ]);

  // Step 1 - Slug validation with debounce
  const validateSlug = useCallback((value: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }

    if (!value) {
      setSlugStatus('idle');
      setSlugError('');
      return;
    }

    const result = slugSchema.safeParse(value);
    if (!result.success) {
      setSlugStatus('invalid');
      setSlugError(result.error.issues[0]?.message ?? 'Invalid username');
      return;
    }

    setSlugStatus('checking');
    setSlugError('');

    debounceRef.current = setTimeout(async () => {
      try {
        const check = await checkSlugAvailability(value);
        if (check.available) {
          setSlugStatus('available');
          setSlugError('');
        } else {
          setSlugStatus('taken');
          setSlugError('This username is already taken');
        }
      } catch {
        setSlugStatus('idle');
        setSlugError('Could not check availability');
      }
    }, 500);
  }, []);

  useEffect(() => {
    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const handleSlugChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '');
      setSlug(value);
      validateSlug(value);
    },
    [validateSlug]
  );

  // Step 3 - Link management
  const addLink = useCallback(() => {
    if (starterLinks.length >= 3) return;
    setStarterLinks((prev) => [
      ...prev,
      { id: String(Date.now()), title: '', url: '' },
    ]);
  }, [starterLinks.length]);

  const removeLink = useCallback((id: string) => {
    setStarterLinks((prev) => prev.filter((l) => l.id !== id));
  }, []);

  const updateLink = useCallback(
    (id: string, field: 'title' | 'url', value: string) => {
      setStarterLinks((prev) =>
        prev.map((l) => (l.id === id ? { ...l, [field]: value } : l))
      );
    },
    []
  );

  // Step validation
  const canProceed = useCallback((): boolean => {
    switch (currentStep) {
      case 1:
        return slugStatus === 'available';
      case 2:
        return displayName.trim().length > 0;
      case 3:
        return true; // Links are optional
      default:
        return false;
    }
  }, [currentStep, slugStatus, displayName]);

  const handleNext = useCallback(() => {
    if (!canProceed()) return;
    setDirection(1);
    setCurrentStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
  }, [canProceed]);

  const handleBack = useCallback(() => {
    setDirection(-1);
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  }, []);

  // Final submission
  const handleComplete = useCallback(async () => {
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.set('slug', slug);
      formData.set('title', displayName);
      formData.set('bio', bio);
      if (avatarUrl) {
        formData.set('avatar_url', avatarUrl);
      }

      // Add starter links
      const validLinks = starterLinks.filter(
        (l) => l.title.trim() && l.url.trim()
      );
      formData.set('links', JSON.stringify(validLinks));

      const result = await completeOnboarding(formData);

      if (!result.success) {
        toast(result.error ?? 'Something went wrong', 'error');
        setIsSubmitting(false);
        return;
      }

      // Move to the success step
      setDirection(1);
      setCurrentStep(4);
    } catch {
      toast('Failed to create profile. Please try again.', 'error');
    } finally {
      setIsSubmitting(false);
    }
  }, [slug, displayName, bio, avatarUrl, starterLinks, toast]);

  const handleGoToDashboard = useCallback(() => {
    router.push('/dashboard');
  }, [router]);

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 py-12">
      {/* Progress Bar */}
      <div className="mb-8 w-full">
        <div className="mb-2 flex justify-between">
          {Array.from({ length: TOTAL_STEPS }, (_, i) => i + 1).map((step) => (
            <div
              key={step}
              className="flex flex-col items-center"
            >
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-all duration-300 ${
                  step < currentStep
                    ? 'bg-green-500 text-white'
                    : step === currentStep
                      ? 'bg-gray-900 text-white'
                      : 'bg-gray-200 text-gray-500'
                }`}
              >
                {step < currentStep ? (
                  <Check className="h-4 w-4" />
                ) : (
                  step
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="relative h-1 w-full overflow-hidden rounded-full bg-gray-200">
          <motion.div
            className="absolute left-0 top-0 h-full rounded-full bg-gray-900"
            initial={false}
            animate={{ width: `${((currentStep - 1) / (TOTAL_STEPS - 1)) * 100}%` }}
            transition={springs.smooth}
          />
        </div>
      </div>

      {/* Step Content */}
      <div className="relative w-full overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          {currentStep === 1 && (
            <motion.div
              key="step-1"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transitions.page}
              className="w-full"
            >
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    Choose your username
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    This will be your public URL: {APP_NAME.toLowerCase()}.app/<strong>{slug || '...'}</strong>
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="relative">
                    <Input
                      id="slug"
                      value={slug}
                      onChange={handleSlugChange}
                      placeholder="yourname"
                      className="pr-10"
                      autoFocus
                    />
                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                      {slugStatus === 'checking' && (
                        <div className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-900" />
                      )}
                      {slugStatus === 'available' && (
                        <Check className="h-5 w-5 text-green-500" />
                      )}
                      {(slugStatus === 'taken' || slugStatus === 'invalid') && (
                        <X className="h-5 w-5 text-red-500" />
                      )}
                    </div>
                  </div>
                  {slugError && (
                    <p className="text-sm text-red-600">{slugError}</p>
                  )}
                  {slugStatus === 'available' && (
                    <p className="text-sm text-green-600">Username is available!</p>
                  )}
                </div>

                <Button
                  onClick={handleNext}
                  disabled={!canProceed()}
                  className="w-full"
                  size="lg"
                >
                  Continue
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div
              key="step-2"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transitions.page}
              className="w-full"
            >
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    Set up your profile
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Tell people who you are
                  </p>
                </div>

                <div className="flex justify-center">
                  <AvatarUploadOnboarding
                    userId={userId}
                    onUpload={setAvatarUrl}
                    currentUrl={avatarUrl}
                  />
                </div>

                <Input
                  id="displayName"
                  label="Display Name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Your Name"
                  error={displayName.length > 100 ? 'Name must be under 100 characters' : undefined}
                />

                <div className="space-y-1.5">
                  <label htmlFor="bio" className="block text-sm font-medium text-gray-700">
                    Bio
                  </label>
                  <textarea
                    id="bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Tell the world about yourself..."
                    rows={3}
                    maxLength={MAX_BIO_LENGTH}
                    className="flex w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm transition-colors placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-0"
                  />
                  <p className="text-right text-xs text-gray-400">
                    {bio.length}/{MAX_BIO_LENGTH}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    size="lg"
                    className="flex-1"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    onClick={handleNext}
                    disabled={!canProceed()}
                    size="lg"
                    className="flex-1"
                  >
                    Continue
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div
              key="step-3"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transitions.page}
              className="w-full"
            >
              <div className="space-y-6">
                <div className="text-center">
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    Add your first links
                  </h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Add up to 3 links to get started. You can always add more later.
                  </p>
                </div>

                <div className="space-y-4">
                  {starterLinks.map((link, index) => (
                    <motion.div
                      key={link.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ delay: index * 0.05 }}
                      className="space-y-2 rounded-lg border border-gray-200 bg-white p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-gray-500">
                          Link {index + 1}
                        </span>
                        {starterLinks.length > 1 && (
                          <button
                            onClick={() => removeLink(link.id)}
                            className="rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <Input
                        placeholder="Link title"
                        value={link.title}
                        onChange={(e) => updateLink(link.id, 'title', e.target.value)}
                      />
                      <Input
                        placeholder="https://example.com"
                        value={link.url}
                        onChange={(e) => updateLink(link.id, 'url', e.target.value)}
                      />
                    </motion.div>
                  ))}

                  {starterLinks.length < 3 && (
                    <button
                      onClick={addLink}
                      className="flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-gray-300 py-3 text-sm font-medium text-gray-500 transition-colors hover:border-gray-400 hover:text-gray-700"
                    >
                      <Plus className="h-4 w-4" />
                      Add another link
                    </button>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleBack}
                    size="lg"
                    className="flex-1"
                  >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    onClick={handleComplete}
                    isLoading={isSubmitting}
                    size="lg"
                    className="flex-1"
                  >
                    {starterLinks.some((l) => l.title.trim() && l.url.trim())
                      ? 'Create Profile'
                      : 'Skip & Create Profile'}
                  </Button>
                </div>
              </div>
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div
              key="step-4"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={transitions.page}
              className="w-full"
            >
              <div className="flex flex-col items-center space-y-6 text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={springs.bouncy}
                >
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
                    <Sparkles className="h-10 w-10 text-green-600" />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, ...transitions.page }}
                >
                  <h2 className="text-2xl font-bold tracking-tight text-gray-900">
                    You&apos;re all set!
                  </h2>
                  <p className="mt-2 text-gray-500">
                    Your profile is live at{' '}
                    <span className="font-medium text-gray-900">
                      {APP_NAME.toLowerCase()}.app/{slug}
                    </span>
                  </p>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, ...transitions.page }}
                  className="flex w-full flex-col gap-3"
                >
                  <Button
                    onClick={handleGoToDashboard}
                    size="lg"
                    className="w-full"
                  >
                    Go to Dashboard
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                  <a
                    href={`/${slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 text-sm font-medium text-gray-500 transition-colors hover:text-gray-900"
                  >
                    View your profile
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * A simplified avatar upload for the onboarding flow.
 * It does NOT call updateProfile (profile doesn't exist yet).
 * Instead, it uploads the file and returns the public URL via callback.
 */
function AvatarUploadOnboarding({
  userId,
  onUpload,
  currentUrl,
}: {
  userId: string;
  onUpload: (url: string) => void;
  currentUrl: string | null;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentUrl);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
      if (!allowedTypes.includes(file.type)) {
        toast('Please upload a JPG, PNG, WebP, or GIF image', 'error');
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        toast('Image must be smaller than 2MB', 'error');
        return;
      }

      const localPreview = URL.createObjectURL(file);
      setPreviewUrl(localPreview);
      setIsUploading(true);

      try {
        const { createClient } = await import('@/lib/supabase/client');
        const supabase = createClient();
        const ext = file.name.split('.').pop() ?? 'jpg';
        const path = `${userId}/avatar-${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('avatars')
          .upload(path, file, { cacheControl: '3600', upsert: true });

        if (uploadError) {
          throw new Error(uploadError.message);
        }

        const { data: urlData } = supabase.storage
          .from('avatars')
          .getPublicUrl(path);

        setPreviewUrl(urlData.publicUrl);
        onUpload(urlData.publicUrl);
        toast('Avatar uploaded!', 'success');
      } catch (err) {
        setPreviewUrl(currentUrl);
        toast(
          err instanceof Error ? err.message : 'Failed to upload avatar',
          'error'
        );
      } finally {
        URL.revokeObjectURL(localPreview);
        setIsUploading(false);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      }
    },
    [userId, onUpload, toast, currentUrl]
  );

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.button
        type="button"
        onClick={handleClick}
        disabled={isUploading}
        className="group relative h-24 w-24 overflow-hidden rounded-full border-2 border-gray-200 bg-gray-100 transition-colors hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={transitions.fade}
      >
        {previewUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={previewUrl}
            alt="Avatar preview"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-gray-400">
            <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
          {isUploading ? (
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <svg className="h-6 w-6 text-white opacity-0 transition-opacity group-hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </div>
      </motion.button>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload avatar"
      />
      <p className="text-xs text-gray-500">
        {isUploading ? 'Uploading...' : 'Click to upload (max 2MB)'}
      </p>
    </div>
  );
}
