'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, Info, Loader2, Scale } from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/components/ui/toast';

type RegisterRole = 'client' | 'lawyer' | 'judge';

export default function RegisterPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { toast } = useToast();
  const [role, setRole] = useState<RegisterRole>('client');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');

  const [aadhaarIdentifier, setAadhaarIdentifier] = useState('');
  const [address, setAddress] = useState('');

  const [barCouncilId, setBarCouncilId] = useState('');
  const [practiceArea, setPracticeArea] = useState('');
  const [experienceYears, setExperienceYears] = useState('3');
  const [court, setCourt] = useState('');

  const [officialId, setOfficialId] = useState('');

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Full name is required.';
    if (!email.includes('@')) errs.email = 'Enter a valid email address.';
    if (mobile.trim().length < 7) errs.mobile = 'Enter a valid mobile number.';
    if (password.length < 8) errs.password = 'Password must be at least 8 characters.';

    if (role === 'client') {
      if (aadhaarIdentifier.trim().length < 4) errs.aadhaarIdentifier = 'Enter at least 4 characters.';
      if (!address.trim()) errs.address = 'Address is required.';
    } else if (role === 'lawyer') {
      if (!barCouncilId.trim()) errs.barCouncilId = 'Bar Council ID is required.';
      if (!practiceArea.trim()) errs.practiceArea = 'Practice area is required.';
      if (!court.trim()) errs.court = 'Primary court is required.';
    } else {
      if (!officialId.trim()) errs.officialId = 'Official ID is required.';
      if (!court.trim()) errs.court = 'Assigned court is required.';
    }

    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (role === 'client') {
        await apiClient.auth.registerClient({
          name: name.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          aadhaar_identifier: aadhaarIdentifier.trim(),
          address: address.trim(),
          password,
        });
      } else if (role === 'lawyer') {
        await apiClient.auth.registerLawyer({
          name: name.trim(),
          bar_council_id: barCouncilId.trim(),
          practice_area: practiceArea.trim(),
          experience_years: Number(experienceYears) || 0,
          court: court.trim(),
          mobile: mobile.trim(),
          email: email.trim(),
          password,
        });
      } else {
        await apiClient.auth.registerJudge({
          official_id: officialId.trim(),
          court: court.trim(),
          email: email.trim(),
          mobile: mobile.trim(),
          name: name.trim(),
          password,
        });
      }

      const msg = `Account created for ${role.toUpperCase()}. Redirecting to sign in...`;
      setSuccessMsg(msg);
      toast({ title: 'Registration Complete', description: msg, variant: 'success' });
      setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Registration failed. Check inputs and server status.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[84vh] flex items-center justify-center px-4 py-10 sm:py-14">
      <div className="w-full max-w-xl surface-card p-6 sm:p-8 rounded-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy-900 text-saffron-500">
            <Scale className="w-6 h-6" />
          </div>
          <h1 className="text-h2 text-foreground">{t('auth.registerTitle')}</h1>
          <p className="text-caption text-muted-foreground">{t('auth.registerSubtitle')}</p>
        </div>

        <Tabs
          value={role}
          onValueChange={(val) => {
            setRole(val as RegisterRole);
            setError(null);
            setFieldErrors({});
          }}
        >
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="client">Citizen</TabsTrigger>
            <TabsTrigger value="lawyer">Advocate</TabsTrigger>
            <TabsTrigger value="judge">Judicial</TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="p-3 rounded-xl bg-muted/60 border border-border text-xs text-muted-foreground flex items-start gap-2">
          <Info className="w-4 h-4 text-saffron-600 dark:text-saffron-400 shrink-0 mt-0.5" />
          <span>
            Administrator accounts are provisioned separately and are not available through public self-registration.
          </span>
        </div>

        {error && (
          <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div role="status" className="p-3.5 rounded-xl bg-[#168653]/10 border border-[#168653]/30 text-[#168653] dark:text-indiaGreen-300 text-xs flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-name">Full Name</Label>
              <Input
                id="reg-name"
                required
                aria-invalid={Boolean(fieldErrors.name)}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ananya Sharma"
              />
              {fieldErrors.name && <p className="text-xs text-[#D64545]">{fieldErrors.name}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-mobile">Mobile Number</Label>
              <Input
                id="reg-mobile"
                type="tel"
                required
                aria-invalid={Boolean(fieldErrors.mobile)}
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="+91 9876543210"
              />
              {fieldErrors.mobile && <p className="text-xs text-[#D64545]">{fieldErrors.mobile}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-email">Email Address</Label>
              <Input
                id="reg-email"
                type="email"
                required
                aria-invalid={Boolean(fieldErrors.email)}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
              />
              {fieldErrors.email && <p className="text-xs text-[#D64545]">{fieldErrors.email}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Password (min 8 chars)</Label>
              <div className="relative">
                <Input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  minLength={8}
                  required
                  aria-invalid={Boolean(fieldErrors.password)}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="pr-12"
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
              {fieldErrors.password && <p className="text-xs text-[#D64545]">{fieldErrors.password}</p>}
            </div>
          </div>

          {role === 'client' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-aadhaar">Aadhaar Identifier (4+ digits)</Label>
                <Input
                  id="reg-aadhaar"
                  minLength={4}
                  maxLength={32}
                  required
                  aria-invalid={Boolean(fieldErrors.aadhaarIdentifier)}
                  value={aadhaarIdentifier}
                  onChange={(e) => setAadhaarIdentifier(e.target.value)}
                  placeholder="Last 4 or 12 digits"
                />
                {fieldErrors.aadhaarIdentifier && (
                  <p className="text-xs text-[#D64545]">{fieldErrors.aadhaarIdentifier}</p>
                )}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-address">Residential Address</Label>
                <Input
                  id="reg-address"
                  required
                  aria-invalid={Boolean(fieldErrors.address)}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="City, State"
                />
                {fieldErrors.address && <p className="text-xs text-[#D64545]">{fieldErrors.address}</p>}
              </div>
            </div>
          )}

          {role === 'lawyer' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-bar">Bar Council ID</Label>
                <Input
                  id="reg-bar"
                  required
                  aria-invalid={Boolean(fieldErrors.barCouncilId)}
                  value={barCouncilId}
                  onChange={(e) => setBarCouncilId(e.target.value)}
                  placeholder="e.g. TN/2018/4412"
                />
                {fieldErrors.barCouncilId && <p className="text-xs text-[#D64545]">{fieldErrors.barCouncilId}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-practice">Primary Practice Area</Label>
                <Input
                  id="reg-practice"
                  required
                  aria-invalid={Boolean(fieldErrors.practiceArea)}
                  value={practiceArea}
                  onChange={(e) => setPracticeArea(e.target.value)}
                  placeholder="e.g. Constitutional & Criminal"
                />
                {fieldErrors.practiceArea && <p className="text-xs text-[#D64545]">{fieldErrors.practiceArea}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-exp">Experience (Years)</Label>
                <Input
                  id="reg-exp"
                  type="number"
                  min={0}
                  required
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-lawyer-court">Primary Court</Label>
                <Input
                  id="reg-lawyer-court"
                  required
                  aria-invalid={Boolean(fieldErrors.court)}
                  value={court}
                  onChange={(e) => setCourt(e.target.value)}
                  placeholder="e.g. Madras High Court"
                />
                {fieldErrors.court && <p className="text-xs text-[#D64545]">{fieldErrors.court}</p>}
              </div>
            </div>
          )}

          {role === 'judge' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="reg-official-id">Judicial Official ID</Label>
                <Input
                  id="reg-official-id"
                  required
                  aria-invalid={Boolean(fieldErrors.officialId)}
                  value={officialId}
                  onChange={(e) => setOfficialId(e.target.value)}
                  placeholder="e.g. IND-HC-BENCH-04"
                />
                {fieldErrors.officialId && <p className="text-xs text-[#D64545]">{fieldErrors.officialId}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="reg-judge-court">Assigned Court / Bench</Label>
                <Input
                  id="reg-judge-court"
                  required
                  aria-invalid={Boolean(fieldErrors.court)}
                  value={court}
                  onChange={(e) => setCourt(e.target.value)}
                  placeholder="e.g. High Court Bench 4"
                />
                {fieldErrors.court && <p className="text-xs text-[#D64545]">{fieldErrors.court}</p>}
              </div>
            </div>
          )}

          <Button type="submit" variant="default" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Registering...</span>
              </>
            ) : (
              <>
                <span>Create {role.charAt(0).toUpperCase() + role.slice(1)} Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </Button>
        </form>

        <div className="pt-4 border-t border-border text-center text-xs text-muted-foreground">
          Already registered?{' '}
          <Link href="/login" className="font-bold text-navy-900 dark:text-saffron-400 hover:underline">
            {t('nav.login')}
          </Link>
        </div>
      </div>
    </div>
  );
}
