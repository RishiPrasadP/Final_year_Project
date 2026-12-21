'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  Scale,
  Smartphone,
} from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

export default function LoginPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { toast } = useToast();
  const { isAuthenticated, loginWithPassword, verifyOtpLogin } = useAuthStore();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/dashboard');
    }
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!identifier.trim()) errs.identifier = 'Enter your registered email or mobile number.';
    if (password.length < 6) errs.password = 'Password must be at least 6 characters.';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setError(null);
    setInfo(null);
    setLoading(true);
    try {
      await loginWithPassword(identifier.trim(), password);
      toast({ title: 'Signed in successfully', description: 'Redirecting to your workspace...', variant: 'success' });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign in. Check credentials and server status.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async () => {
    if (!otpIdentifier.trim()) {
      setFieldErrors({ otpIdentifier: 'Enter your registered email or mobile number.' });
      return;
    }
    setFieldErrors({});
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const res = await apiClient.auth.requestOtp({
        identifier: otpIdentifier.trim(),
        purpose: 'login',
      });
      setOtpSent(true);
      setCooldown(30);
      const msg = `Verification code sent (expires in ${res.expires_in_minutes} minutes).`;
      setInfo(msg);
      toast({ title: 'OTP Requested', description: msg, variant: 'info' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to request OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!otpIdentifier.trim()) errs.otpIdentifier = 'Identifier is required.';
    if (otpCode.trim().length < 4) errs.otpCode = 'Enter the 6-digit verification code.';
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      await verifyOtpLogin(otpIdentifier.trim(), otpCode.trim());
      toast({ title: 'OTP Verified', description: 'Signed in successfully.', variant: 'success' });
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'OTP verification failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-md surface-card p-6 sm:p-8 rounded-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-saffron-500">
            <Scale className="w-6 h-6" />
          </div>
          <h1 className="text-h2 text-foreground">{t('auth.loginTitle')}</h1>
          <p className="text-caption text-muted-foreground">{t('auth.loginSubtitle')}</p>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {info && (
          <div role="status" className="p-3.5 rounded-xl bg-[#168653]/10 border border-[#168653]/30 text-[#168653] dark:text-indiaGreen-300 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <p>{info}</p>
          </div>
        )}

        <Tabs
          defaultValue="password"
          onValueChange={() => {
            setError(null);
            setInfo(null);
            setFieldErrors({});
          }}
        >
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="password">{t('auth.passwordTab')}</TabsTrigger>
            <TabsTrigger value="otp">{t('auth.otpTab')}</TabsTrigger>
          </TabsList>

          <TabsContent value="password">
            <form onSubmit={handlePasswordSubmit} noValidate className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="login-identifier">Email or Mobile Number</Label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                  <Input
                    id="login-identifier"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.identifier)}
                    aria-describedby={fieldErrors.identifier ? 'login-id-err' : undefined}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="citizen@example.com or +919876543210"
                    className="pl-10"
                  />
                </div>
                {fieldErrors.identifier && (
                  <p id="login-id-err" className="text-xs text-[#D64545]">{fieldErrors.identifier}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="login-password">Password</Label>
                  <Link href="/forgot-password" className="text-xs font-semibold text-navy-900 dark:text-saffron-400 hover:underline">
                    {t('auth.forgotLink')}
                  </Link>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'login-pw-err' : undefined}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pl-10 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    className="absolute right-1 top-0.5 inline-flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p id="login-pw-err" className="text-xs text-[#D64545]">{fieldErrors.password}</p>
                )}
              </div>

              <Button type="submit" variant="default" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>{t('nav.login')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="otp">
            <form onSubmit={handleVerifyOtp} noValidate className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="otp-identifier">Registered Email or Mobile</Label>
                <div className="relative">
                  <Smartphone className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                  <Input
                    id="otp-identifier"
                    type="text"
                    required
                    aria-invalid={Boolean(fieldErrors.otpIdentifier)}
                    value={otpIdentifier}
                    onChange={(e) => setOtpIdentifier(e.target.value)}
                    placeholder="Registered email or mobile"
                    className="pl-10"
                  />
                </div>
                {fieldErrors.otpIdentifier && (
                  <p className="text-xs text-[#D64545]">{fieldErrors.otpIdentifier}</p>
                )}
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => void handleRequestOtp()}
                disabled={loading || cooldown > 0}
              >
                {cooldown > 0
                  ? `Resend OTP in ${cooldown}s`
                  : otpSent
                  ? 'Resend Verification OTP'
                  : 'Send 6-Digit OTP'}
              </Button>

              {otpSent && (
                <div className="space-y-4 pt-3 border-t border-border">
                  <div className="space-y-1.5">
                    <Label htmlFor="otp-code">6-Digit OTP Code</Label>
                    <div className="relative">
                      <KeyRound className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                      <Input
                        id="otp-code"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        aria-invalid={Boolean(fieldErrors.otpCode)}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 6-digit OTP"
                        className="pl-10 font-mono tracking-widest"
                      />
                    </div>
                    {fieldErrors.otpCode && (
                      <p className="text-xs text-[#D64545]">{fieldErrors.otpCode}</p>
                    )}
                  </div>

                  <Button type="submit" variant="green" className="w-full" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Verifying OTP...</span>
                      </>
                    ) : (
                      <>
                        <span>Verify OTP &amp; Sign In</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </Button>
                </div>
              )}
            </form>
          </TabsContent>
        </Tabs>

        <div className="pt-4 border-t border-border text-center text-xs text-muted-foreground">
          New to NyayaSetu?{' '}
          <Link href="/register" className="font-bold text-navy-900 dark:text-saffron-400 hover:underline">
            {t('nav.register')}
          </Link>
        </div>
      </div>
    </div>
  );
}
