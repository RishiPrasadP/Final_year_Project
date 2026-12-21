'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Search,
  Star,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { ConsultationRecord, LawyerRecord } from '@/types';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';

function ConsultationsWorkspace() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [lawyers, setLawyers] = useState<LawyerRecord[]>([]);
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [specialization, setSpecialization] = useState('');
  const [location, setLocation] = useState('');
  const [court, setCourt] = useState('');

  const [selectedLawyer, setSelectedLawyer] = useState<LawyerRecord | null>(null);
  const [requestedSlot, setRequestedSlot] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');
  const [bookingCaseId, setBookingCaseId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [lawyerList, consultationList] = await Promise.all([
        apiClient.lawyers.list({
          specialization: specialization.trim() || undefined,
          location: location.trim() || undefined,
          court: court.trim() || undefined,
        }),
        apiClient.consultations.list(),
      ]);
      setLawyers(lawyerList);
      setConsultations(consultationList);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to fetch advocates and consultations.');
    } finally {
      setLoading(false);
    }
  }, [specialization, location, court]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleBookConsultation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLawyer) return;
    setSubmitting(true);
    setError(null);
    try {
      const created = await apiClient.consultations.create({
        lawyer_id: selectedLawyer.user_id || selectedLawyer.id,
        case_id: bookingCaseId.trim() || undefined,
        requested_slot: requestedSlot,
        message: bookingMessage.trim() || undefined,
      });
      setConsultations((prev) => [created, ...prev]);
      toast({
        title: 'Consultation Requested',
        description: `Status: ${created.status} · Slot: ${created.requested_slot}`,
        variant: 'success',
      });
      setSelectedLawyer(null);
      setRequestedSlot('');
      setBookingMessage('');
      setBookingCaseId('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create consultation request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (
    consultationId: string,
    status: 'CONFIRMED' | 'REJECTED' | 'COMPLETED' | 'CANCELLED',
  ) => {
    setError(null);
    try {
      const updated = await apiClient.consultations.update(consultationId, status);
      setConsultations((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      toast({ title: `Consultation ${updated.status}`, variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update consultation status.');
    }
  };

  const handleCancelConsultation = async (consultationId: string) => {
    setError(null);
    try {
      const cancelled = await apiClient.consultations.cancel(consultationId);
      setConsultations((prev) => prev.map((c) => (c.id === cancelled.id ? cancelled : c)));
      toast({ title: 'Consultation Cancelled', variant: 'info' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to cancel consultation.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Advocate Directory &amp; Consultations</h1>
          <p className="text-caption text-muted-foreground">
            Search registered advocates, book conflict-free slots, and manage appointment status
          </p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void loadData()} disabled={loading}>
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </Button>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Search Filters */}
      <div className="surface-card p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
          <Input
            aria-label="Filter by specialization"
            value={specialization}
            onChange={(e) => setSpecialization(e.target.value)}
            placeholder="Specialization..."
            className="pl-10"
          />
        </div>
        <Input
          aria-label="Filter by court"
          value={court}
          onChange={(e) => setCourt(e.target.value)}
          placeholder="Court name..."
        />
        <Input
          aria-label="Filter by city or location"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="City / Location..."
        />
      </div>

      {/* Lawyers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
          <Skeleton className="h-52 rounded-2xl" />
        </div>
      ) : lawyers.length === 0 ? (
        <div className="surface-card p-10 rounded-2xl text-center space-y-2">
          <UserCheck className="w-8 h-8 text-muted-foreground mx-auto" />
          <h2 className="text-h3 text-foreground">No Advocates Found</h2>
          <p className="text-caption text-muted-foreground max-w-md mx-auto">
            No registered advocate profiles matched your current filters.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {lawyers.map((lawyer) => (
            <div key={lawyer.id} className="surface-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-h3 text-foreground truncate">
                      {lawyer.name || `Advocate (${lawyer.bar_council_id || lawyer.user_id.slice(-6)})`}
                    </h3>
                    <p className="text-xs text-muted-foreground truncate">{lawyer.court}</p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-bold border shrink-0 ${
                      lawyer.verified
                        ? 'bg-[#168653]/10 text-[#168653] dark:text-indiaGreen-300 border-[#168653]/25'
                        : 'bg-[#D99022]/10 text-[#9a630c] dark:text-saffron-300 border-[#D99022]/25'
                    }`}
                  >
                    {lawyer.verified ? 'Verified' : 'Unverified'}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center font-semibold text-foreground">
                    <Star className="w-3.5 h-3.5 text-saffron-500 mr-1" />
                    {lawyer.rating > 0 ? lawyer.rating.toFixed(1) : 'No ratings yet'}
                  </span>
                  <span>{lawyer.experience_years} yrs exp</span>
                  {lawyer.location && (
                    <span className="flex items-center">
                      <MapPin className="w-3.5 h-3.5 mr-0.5" />
                      {lawyer.location}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {lawyer.specialization.map((spec, i) => (
                    <span key={i} className="px-2 py-0.5 rounded-md bg-muted text-foreground text-xs font-medium">
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] uppercase font-bold text-muted-foreground block">Fee</span>
                  <span className="text-base font-extrabold text-[#138A52] dark:text-indiaGreen-400">
                    {lawyer.consultation_fee > 0 ? `₹${lawyer.consultation_fee}` : 'Not specified'}
                  </span>
                </div>

                {(user?.role === 'client' || user?.role === 'admin') && (
                  <Button type="button" variant="default" size="sm" onClick={() => setSelectedLawyer(lawyer)}>
                    Book Slot
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Real Consultation History */}
      <div className="surface-card p-6 rounded-2xl space-y-4">
        <h2 className="text-h3 text-foreground">Consultation History ({consultations.length})</h2>
        {consultations.length === 0 ? (
          <p className="text-xs text-muted-foreground">No consultations booked yet.</p>
        ) : (
          <div className="space-y-3 text-xs">
            {consultations.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-xl bg-muted/40 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="font-bold text-sm text-foreground">Slot: {c.requested_slot}</p>
                  {c.message && <p className="text-muted-foreground">{c.message}</p>}
                  <p className="font-mono text-[11px] text-muted-foreground">ID: {c.id}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-card border border-border font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#168653]" />
                    {c.status}
                  </span>

                  {user?.role === 'lawyer' && c.status === 'PENDING' && (
                    <>
                      <Button type="button" size="sm" variant="green" onClick={() => void handleUpdateStatus(c.id, 'CONFIRMED')}>
                        Confirm
                      </Button>
                      <Button type="button" size="sm" variant="destructive" onClick={() => void handleUpdateStatus(c.id, 'REJECTED')}>
                        Reject
                      </Button>
                    </>
                  )}

                  {user?.role === 'client' && (c.status === 'PENDING' || c.status === 'CONFIRMED') && (
                    <Button type="button" size="sm" variant="outline" onClick={() => void handleCancelConsultation(c.id)}>
                      <XCircle className="w-3.5 h-3.5 text-[#D64545]" />
                      <span>Cancel</span>
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Dialog open={Boolean(selectedLawyer)} onOpenChange={(open) => !open && setSelectedLawyer(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Consultation</DialogTitle>
            <DialogDescription>Request an appointment slot with this advocate.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleBookConsultation} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cons-slot">Preferred Date &amp; Time Slot</Label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                <Input
                  id="cons-slot"
                  required
                  value={requestedSlot}
                  onChange={(e) => setRequestedSlot(e.target.value)}
                  placeholder="e.g. 2026-12-20 16:00 IST"
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cons-case">Linked Case ID (Optional)</Label>
              <Input id="cons-case" value={bookingCaseId} onChange={(e) => setBookingCaseId(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cons-msg">Summary</Label>
              <Textarea id="cons-msg" rows={3} value={bookingMessage} onChange={(e) => setBookingMessage(e.target.value)} />
            </div>
            <Button type="submit" variant="default" className="w-full" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Consultation Request'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function ConsultationsPage() {
  return (
    <AuthGuard title="Advocate Consultations">
      <ConsultationsWorkspace />
    </AuthGuard>
  );
}
