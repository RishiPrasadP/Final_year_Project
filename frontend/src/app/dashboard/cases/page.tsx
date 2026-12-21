'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  FilePlus,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Send,
} from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { BackendCaseStatus, CaseRecord, ComplaintRecord } from '@/types';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { CaseTimeline } from '@/features/cases/CaseTimeline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';

const CASE_STATUSES: BackendCaseStatus[] = [
  'FILED',
  'UNDER_REVIEW',
  'INVESTIGATION',
  'COURT_ASSIGNED',
  'HEARING_SCHEDULED',
  'JUDGMENT_PENDING',
  'CLOSED',
];

function CasesWorkspace() {
  const { user } = useAuthStore();
  const { toast } = useToast();
  const [cases, setCases] = useState<CaseRecord[]>([]);
  const [selectedCase, setSelectedCase] = useState<CaseRecord | null>(null);
  const [complaints, setComplaints] = useState<ComplaintRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [updateStatus, setUpdateStatus] = useState<BackendCaseStatus>('FILED');
  const [updateHearing, setUpdateHearing] = useState('');
  const [updatingCase, setUpdatingCase] = useState(false);

  const [createCaseOpen, setCreateCaseOpen] = useState(false);
  const [newCase, setNewCase] = useState({
    title: '',
    category: 'Criminal',
    description: '',
    client_id: '',
    court: '',
    state: '',
    district: '',
  });

  const [wizardStep, setWizardStep] = useState(1);
  const [submittingComplaint, setSubmittingComplaint] = useState(false);
  const [complaintForm, setComplaintForm] = useState({
    title: '',
    category: 'Criminal',
    incident_date: '',
    incident_location: '',
    description: '',
    witness_name: '',
    witness_phone: '',
  });
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);

  const selectCase = useCallback((item: CaseRecord) => {
    setSelectedCase(item);
    setUpdateStatus(item.status);
    setUpdateHearing(item.next_hearing ? item.next_hearing.slice(0, 10) : '');
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [caseList, complaintList] = await Promise.all([
        apiClient.cases.list({
          search: searchQuery || undefined,
          category: categoryFilter === 'All' ? undefined : categoryFilter,
          status: statusFilter === 'All' ? undefined : statusFilter,
        }),
        apiClient.complaints.listMine(),
      ]);
      setCases(caseList);
      setComplaints(complaintList);
      if (caseList.length > 0) {
        setSelectedCase((prev) => {
          const match = prev ? caseList.find((c) => c.id === prev.id) : null;
          const next = match || caseList[0];
          setUpdateStatus(next.status);
          setUpdateHearing(next.next_hearing ? next.next_hearing.slice(0, 10) : '');
          return next;
        });
      } else {
        setSelectedCase(null);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to fetch cases and complaints.');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, categoryFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const handleUpdateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCase) return;
    setUpdatingCase(true);
    setError(null);
    try {
      const updated = await apiClient.cases.update(selectedCase.id, {
        status: updateStatus,
        next_hearing: updateHearing ? new Date(updateHearing).toISOString() : undefined,
      });
      setSelectedCase(updated);
      setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      toast({ title: 'Case Updated', description: `${updated.case_number} updated.`, variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update case.');
    } finally {
      setUpdatingCase(false);
    }
  };

  const handleCreateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const created = await apiClient.cases.create({
        ...newCase,
        lawyer_id: user?.role === 'lawyer' ? user.id : undefined,
      });
      setCases((prev) => [created, ...prev]);
      setSelectedCase(created);
      setCreateCaseOpen(false);
      setNewCase({
        title: '',
        category: 'Criminal',
        description: '',
        client_id: '',
        court: '',
        state: '',
        district: '',
      });
      toast({ title: 'Case Created', description: created.case_number, variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to create case.');
    }
  };

  const handleComplaintSubmit = async (asDraft: boolean) => {
    setSubmittingComplaint(true);
    setError(null);
    try {
      const created = await apiClient.complaints.create({
        title: complaintForm.title,
        category: complaintForm.category,
        description: complaintForm.description,
        incident_date: complaintForm.incident_date
          ? new Date(complaintForm.incident_date).toISOString()
          : undefined,
        incident_location: complaintForm.incident_location || undefined,
        witness_name: complaintForm.witness_name || undefined,
        witness_phone: complaintForm.witness_phone || undefined,
      });

      const finalComplaint = asDraft ? created : await apiClient.complaints.submit(created.id);
      if (evidenceFile) await apiClient.documents.upload(evidenceFile);

      setComplaints((prev) => [finalComplaint, ...prev]);
      toast({
        title: asDraft ? 'Draft Saved' : 'Complaint Submitted',
        description: finalComplaint.title,
        variant: 'success',
      });
      setWizardStep(1);
      setComplaintForm({
        title: '',
        category: 'Criminal',
        incident_date: '',
        incident_location: '',
        description: '',
        witness_name: '',
        witness_phone: '',
      });
      setEvidenceFile(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to file complaint.');
    } finally {
      setSubmittingComplaint(false);
    }
  };

  const handleSubmitExistingDraft = async (complaintId: string) => {
    setError(null);
    try {
      const submitted = await apiClient.complaints.submit(complaintId);
      setComplaints((prev) => prev.map((c) => (c.id === submitted.id ? submitted : c)));
      toast({ title: 'Complaint Submitted', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to submit draft complaint.');
    }
  };

  const categories = ['All', 'Criminal', 'Civil', 'Constitutional', 'Cyber', 'Property', 'Consumer', 'Family'];
  const canModifyCase = user?.role === 'lawyer' || user?.role === 'judge' || user?.role === 'admin';
  const canCreateCase = user?.role === 'lawyer' || user?.role === 'admin';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Case Management &amp; E-Filing</h1>
          <p className="text-caption text-muted-foreground">
            Track case timelines, hearing schedules, and BNSS Section 173 e-complaints
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => void loadData()} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
          {canCreateCase && (
            <Button type="button" variant="default" size="sm" onClick={() => setCreateCaseOpen(true)}>
              <Plus className="w-4 h-4" />
              <span>Register Case</span>
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Tabs defaultValue="dockets" className="space-y-6">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="dockets">Cases ({cases.length})</TabsTrigger>
          <TabsTrigger value="complaints">Complaints &amp; E-Filing ({complaints.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="dockets" className="space-y-5">
          <div className="surface-card p-4 rounded-2xl space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                <Input
                  aria-label="Search cases"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search docket number or case title..."
                  className="pl-10"
                />
              </div>
              <select
                aria-label="Filter cases by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="min-h-[44px] px-3.5 rounded-xl border border-input bg-background text-xs font-semibold"
              >
                <option value="All">All Statuses</option>
                {CASE_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    categoryFilter === cat
                      ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-24 rounded-2xl" />
              <Skeleton className="h-48 rounded-2xl" />
            </div>
          ) : cases.length === 0 ? (
            <div className="surface-card p-10 rounded-2xl text-center space-y-2">
              <Scale className="w-8 h-8 text-muted-foreground mx-auto" />
              <h2 className="text-h3 text-foreground">No Cases Found</h2>
              <p className="text-caption text-muted-foreground max-w-md mx-auto">
                There are no cases matching your filter in the database.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Responsive Card List */}
              <div className="space-y-3">
                {cases.map((item) => {
                  const isSelected = selectedCase?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectCase(item)}
                      className={`w-full text-left surface-card p-4 rounded-2xl transition-all ${
                        isSelected
                          ? 'border-saffron-500 ring-2 ring-saffron-500/20'
                          : 'hover:border-navy-700/40'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2 mb-2">
                        <span className="text-xs font-mono font-bold text-saffron-600 dark:text-saffron-400">
                          {item.case_number}
                        </span>
                        <StatusBadge status={item.status} />
                      </div>
                      <h3 className="font-bold text-sm text-foreground line-clamp-2">{item.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{item.court}</p>
                      <div className="mt-3 pt-2.5 border-t border-border flex justify-between items-center text-xs text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {item.next_hearing
                            ? `Hearing: ${new Date(item.next_hearing).toLocaleDateString('en-IN')}`
                            : `Filed: ${new Date(item.filing_date).toLocaleDateString('en-IN')}`}
                        </span>
                        <span className="font-semibold text-foreground">{item.category}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Detail Panel */}
              {selectedCase && (
                <div className="lg:col-span-2 surface-card p-5 sm:p-6 rounded-2xl space-y-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-3 border-b border-border pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono font-bold text-saffron-600 dark:text-saffron-400">
                          {selectedCase.case_number}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded bg-muted font-bold uppercase">
                          {selectedCase.category}
                        </span>
                      </div>
                      <h2 className="text-h2 text-foreground mt-1">{selectedCase.title}</h2>
                      <p className="text-xs text-muted-foreground">
                        {selectedCase.court} · {selectedCase.district}, {selectedCase.state}
                      </p>
                    </div>
                    <StatusBadge status={selectedCase.status} />
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                      Case Summary
                    </h4>
                    <p className="text-sm text-foreground leading-relaxed bg-muted/50 p-3.5 rounded-xl border border-border">
                      {selectedCase.description}
                    </p>
                  </div>

                  {canModifyCase && (
                    <form
                      onSubmit={handleUpdateCase}
                      className="p-4 rounded-xl bg-muted/50 border border-border grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
                    >
                      <div className="space-y-1">
                        <Label htmlFor="case-status-select">Status</Label>
                        <select
                          id="case-status-select"
                          value={updateStatus}
                          onChange={(e) => setUpdateStatus(e.target.value as BackendCaseStatus)}
                          className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-xs font-semibold"
                        >
                          {CASE_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s.replace(/_/g, ' ')}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="case-hearing-date">Next Hearing</Label>
                        <Input
                          id="case-hearing-date"
                          type="date"
                          value={updateHearing}
                          onChange={(e) => setUpdateHearing(e.target.value)}
                        />
                      </div>
                      <Button type="submit" variant="green" disabled={updatingCase}>
                        {updatingCase ? 'Saving...' : 'Update Docket'}
                      </Button>
                    </form>
                  )}

                  <CaseTimeline timeline={selectedCase.timeline || []} caseNumber={selectedCase.case_number} />
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="complaints" className="space-y-6">
          {user?.role === 'client' ? (
            <div className="surface-card p-6 sm:p-8 rounded-2xl space-y-6">
              <div>
                <h2 className="text-h3 text-foreground flex items-center gap-2">
                  <FilePlus className="w-5 h-5 text-saffron-500" />
                  <span>5-Step E-Complaint Wizard</span>
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Step {wizardStep} of 5 · Saves to <code className="font-mono">/api/v1/complaints</code>
                </p>
              </div>

              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {['Info', 'Incident', 'Evidence', 'Witness', 'Review'].map((label, idx) => {
                  const num = idx + 1;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setWizardStep(num)}
                      className={`min-h-[44px] px-1 sm:px-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-colors ${
                        wizardStep === num
                          ? 'bg-navy-900 text-white border-navy-900 dark:bg-saffron-500 dark:text-navy-950 dark:border-saffron-500'
                          : wizardStep > num
                          ? 'bg-[#168653]/10 text-[#168653] dark:text-indiaGreen-300 border-[#168653]/30'
                          : 'bg-muted text-muted-foreground border-border'
                      }`}
                    >
                      {num}. <span className="hidden sm:inline">{label}</span>
                    </button>
                  );
                })}
              </div>

              {wizardStep === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="cmp-title">Complaint Title</Label>
                    <Input
                      id="cmp-title"
                      value={complaintForm.title}
                      onChange={(e) => setComplaintForm({ ...complaintForm, title: e.target.value })}
                      placeholder="Concise summary of grievance"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cmp-cat">Category</Label>
                    <select
                      id="cmp-cat"
                      value={complaintForm.category}
                      onChange={(e) => setComplaintForm({ ...complaintForm, category: e.target.value })}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                    >
                      <option value="Criminal">Criminal (BNS 2023)</option>
                      <option value="Cyber">Cyber Crime</option>
                      <option value="Civil">Civil / Property</option>
                      <option value="Consumer">Consumer Dispute</option>
                      <option value="Family">Family</option>
                    </select>
                  </div>
                </div>
              )}

              {wizardStep === 2 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="cmp-date">Incident Date</Label>
                      <Input
                        id="cmp-date"
                        type="date"
                        value={complaintForm.incident_date}
                        onChange={(e) => setComplaintForm({ ...complaintForm, incident_date: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cmp-loc">Location / Jurisdiction</Label>
                      <Input
                        id="cmp-loc"
                        value={complaintForm.incident_location}
                        onChange={(e) => setComplaintForm({ ...complaintForm, incident_location: e.target.value })}
                        placeholder="City, District, State"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cmp-desc">Detailed Statement of Facts</Label>
                    <Textarea
                      id="cmp-desc"
                      rows={4}
                      value={complaintForm.description}
                      onChange={(e) => setComplaintForm({ ...complaintForm, description: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {wizardStep === 3 && (
                <div className="space-y-2">
                  <Label htmlFor="cmp-evidence">Optional Supporting Evidence (PDF, DOCX, PNG, JPG)</Label>
                  <Input
                    id="cmp-evidence"
                    type="file"
                    accept=".pdf,.docx,.png,.jpg,.jpeg"
                    onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
                  />
                </div>
              )}

              {wizardStep === 4 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="cmp-wname">Witness Name</Label>
                    <Input
                      id="cmp-wname"
                      value={complaintForm.witness_name}
                      onChange={(e) => setComplaintForm({ ...complaintForm, witness_name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cmp-wphone">Witness Phone</Label>
                    <Input
                      id="cmp-wphone"
                      value={complaintForm.witness_phone}
                      onChange={(e) => setComplaintForm({ ...complaintForm, witness_phone: e.target.value })}
                    />
                  </div>
                </div>
              )}

              {wizardStep === 5 && (
                <div className="p-4 rounded-xl bg-muted/60 border border-border text-xs space-y-1.5">
                  <p><strong>Title:</strong> {complaintForm.title || 'Not specified'}</p>
                  <p><strong>Category:</strong> {complaintForm.category}</p>
                  <p><strong>Incident Date:</strong> {complaintForm.incident_date || 'Not specified'}</p>
                  <p><strong>Location:</strong> {complaintForm.incident_location || 'Not specified'}</p>
                  <p><strong>Description:</strong> {complaintForm.description || 'Not specified'}</p>
                  <p><strong>Attachment:</strong> {evidenceFile ? evidenceFile.name : 'None'}</p>
                </div>
              )}

              <div className="flex flex-wrap justify-between items-center gap-3 pt-3 border-t border-border">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setWizardStep((s) => Math.max(1, s - 1))}
                  disabled={wizardStep === 1 || submittingComplaint}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous</span>
                </Button>

                <div className="flex flex-wrap gap-2">
                  {wizardStep < 5 ? (
                    <Button type="button" variant="default" onClick={() => setWizardStep((s) => s + 1)}>
                      <span>Next</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  ) : (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        disabled={submittingComplaint || !complaintForm.title || !complaintForm.description}
                        onClick={() => void handleComplaintSubmit(true)}
                      >
                        Save Draft
                      </Button>
                      <Button
                        type="button"
                        variant="green"
                        disabled={submittingComplaint || !complaintForm.title || !complaintForm.description}
                        onClick={() => void handleComplaintSubmit(false)}
                      >
                        <Send className="w-4 h-4" />
                        <span>{submittingComplaint ? 'Submitting...' : 'Submit Complaint'}</span>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-muted/60 border border-border text-xs text-muted-foreground">
              Submitting complaints via <code className="font-mono">POST /api/v1/complaints</code> is restricted to client accounts on the backend.
            </div>
          )}

          <div className="surface-card p-6 rounded-2xl space-y-4">
            <h3 className="text-h3 text-foreground">Submitted &amp; Draft Complaints</h3>
            {complaints.length === 0 ? (
              <p className="text-xs text-muted-foreground">No complaints recorded for your account yet.</p>
            ) : (
              <div className="space-y-3">
                {complaints.map((cmp) => (
                  <div
                    key={cmp.id}
                    className="p-4 rounded-xl bg-muted/40 border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-foreground">{cmp.title}</span>
                        <span className="px-2 py-0.5 rounded bg-muted font-bold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-[#168653]" />
                          {cmp.status}
                        </span>
                      </div>
                      <p className="text-muted-foreground line-clamp-2">{cmp.description}</p>
                    </div>
                    {cmp.status === 'DRAFT' && user?.role === 'client' && (
                      <Button type="button" size="sm" variant="green" onClick={() => void handleSubmitExistingDraft(cmp.id)}>
                        Submit Draft
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={createCaseOpen} onOpenChange={setCreateCaseOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Register New Court Case</DialogTitle>
            <DialogDescription>Submits to POST /api/v1/cases</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCase} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="nc-title">Case Title</Label>
              <Input id="nc-title" required value={newCase.title} onChange={(e) => setNewCase({ ...newCase, title: e.target.value })} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="nc-cat">Category</Label>
                <Input id="nc-cat" required value={newCase.category} onChange={(e) => setNewCase({ ...newCase, category: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nc-client">Client User ID</Label>
                <Input id="nc-client" required value={newCase.client_id} onChange={(e) => setNewCase({ ...newCase, client_id: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="space-y-1">
                <Label htmlFor="nc-court">Court</Label>
                <Input id="nc-court" required value={newCase.court} onChange={(e) => setNewCase({ ...newCase, court: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nc-state">State</Label>
                <Input id="nc-state" required value={newCase.state} onChange={(e) => setNewCase({ ...newCase, state: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="nc-dist">District</Label>
                <Input id="nc-dist" required value={newCase.district} onChange={(e) => setNewCase({ ...newCase, district: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="nc-desc">Description</Label>
              <Textarea id="nc-desc" required value={newCase.description} onChange={(e) => setNewCase({ ...newCase, description: e.target.value })} />
            </div>
            <Button type="submit" variant="default" className="w-full">
              Create Case
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function CasesPage() {
  return (
    <AuthGuard title="Case Management & E-Filing">
      <CasesWorkspace />
    </AuthGuard>
  );
}
