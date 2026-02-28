'use client';

import { useTransition } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { loginSchema, type LoginInput } from '@/schemas/auth.schema';
import { signIn, signInWithOAuth } from '@/actions/auth.actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import { OAuthButton } from '@/components/ui/oauth-button';
import { variants, transitions } from '@/lib/motion';

export default function LoginPage() {
  const searchParams = useSearchParams();
  const callbackError = searchParams.get('error');

  const [isPending, startTransition] = useTransition();
  const [isGooglePending, startGoogleTransition] = useTransition();
  const [isGitHubPending, startGitHubTransition] = useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const serverError = callbackError === 'auth_callback_error'
    ? 'Something went wrong during sign in. Please try again.'
    : null;

  function onSubmit(data: LoginInput) {
    startTransition(async () => {
      const formData = new FormData();
      formData.append('email', data.email);
      formData.append('password', data.password);

      const result = await signIn(formData);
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

  const rootError = errors.root?.message ?? serverError;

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
          Welcome back
        </h1>
        <p className="text-sm text-gray-500">
          Sign in to your account to continue
        </p>
      </div>

      {/* Error message */}
      {rootError ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {rootError}
        </div>
      ) : null}

      {/* Login form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />

        <PasswordInput
          id="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        <Button
          type="submit"
          className="w-full bg-indigo-600 hover:bg-indigo-700 focus-visible:ring-indigo-600"
          size="lg"
          isLoading={isPending}
        >
          Sign in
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

      {/* Sign up link */}
      <p className="text-center text-sm text-gray-500">
        Don&apos;t have an account?{' '}
        <Link
          href="/signup"
          className="font-medium text-indigo-600 transition-colors hover:text-indigo-500"
        >
          Sign up
        </Link>
      </p>
    </motion.div>
  );
}
