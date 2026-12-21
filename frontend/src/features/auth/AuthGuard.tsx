'use client';

import React from 'react';
import Link from 'next/link';
import { Lock, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export const AuthGuard: React.FC<{ children: React.ReactNode; title?: string }> = ({
  children,
  title = 'NyayaSetu Workspace',
}) => {
  const { isAuthenticated, isHydrating } = useAuthStore();

  if (isHydrating) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
          <Skeleton className="h-28 rounded-2xl" />
        </div>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto my-10 surface-card rounded-2xl p-6 sm:p-8 text-center space-y-5">
        <div className="h-14 w-14 rounded-2xl bg-navy-900 text-saffron-400 flex items-center justify-center mx-auto shadow-soft">
          <Lock className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-saffron-500/10 text-saffron-700 dark:text-saffron-300 text-xs font-semibold border border-saffron-500/20">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Authentication Required</span>
          </div>
          <h1 className="text-h2 text-foreground">{title}</h1>
          <p className="text-body-sm text-muted-foreground">
            Sign in with your NyayaSetu account to access your protected workspace, documents, cases, and AI tools.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          <Button asChild variant="default">
            <Link href="/login">
              <LogIn className="w-4 h-4" />
              <span>Sign In</span>
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/register">
              <UserPlus className="w-4 h-4" />
              <span>Create Account</span>
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
