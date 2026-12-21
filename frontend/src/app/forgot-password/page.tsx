'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Mail, Scale } from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [identifier, setIdentifier] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sentInfo, setSentInfo] = useState<{ expires_in_minutes: number } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('Enter your registered email address or mobile number.');
      return;
    }
    setError(null);
    setSentInfo(null);
    setLoading(true);
    try {
      const res = await apiClient.auth.forgotPassword(identifier.trim());
      setSentInfo({ expires_in_minutes: res.expires_in_minutes });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to send recovery code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md surface-card p-6 sm:p-8 rounded-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-saffron-500">
            <Scale className="w-6 h-6" />
          </div>
          <h1 className="text-h2 text-foreground">{t('auth.forgotTitle')}</h1>
          <p className="text-caption text-muted-foreground">{t('auth.forgotSubtitle')}</p>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {sentInfo && (
          <div role="status" className="p-3.5 rounded-xl bg-[#168653]/10 border border-[#168653]/30 text-[#168653] dark:text-indiaGreen-300 text-xs space-y-1.5">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Recovery code sent (expires in {sentInfo.expires_in_minutes} minutes).</span>
            </div>
            <div className="pt-1">
              <Link href={`/reset-password?identifier=${encodeURIComponent(identifier.trim())}`} className="font-bold underline">
                Continue to Reset Password →
              </Link>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="fp-identifier">Registered Email or Mobile</Label>
            <div className="relative">
              <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
              <Input
                id="fp-identifier"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or +919876543210"
                className="pl-10"
              />
            </div>
          </div>

          <Button type="submit" variant="default" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Requesting Code...</span>
              </>
            ) : (
              <span>Send Recovery Code</span>
            )}
          </Button>
        </form>

        <div className="pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
          <Link href="/login" className="inline-flex items-center gap-1 font-semibold hover:text-foreground">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
          <Link href="/reset-password" className="font-semibold text-navy-900 dark:text-saffron-400 hover:underline">
            Have a reset code?
          </Link>
        </div>
      </div>
    </div>
  );
}
