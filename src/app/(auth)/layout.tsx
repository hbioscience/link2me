import { Suspense } from 'react';
import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Left: Branding Panel (hidden on mobile) */}
      <div className="hidden w-1/2 bg-gradient-to-br from-indigo-600 to-purple-700 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Link href="/" className="text-2xl font-bold text-white">
          Link2Me
        </Link>
        <div>
          <h2 className="text-3xl font-bold leading-tight text-white">
            Your link-in-bio,
            <br />
            elevated.
          </h2>
          <p className="mt-4 text-lg text-indigo-200">
            Beautiful profiles, 60fps animations, sub-200ms loads.
          </p>
        </div>
        <p className="text-sm text-indigo-300">
          Trusted by 10,000+ creators worldwide
        </p>
      </div>

      {/* Right: Form Panel */}
      <div className="flex w-full items-center justify-center px-6 lg:w-1/2">
        <div className="w-full max-w-sm">
          <Suspense>{children}</Suspense>
        </div>
      </div>
    </div>
  );
}
