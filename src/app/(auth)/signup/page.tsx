'use client';

import { useTransition, useMemo } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { signupSchema, type SignupInput } from '@/schemas/auth.schema';
import { signUp, signInWithOAuth } from '@/actions/auth.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { OAuthButton } from '@/components/ui/oauth-button';
import { variants, transitions } from '@/lib/motion';
import { cn } from '@/lib/utils/cn';

type PasswordStrength = 'weak' | 'medium' | 'strong';

function getPasswordStrength(password: string): PasswordStrength {
  if (password.length === 0) return 'weak';

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score >= 4) return 'strong';
  if (score >= 2) return 'medium';
  return 'weak';
}

const strengthConfig: Record<PasswordStrength, { label: string; color: string; width: string }> = {
  weak: { label: 'Weak', color: 'bg-red-500', width: 'w-1/3' },
  medium: { label: 'Medium', color: 'bg-yellow-500', width: 'w-2/3' },
  strong: { label: 'Strong', color: 'bg-green-500', width: 'w-full' },
};

export default function SignupPage() {
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();
  const [isGitHubPending, startGitHubTransition] = useTransition();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
  });

  const passwordValue = watch('password', '');
  const strength = useMemo(() => getPasswordStrength(passwordValue), [passwordValue]);
  const strengthInfo = strengthConfig[strength];

  function onSubmit(data: SignupInput) {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('email', data.email);
      formData.append('password', data.password);
      formData.append('full_name', data.full_name);

      const result = await signUp(formData);
      if (result?.error) {
        setError('root', { message: result.error });
      }
    });
  }

  function handleOAuth(provider: 'google' | 'github') {
    const startFn = provider === 'google' ? startGoogleTransition : startGitHubTransition;
    startFn(async () => {
      await signInWithOAuth(provider);
    });
  }

  const rootError = errors.root?.message;

  return (
    <motion.div
      initial={variants.fadeUp.initial}
      animate={variants.fadeUp.animate}
      transition={transitions.fade}
      className="space-y-6"
    >
      {/* Header */}
      <div className="space-y-2">
        <Link href="/" className="text-2xl font-bold text-indigo-600 lg:hidden">
          Link2Me
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Create your account
        </h1>
        <p className="text-sm text-gray-500">
          Start building your link-in-bio in seconds
        </p>
      </div>

      {/* Error message */}
      {rootError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {rootError}
        </div>
      ) : null}

      {/* Signup form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="full_name"
          label="Full name"
          type="text"
          placeholder="John Doe"
          autoComplete="name"
          error={errors.full_name?.message}
          {...register('full_name')}
        />

        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <div className="space-y-2">
          <PasswordInput
            id="password"
            label="Password"
            placeholder="Create a password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register('password')}
          />

          {/* Password strength indicator */}
          {passwordValue.length > 0 ? (
            <div className="space-y-1">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className={cn(
                    'h-full rounded-full transition-all duration-300',
                    strengthInfo.color,
                    strengthInfo.width
                  )}
                />
              </div>
              <p className={cn(
                'text-xs',
                strength === 'weak' && 'text-red-600',
                strength === 'medium' && 'text-yellow-600',
                strength === 'strong' && 'text-green-600'
              )}>
                {strengthInfo.label} password
              </p>
            </div>
          ) : null}
        </div>

        <Button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-600"
          size="lg"
          isLoading={isPending}
        >
          Create account
        </Button>
      </form>

      {/* Divider */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-gray-500">or continue with</span>
        </div>
      </div>

      {/* OAuth buttons */}
      <div className="grid grid-cols-2 gap-3">
        <OAuthButton
          provider="google"
          onClick={() => handleOAuth('google')}
          isLoading={isGooglePending}
          disabled={isPending || isGitHubPending}
        />
        <OAuthButton
          provider="github"
          onClick={() => handleOAuth('github')}
          isLoading={isGitHubPending}
          disabled={isPending || isGooglePending}
        />
      </div>

      {/* Sign in link */}
      <p className="text-center text-sm text-gray-500">
        Already have an account?{' '}
        <Link
          href="/login"
          className="font-medium text-indigo-600 transition-colors hover:text-indigo-500"
        >
          Sign in
        </Link>
      </p>
    </motion.div>
  );
}
