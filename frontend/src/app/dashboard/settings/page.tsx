'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Globe, KeyRound, Loader2, LogOut, RefreshCw, Shield } from 'lucide-react';
import { apiClient, ApiError, getStoredTokens } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useThemeStore } from '@/store/useThemeStore';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';

function SettingsWorkspace() {
  const router = useRouter();
  const { toast } = useToast();
  const { setSession, user, logout } = useAuthStore();
  const { isDarkMode, setTheme } = useThemeStore();

  const [refreshing, setRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const handleRefreshToken = async () => {
    setError(null);
    setFeedback(null);
    const tokens = getStoredTokens();
    if (!tokens?.refresh_token) {
      setError('No refresh token found in local storage.');
      return;
    }
    setRefreshing(true);
    try {
      const nextTokens = await apiClient.auth.refresh(tokens.refresh_token);
      if (user) setSession({ user, tokens: nextTokens });
      setFeedback('Access and refresh tokens rotated via POST /api/v1/auth/refresh.');
      toast({ title: 'Session Refreshed', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Token refresh failed.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters.');
      return;
    }
    setChangingPw(true);
    try {
      await apiClient.users.updatePassword({
        current_password: currentPassword,
        new_password: newPassword,
      });
      setCurrentPassword('');
      setNewPassword('');
      setFeedback('Password updated via PATCH /api/v1/users/password.');
      toast({ title: 'Password Updated', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update password.');
    } finally {
      setChangingPw(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-h1 text-foreground">Security &amp; Settings</h1>
        <p className="text-caption text-muted-foreground">
          Manage theme, language preferences, password, and active JWT session tokens
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div role="status" className="p-3.5 rounded-xl bg-[#168653]/10 border border-[#168653]/30 text-[#168653] dark:text-indiaGreen-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface-card p-6 rounded-2xl space-y-4">
          <h2 className="text-h3 text-foreground flex items-center gap-2">
            <Globe className="w-4 h-4 text-saffron-500" />
            <span>Appearance &amp; Language</span>
          </h2>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted/50 border border-border gap-3">
            <div>
              <p className="text-xs font-bold text-foreground">Dark Theme</p>
              <p className="text-xs text-muted-foreground">
                {isDarkMode ? 'Dark theme enabled' : 'Light theme enabled'}
              </p>
            </div>
            <Switch checked={isDarkMode} onCheckedChange={(checked) => setTheme(checked)} aria-label="Toggle dark mode" />
          </div>

          <div className="flex items-center justify-between p-3.5 rounded-xl bg-muted/50 border border-border gap-3">
            <div>
              <p className="text-xs font-bold text-foreground">Portal Language</p>
              <p className="text-xs text-muted-foreground">English, தமிழ், हिन्दी</p>
            </div>
            <LanguageSwitcher />
          </div>
        </div>

        <div className="surface-card p-6 rounded-2xl space-y-4">
          <h2 className="text-h3 text-foreground flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#138A52]" />
            <span>Session &amp; Token Management</span>
          </h2>

          <p className="text-xs text-muted-foreground leading-relaxed">
            Sessions use HS256 JWT tokens issued by Express.js with MongoDB token revocation on logout.
          </p>

          <div className="flex flex-col gap-2.5">
            <Button type="button" variant="outline" onClick={() => void handleRefreshToken()} disabled={refreshing}>
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Rotate Access Token</span>
            </Button>

            <Button type="button" variant="destructive" onClick={() => void handleSignOut()}>
              <LogOut className="w-4 h-4" />
              <span>Revoke Token &amp; Sign Out</span>
            </Button>
          </div>
        </div>
      </div>

      <form onSubmit={handleChangePassword} className="surface-card p-6 rounded-2xl space-y-4">
        <h2 className="text-h3 text-foreground flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-saffron-500" />
          <span>Update Password</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="cp-current">Current Password</Label>
            <div className="relative">
              <Input
                id="cp-current"
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="pr-12"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((v) => !v)}
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                className="absolute right-1 top-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cp-new">New Password (min 8 chars)</Label>
            <div className="relative">
              <Input
                id="cp-new"
                type={showNew ? 'text' : 'password'}
                minLength={8}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="pr-12"
              />
              <button
                type="button"
                onClick={() => setShowNew((v) => !v)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute right-1 top-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <Button type="submit" variant="default" disabled={changingPw}>
          {changingPw ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Updating Password...</span>
            </>
          ) : (
            <span>Update Password</span>
          )}
        </Button>
      </form>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <AuthGuard title="Security & Settings">
      <SettingsWorkspace />
    </AuthGuard>
  );
}
