'use client';

import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck, User } from 'lucide-react';
import { ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/toast';
import type { AuthUser } from '@/types';

function ProfileForm({
  user,
  updateProfile,
}: {
  user: AuthUser | null;
  updateProfile: (payload: { name?: string; mobile?: string; address?: string }) => Promise<AuthUser>;
}) {
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [address, setAddress] = useState(user?.address || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedMsg(null);
    try {
      await updateProfile({
        name: name.trim() || undefined,
        mobile: mobile.trim() || undefined,
        address: address.trim() || undefined,
      });
      setSavedMsg('Profile saved via PATCH /api/v1/users/me.');
      toast({ title: 'Profile Updated', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {savedMsg && (
        <div role="status" className="p-3.5 rounded-xl bg-[#168653]/10 border border-[#168653]/30 text-[#168653] dark:text-indiaGreen-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleSave} className="surface-card p-6 rounded-2xl space-y-4">
          <h2 className="text-h3 text-foreground flex items-center gap-2">
            <User className="w-4 h-4 text-saffron-500" />
            <span>Edit Contact Information</span>
          </h2>

          <div className="space-y-1.5">
            <Label htmlFor="prof-name">Full Name</Label>
            <Input id="prof-name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-mobile">Mobile Number</Label>
            <Input id="prof-mobile" value={mobile} onChange={(e) => setMobile(e.target.value)} required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="prof-address">Address</Label>
            <Input id="prof-address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="City, State" />
          </div>

          <Button type="submit" variant="default" className="w-full" disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <span>Save Profile</span>
            )}
          </Button>
        </form>

        <div className="surface-card p-6 rounded-2xl space-y-4 text-xs">
          <h2 className="text-h3 text-foreground flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#138A52]" />
            <span>Account Attributes</span>
          </h2>

          <div className="space-y-3">
            <div>
              <span className="text-muted-foreground block">User ID</span>
              <span className="font-mono font-bold text-foreground break-all">{user?.id}</span>
            </div>
            <div>
              <span className="text-muted-foreground block">Email</span>
              <span className="font-bold text-foreground">{user?.email}</span>
            </div>
            {user?.aadhaar_masked && (
              <div>
                <span className="text-muted-foreground block">Aadhaar Identifier (Masked)</span>
                <span className="font-mono font-bold text-foreground">{user.aadhaar_masked}</span>
              </div>
            )}
            {user?.court && (
              <div>
                <span className="text-muted-foreground block">Court / Bench</span>
                <span className="font-bold text-foreground">{user.court}</span>
              </div>
            )}
            {user?.official_id && (
              <div>
                <span className="text-muted-foreground block">Official ID</span>
                <span className="font-mono font-bold text-foreground">{user.official_id}</span>
              </div>
            )}
            {user?.practice_area && (
              <div>
                <span className="text-muted-foreground block">Practice Area</span>
                <span className="font-bold text-foreground">
                  {user.practice_area} ({user.experience_years ?? 0} yrs)
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProfileWorkspace() {
  const { user, updateProfile, refreshProfile } = useAuthStore();

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="surface-card p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-center gap-5">
        <div className="h-20 w-20 rounded-2xl bg-navy-900 text-saffron-500 flex items-center justify-center text-2xl font-extrabold shrink-0">
          {user?.name?.charAt(0).toUpperCase() || 'U'}
        </div>
        <div className="text-center sm:text-left space-y-1 min-w-0">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-h2 text-foreground">{user?.name}</h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#168653]/10 text-[#168653] dark:text-indiaGreen-300 border border-[#168653]/25 capitalize">
              {user?.role}
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
        </div>
      </div>

      <ProfileForm
        key={`${user?.id || 'none'}_${user?.name || ''}_${user?.mobile || ''}_${user?.address || ''}`}
        user={user}
        updateProfile={updateProfile}
      />
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard title="User Profile">
      <ProfileWorkspace />
    </AuthGuard>
  );
}
