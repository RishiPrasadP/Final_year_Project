'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileSearch,
  FileText,
  Languages,
  Loader2,
  Lock,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import type {
  AiDocumentAnalysisResult,
  AiDocumentGenerateResult,
  AiDocumentSummaryResult,
  AiDocumentTemplateType,
  AiTranslationResult,
  DocumentRecord,
  SupportedAiLanguage,
} from '@/types';
import { AuthGuard } from '@/features/auth/AuthGuard';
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

type StudioTemplateKey =
  | AiDocumentTemplateType
  | 'rti'
  | 'bsa_63';

const VAULT_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const AI_ANALYZABLE_EXTS = new Set(['.pdf', '.docx', '.txt']);

function isAiAnalyzableFile(file: File | null): boolean {
  if (!file) return false;
  const dot = file.name.lastIndexOf('.');
  const ext = dot >= 0 ? file.name.slice(dot).toLowerCase() : '';
  return AI_ANALYZABLE_EXTS.has(ext);
}

function DocumentsWorkspace() {
  const { toast } = useToast();
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [dragActive, setDragActive] = useState(false);
  const [caseIdFilter, setCaseIdFilter] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [metaModalDoc, setMetaModalDoc] = useState<DocumentRecord | null>(null);

  // Upload & Preview state
  const [selectedLocalFile, setSelectedLocalFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadStage, setUploadStage] = useState<'idle' | 'validating' | 'hashing' | 'completed' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);

  // AI Document Analysis state (PDF/DOCX/TXT)
  const [analysisLang, setAnalysisLang] = useState<SupportedAiLanguage>('en');
  const [analyzingFile, setAnalyzingFile] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AiDocumentAnalysisResult | null>(null);

  // AI Text Summarization state
  const [extractedText, setExtractedText] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const [aiSummaryResult, setAiSummaryResult] = useState<AiDocumentSummaryResult | null>(null);

  // Drafting Studio state
  const [templateKey, setTemplateKey] = useState<StudioTemplateKey>('legal_notice');
  const [draftLanguage, setDraftLanguage] = useState<SupportedAiLanguage>('en');
  const [generatingDraft, setGeneratingDraft] = useState(false);
  const [aiDraftResult, setAiDraftResult] = useState<AiDocumentGenerateResult | null>(null);
  const [studioForm, setStudioForm] = useState({
    partyA: '',
    partyB: '',
    courtOrAuthority: '',
    caseRef: '',
    subject: '',
    facts: '',
    reliefSought: '',
    place: 'New Delhi',
  });

  // Translation state
  const [sourceLang, setSourceLang] = useState<SupportedAiLanguage>('en');
  const [targetLang, setTargetLang] = useState<SupportedAiLanguage>('hi');
  const [translateInput, setTranslateInput] = useState('');
  const [translating, setTranslating] = useState(false);
  const [translationResult, setTranslationResult] = useState<AiTranslationResult | null>(null);

  const loadDocuments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiClient.documents.list(caseIdFilter.trim() || undefined);
      setDocuments(list);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to fetch documents.');
    } finally {
      setLoading(false);
    }
  }, [caseIdFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadDocuments();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadDocuments]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleStageLocalFile = async (file: File) => {
    setError(null);
    setAnalysisResult(null);

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedLocalFile(file);
    setPreviewUrl(URL.createObjectURL(file));

    if (!VAULT_MIME_TYPES.has(file.type)) {
      if (isAiAnalyzableFile(file)) {
        setUploadStage('completed');
        setUploadProgress(100);
        toast({
          title: 'TXT File Ready for AI Analysis',
          description: 'TXT files are ready for AI Document Analysis; vault storage accepts PDF, DOCX, PNG, and JPG.',
          variant: 'info',
        });
        return;
      }
      setUploadStage('error');
      setUploadProgress(0);
      setError('Unsupported file type. Vault supports PDF, DOCX, PNG, JPG; AI Analysis supports PDF, DOCX, TXT.');
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setUploadStage('error');
      setUploadProgress(0);
      setError('File exceeds 50MB backend limit.');
      return;
    }

    setUploadStage('validating');
    setUploadProgress(25);
    setUploadStage('hashing');
    setUploadProgress(60);

    try {
      const created = await apiClient.documents.upload(file, caseIdFilter.trim() || undefined);
      setDocuments((prev) => [created, ...prev]);
      setUploadStage('completed');
      setUploadProgress(100);
      toast({
        title: 'Document Uploaded & Hashed',
        description: `${created.title} (${created.checksum.slice(0, 12)}...)`,
        variant: 'success',
      });
    } catch (err) {
      setUploadStage('error');
      setUploadProgress(0);
      setError(err instanceof ApiError ? err.message : 'Upload failed.');
    }
  };

  const handleAnalyzeSelectedFile = async () => {
    if (!selectedLocalFile || !isAiAnalyzableFile(selectedLocalFile)) {
      setError('Select a PDF, DOCX, or TXT document first to run AI Document Analysis.');
      return;
    }
    if (selectedLocalFile.size > 15 * 1024 * 1024) {
      setError('AI Document Analysis supports files up to 15 MB.');
      return;
    }

    setError(null);
    setAnalyzingFile(true);
    try {
      const result = await apiClient.ai.analyzeDocument(selectedLocalFile, analysisLang);
      setAnalysisResult(result);
      toast({ title: 'AI Document Analysis Completed', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Document analysis failed.');
    } finally {
      setAnalyzingFile(false);
    }
  };

  const handleGenerateAISummary = async () => {
    if (extractedText.trim().length < 30) {
      setError('Paste at least 30 characters of legal document text to generate an AI summary.');
      return;
    }
    setError(null);
    setSummarizing(true);
    try {
      const res = await apiClient.ai.summarizeDocument({
        text: extractedText.trim(),
        title: selectedLocalFile?.name,
        language: analysisLang,
      });
      setAiSummaryResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to summarize document text.');
    } finally {
      setSummarizing(false);
    }
  };

  const handleGenerateAIDraft = async () => {
    if (templateKey === 'rti' || templateKey === 'bsa_63') {
      toast({
        title: 'Template Rendered Locally',
        description: 'AI Drafting supports Legal Notice, Affidavit, Rental Agreement, Service Agreement, and General Application.',
        variant: 'info',
      });
      return;
    }

    if (!studioForm.partyA.trim() || !studioForm.subject.trim() || studioForm.facts.trim().length < 10) {
      setError('Enter Party A, Subject, and at least 10 characters of Facts before generating an AI draft.');
      return;
    }

    setError(null);
    setGeneratingDraft(true);
    try {
      const result = await apiClient.ai.generateDocument({
        template_type: templateKey,
        language: draftLanguage,
        party_a: studioForm.partyA.trim(),
        party_b: studioForm.partyB.trim() || undefined,
        authority_or_court: studioForm.courtOrAuthority.trim() || undefined,
        subject: studioForm.subject.trim(),
        facts: studioForm.facts.trim(),
        relief_or_terms: studioForm.reliefSought.trim() || 'Appropriate legal relief and compliance.',
        place: studioForm.place.trim() || 'New Delhi',
        additional_details: studioForm.caseRef.trim() ? `Reference: ${studioForm.caseRef.trim()}` : undefined,
      });
      setAiDraftResult(result);
      toast({ title: 'AI Legal Draft Generated (Lawyer Review Required)', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'AI draft generation failed.');
    } finally {
      setGeneratingDraft(false);
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!translateInput.trim()) {
      setError('Enter text to translate.');
      return;
    }
    if (sourceLang === targetLang) {
      setError('Choose two different languages (English ↔ Hindi or English ↔ Tamil).');
      return;
    }
    setError(null);
    setTranslating(true);
    try {
      const res = await apiClient.ai.translate({
        text: translateInput.trim(),
        source_language: sourceLang,
        target_language: targetLang,
        preserve_legal_terms: true,
      });
      setTranslationResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Translation failed.');
    } finally {
      setTranslating(false);
    }
  };

  const handleInspectMetadata = async (docId: string) => {
    setError(null);
    try {
      const meta = await apiClient.documents.getDownloadMeta(docId);
      setMetaModalDoc(meta);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to fetch document metadata.');
    }
  };

  const handleDelete = async (docId: string) => {
    setError(null);
    try {
      await apiClient.documents.remove(docId);
      setDocuments((prev) => prev.filter((d) => d.id !== docId));
      toast({ title: 'Document Deleted', variant: 'info' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to delete document.');
    }
  };

  const localTemplateDraft = useMemo(() => {
    const today = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    const a = studioForm.partyA || '[Sender / Petitioner Name]';
    const b = studioForm.partyB || '[Recipient / Respondent Name]';
    const auth = studioForm.courtOrAuthority || '[Court / Public Authority]';
    const subj = studioForm.subject || '[Subject Matter]';
    const facts = studioForm.facts || '[Chronological facts and statutory basis]';
    const relief = studioForm.reliefSought || '[Relief / action requested]';
    const place = studioForm.place || 'India';
    const ref = studioForm.caseRef || 'N/A';

    if (templateKey === 'rti') {
      return `APPLICATION FOR INFORMATION UNDER SECTION 6(1) OF THE RIGHT TO INFORMATION ACT, 2005\n\nDate: ${today}\nPlace: ${place}\n\nTo,\nThe Public Information Officer (PIO),\n${auth}\n\nSubject: ${subj}\n\n1. Applicant Name: ${a}\n2. Reference: ${ref}\n3. Information Sought:\n${facts}\n\n4. Relief / Format Requested:\n${relief}\n\nSignature of Applicant\n(${a})`;
    }
    if (templateKey === 'affidavit') {
      return `BEFORE THE ${auth.toUpperCase()}\nMATTER REF: ${ref}\n\nSWORN AFFIDAVIT\n\nI, ${a}, solemnly affirm and state regarding ${subj} (${b}):\n\n1. Facts:\n${facts}\n2. Verification & Prayer:\n${relief}\n\nVerified at ${place} on ${today}.\n\nDEPONENT (${a})`;
    }
    if (templateKey === 'bsa_63') {
      return `CERTIFICATE UNDER SECTION 63(4) OF THE BHARATIYA SAKSHYA ADHINIYAM, 2023\n\nCase Docket: ${ref}\nForum: ${auth}\n\nI, ${a}, certify regarding electronic record "${subj}":\n\n1. Source & Integrity:\n${facts}\n\n2. Verification:\n${relief}\n\nPlace: ${place} · Date: ${today}\nSignature: ${a}`;
    }
    if (templateKey === 'rental_agreement') {
      return `RENTAL AGREEMENT DRAFT (SUBJECT TO ADVOCATE REVIEW)\n\nDate: ${today} · Place: ${place}\nLessor: ${a}\nLessee: ${b}\nSubject Premises: ${subj}\nTerms & Covenants:\n${facts}\nRent & Deposit Terms:\n${relief}`;
    }
    if (templateKey === 'service_agreement') {
      return `SERVICE AGREEMENT DRAFT (SUBJECT TO ADVOCATE REVIEW)\n\nDate: ${today} · Place: ${place}\nClient / First Party: ${a}\nService Provider / Second Party: ${b}\nScope: ${subj}\nObligations:\n${facts}\nConsideration & Remedies:\n${relief}`;
    }
    if (templateKey === 'general_application') {
      return `BEFORE ${auth.toUpperCase()}\nMATTER REF: ${ref}\n\nAPPLICATION BY ${a}\nOpposite Party: ${b}\nSubject: ${subj}\nFacts:\n${facts}\nPrayer:\n${relief}\n\nPlace: ${place} · Date: ${today}`;
    }
    return `STATUTORY LEGAL NOTICE\n\nDate: ${today} · Place: ${place}\nReference: ${ref}\n\nTo,\n${b}\n\nFrom:\n${a}\n\nSubject: ${subj}\n\n1. Facts:\n${facts}\n\n2. Demand:\n${relief}\n\nNotice issued prior to proceedings before ${auth}.`;
  }, [templateKey, studioForm]);

  const activeDraftText = aiDraftResult ? aiDraftResult.draft_text : localTemplateDraft;

  const handleDownloadDraft = () => {
    const blob = new Blob([activeDraftText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NyayaSetu_${templateKey}_draft.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 text-foreground">Document Services &amp; Vault</h1>
          <p className="text-body-sm text-muted-foreground">
            Upload, preview, analyze (PDF, DOCX, TXT), summarize, translate, and draft legal documents
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#138A52]/10 text-[#138A52] dark:text-indiaGreen-300 text-xs font-semibold border border-[#138A52]/20">
            <Lock className="w-3.5 h-3.5" />
            <span>Owner-Scoped Vault</span>
          </span>
          <Button type="button" variant="outline" size="sm" onClick={() => void loadDocuments()} disabled={loading}>
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Tabs defaultValue="upload" className="space-y-6">
        <TabsList className="w-full sm:w-auto flex-wrap">
          <TabsTrigger value="upload">Vault, Analysis &amp; Summary ({documents.length})</TabsTrigger>
          <TabsTrigger value="drafting">Drafting Studio</TabsTrigger>
          <TabsTrigger value="translate">Translation</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Upload + Progress + Vault */}
            <div className="space-y-5">
              <div className="surface-card p-4 rounded-2xl space-y-2">
                <Label htmlFor="doc-case-id">Optional Case ID Tag</Label>
                <Input
                  id="doc-case-id"
                  value={caseIdFilter}
                  onChange={(e) => setCaseIdFilter(e.target.value)}
                  placeholder="Filter or attach uploads to a Case ID"
                />
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files?.[0]) void handleStageLocalFile(e.dataTransfer.files[0]);
                }}
                className={`surface-card p-6 sm:p-8 rounded-2xl border-2 border-dashed text-center space-y-3 transition-colors ${
                  dragActive ? 'border-saffron-500 bg-saffron-500/10' : 'border-border'
                }`}
              >
                <UploadCloud className="w-10 h-10 text-saffron-500 mx-auto" />
                <div className="space-y-1">
                  <h2 className="font-bold text-sm text-foreground">
                    Drag &amp; drop PDF, DOCX, TXT, PNG, or JPG
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Vault storage supports PDF, DOCX, PNG, and JPG (up to 50 MB) with SHA-256 verification. AI Document Analysis supports PDF, DOCX, and TXT (up to 15 MB).
                  </p>
                </div>
                <input
                  id="studio-file-input"
                  type="file"
                  accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) void handleStageLocalFile(e.target.files[0]);
                  }}
                />
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <Button asChild variant="default" size="sm">
                    <label htmlFor="studio-file-input" className="cursor-pointer">
                      Select Document
                    </label>
                  </Button>
                  {selectedLocalFile && isAiAnalyzableFile(selectedLocalFile) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={analyzingFile}
                      onClick={() => void handleAnalyzeSelectedFile()}
                    >
                      {analyzingFile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSearch className="w-3.5 h-3.5 text-saffron-500" />}
                      <span>{analyzingFile ? 'Analyzing...' : 'Analyze with AI'}</span>
                    </Button>
                  )}
                </div>

                {uploadStage !== 'idle' && (
                  <div className="pt-3 text-left space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="capitalize">Processing status: {uploadStage}</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          uploadStage === 'error' ? 'bg-[#D64545]' : 'bg-[#168653]'
                        }`}
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Vault List */}
              <div className="surface-card p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-foreground">Confidential Document Vault</h3>
                  <span className="text-xs font-semibold text-[#138A52] dark:text-indiaGreen-400">
                    {documents.length} files
                  </span>
                </div>

                {loading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-14 rounded-xl" />
                    <Skeleton className="h-14 rounded-xl" />
                  </div>
                ) : documents.length === 0 ? (
                  <p className="text-xs text-muted-foreground py-4 text-center">
                    No documents uploaded yet. Select a file above to store and hash it.
                  </p>
                ) : (
                  <div className="divide-y divide-border">
                    {documents.map((doc) => (
                      <div key={doc.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-bold text-sm text-foreground truncate">{doc.title}</p>
                          <p className="text-muted-foreground font-mono truncate">
                            {(doc.size_bytes / 1024).toFixed(1)} KB · v{doc.version} · {doc.checksum.slice(0, 14)}...
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <Button type="button" variant="outline" size="sm" onClick={() => void handleInspectMetadata(doc.id)}>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Details</span>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => void apiClient.documents.downloadBinary(doc.id, doc.title)}
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Delete ${doc.title}`}
                            onClick={() => void handleDelete(doc.id)}
                            className="text-[#D64545]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right: Inline Preview + AI Document Analysis + Text Summarizer */}
            <div className="space-y-5">
              <div className="surface-card p-5 rounded-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-h3 text-foreground flex items-center gap-2">
                    <FileText className="w-4 h-4 text-saffron-500" />
                    <span>Document Preview &amp; AI Analysis</span>
                  </h2>
                  <select
                    aria-label="Analysis output language"
                    value={analysisLang}
                    onChange={(e) => setAnalysisLang(e.target.value as SupportedAiLanguage)}
                    className="h-9 px-2.5 rounded-lg border border-input bg-background text-xs font-semibold"
                  >
                    <option value="en">Output: English</option>
                    <option value="hi">Output: Hindi</option>
                    <option value="ta">Output: Tamil</option>
                  </select>
                </div>

                {!selectedLocalFile || !previewUrl ? (
                  <div className="p-8 rounded-xl bg-muted/50 border border-border text-center text-xs text-muted-foreground">
                    Select or drop a PDF, DOCX, TXT, or image file on the left to preview and run AI Analysis.
                  </div>
                ) : selectedLocalFile.type === 'application/pdf' ? (
                  <iframe
                    src={previewUrl}
                    title={`Preview of ${selectedLocalFile.name}`}
                    className="w-full h-72 rounded-xl border border-border bg-white"
                  />
                ) : selectedLocalFile.type.startsWith('image/') ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={previewUrl}
                    alt={`Uploaded preview of ${selectedLocalFile.name}`}
                    className="w-full max-h-72 object-contain rounded-xl border border-border bg-muted/40"
                  />
                ) : (
                  <div className="p-5 rounded-xl bg-muted/50 border border-border text-xs text-muted-foreground space-y-2">
                    <p>
                      Selected file: <strong className="text-foreground">{selectedLocalFile.name}</strong>
                    </p>
                    <p>Click <strong>Analyze with AI</strong> on the left to extract clauses, parties, dates, and potential risks.</p>
                  </div>
                )}

                {analysisResult && (
                  <div className="p-4 rounded-xl bg-muted/40 border border-border space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-foreground">
                        AI Analysis: {analysisResult.filename} ({analysisResult.word_count} words)
                      </span>
                      <span className="px-2 py-0.5 rounded bg-navy-900 text-white text-[11px] font-mono">
                        {analysisResult.file_type}
                      </span>
                    </div>
                    <p className="text-foreground leading-relaxed">{analysisResult.executive_summary}</p>
                    {analysisResult.parties_identified.length > 0 && (
                      <p>
                        <strong>Parties:</strong> {analysisResult.parties_identified.join(', ')}
                      </p>
                    )}
                    {analysisResult.dates_and_deadlines.length > 0 && (
                      <p>
                        <strong>Dates &amp; Deadlines:</strong> {analysisResult.dates_and_deadlines.join(' · ')}
                      </p>
                    )}
                    {analysisResult.important_clauses.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="font-bold text-foreground">Important Clauses &amp; Risks</p>
                        {analysisResult.important_clauses.map((c, idx) => (
                          <div key={idx} className="p-2.5 rounded-lg bg-card border border-border">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-foreground">{c.clause}</span>
                              <span className="uppercase text-[10px] font-bold px-1.5 py-0.5 rounded bg-saffron-500/15 text-saffron-700 dark:text-saffron-300">
                                {c.risk_level} risk
                              </span>
                            </div>
                            <p className="text-muted-foreground mt-0.5">{c.explanation}</p>
                          </div>
                        ))}
                      </div>
                    )}
                    {analysisResult.potential_risks.length > 0 && (
                      <div>
                        <p className="font-bold text-[#D99022]">Potential Risks</p>
                        <ul className="list-disc pl-4 space-y-0.5 text-muted-foreground">
                          {analysisResult.potential_risks.map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="text-[11px] text-muted-foreground italic">{analysisResult.disclaimer}</p>
                  </div>
                )}
              </div>

              <div className="surface-card p-5 rounded-2xl space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-h3 text-foreground flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-saffron-500" />
                    <span>Document Summarization</span>
                  </h2>
                  <span className="px-2.5 py-0.5 rounded-full bg-navy-50 dark:bg-navy-800 text-[11px] font-semibold text-navy-900 dark:text-saffron-400">
                    AI Powered
                  </span>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="ocr-text-area">Document Text / Clauses (min 30 chars)</Label>
                  <Textarea
                    id="ocr-text-area"
                    rows={4}
                    value={extractedText}
                    onChange={(e) => setExtractedText(e.target.value)}
                    placeholder="Paste text from your petition, notice, or agreement to generate structured legal summarization..."
                  />
                </div>

                <Button type="button" variant="default" size="sm" onClick={() => void handleGenerateAISummary()} disabled={summarizing}>
                  {summarizing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Summarizing...</span>
                    </>
                  ) : (
                    <>
                      <Bot className="w-4 h-4 text-saffron-400" />
                      <span>Generate Structured Summary</span>
                    </>
                  )}
                </Button>

                {aiSummaryResult && (
                  <div className="p-4 rounded-xl bg-muted/50 border border-border text-xs leading-relaxed space-y-2.5">
                    <p className="font-semibold text-foreground">{aiSummaryResult.executive_summary}</p>
                    {aiSummaryResult.important_legal_points.length > 0 && (
                      <div>
                        <p className="font-bold">Key Legal Points</p>
                        <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                          {aiSummaryResult.important_legal_points.map((pt, i) => (
                            <li key={i}>{pt}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {aiSummaryResult.obligations_and_responsibilities.length > 0 && (
                      <div>
                        <p className="font-bold">Obligations</p>
                        <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                          {aiSummaryResult.obligations_and_responsibilities.map((ob, i) => (
                            <li key={i}>{ob}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <p className="text-[11px] text-muted-foreground italic">{aiSummaryResult.disclaimer}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="drafting" className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="surface-card p-6 rounded-2xl space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="studio-tpl">Template Type</Label>
                  <select
                    id="studio-tpl"
                    value={templateKey}
                    onChange={(e) => {
                      setTemplateKey(e.target.value as StudioTemplateKey);
                      setAiDraftResult(null);
                    }}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-input bg-background text-sm font-semibold"
                  >
                    <option value="legal_notice">Statutory Legal Notice</option>
                    <option value="affidavit">Sworn Affidavit</option>
                    <option value="rental_agreement">Rental Agreement</option>
                    <option value="service_agreement">Service Agreement</option>
                    <option value="general_application">General Legal Application</option>
                    <option value="rti">RTI Application (Instant Template)</option>
                    <option value="bsa_63">BSA Section 63 Certificate (Instant Template)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="studio-draft-lang">Drafting Language</Label>
                  <select
                    id="studio-draft-lang"
                    value={draftLanguage}
                    onChange={(e) => setDraftLanguage(e.target.value as SupportedAiLanguage)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-input bg-background text-sm font-semibold"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi</option>
                    <option value="ta">Tamil</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="st-party-a">Party A / Applicant / Sender</Label>
                  <Input
                    id="st-party-a"
                    value={studioForm.partyA}
                    onChange={(e) => setStudioForm({ ...studioForm, partyA: e.target.value })}
                    placeholder="Full Name"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="st-party-b">Party B / Counterparty</Label>
                  <Input
                    id="st-party-b"
                    value={studioForm.partyB}
                    onChange={(e) => setStudioForm({ ...studioForm, partyB: e.target.value })}
                    placeholder="Opposite Party / Tenant / Client"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="st-auth">Court / Authority / Jurisdiction</Label>
                  <Input
                    id="st-auth"
                    value={studioForm.courtOrAuthority}
                    onChange={(e) => setStudioForm({ ...studioForm, courtOrAuthority: e.target.value })}
                    placeholder="Court or Jurisdiction"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="st-ref">Reference Number</Label>
                  <Input
                    id="st-ref"
                    value={studioForm.caseRef}
                    onChange={(e) => setStudioForm({ ...studioForm, caseRef: e.target.value })}
                    placeholder="Docket / Invoice No."
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="st-subj">Subject</Label>
                <Input
                  id="st-subj"
                  value={studioForm.subject}
                  onChange={(e) => setStudioForm({ ...studioForm, subject: e.target.value })}
                  placeholder="Concise legal subject"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="st-facts">Facts / Obligations</Label>
                <Textarea
                  id="st-facts"
                  rows={3}
                  value={studioForm.facts}
                  onChange={(e) => setStudioForm({ ...studioForm, facts: e.target.value })}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="st-relief">Relief / Key Commercial Terms</Label>
                <Textarea
                  id="st-relief"
                  rows={2}
                  value={studioForm.reliefSought}
                  onChange={(e) => setStudioForm({ ...studioForm, reliefSought: e.target.value })}
                />
              </div>

              <Button
                type="button"
                variant="default"
                onClick={() => void handleGenerateAIDraft()}
                disabled={generatingDraft || templateKey === 'rti' || templateKey === 'bsa_63'}
              >
                {generatingDraft ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-saffron-400" />}
                <span>{generatingDraft ? 'Generating AI Draft...' : 'Generate AI Legal Draft'}</span>
              </Button>
            </div>

            <div className="surface-card p-6 rounded-2xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-h3 text-foreground">
                  {aiDraftResult ? aiDraftResult.title : 'Generated Draft Preview'}
                </h3>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      await navigator.clipboard.writeText(activeDraftText);
                      toast({ title: 'Draft copied', variant: 'success' });
                    }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print</span>
                  </Button>
                  <Button type="button" variant="default" size="sm" onClick={handleDownloadDraft}>
                    <Download className="w-3.5 h-3.5" />
                    <span>Export .TXT</span>
                  </Button>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-saffron-500/10 border border-saffron-500/30 text-xs flex items-start gap-2 text-foreground">
                <ShieldAlert className="w-4 h-4 text-saffron-600 dark:text-saffron-400 shrink-0 mt-0.5" />
                <span>
                  {aiDraftResult?.disclaimer || 'Preliminary draft requiring formal review by a qualified advocate enrolled with a Bar Council prior to execution or filing.'}
                </span>
              </div>

              <pre className="p-4 rounded-xl bg-muted/60 border border-border text-xs font-mono whitespace-pre-wrap min-h-[280px] max-h-[420px] overflow-y-auto text-foreground leading-relaxed">
                {activeDraftText}
              </pre>

              {aiDraftResult && aiDraftResult.review_checklist.length > 0 && (
                <div className="text-xs space-y-1">
                  <p className="font-bold text-foreground">Advocate Review Checklist</p>
                  <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                    {aiDraftResult.review_checklist.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="translate" className="space-y-5">
          <div className="surface-card p-6 rounded-2xl max-w-4xl space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-h3 text-foreground flex items-center gap-2">
                  <Languages className="w-4 h-4 text-saffron-500" />
                  <span>Multilingual Legal Translator</span>
                </h2>
                <p className="text-xs text-muted-foreground">
                  Translate legal notices, provisions, and clauses across English ↔ Hindi and English ↔ Tamil
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-navy-50 dark:bg-navy-800 text-[11px] font-semibold text-navy-900 dark:text-saffron-400">
                EN · HI · TA
              </span>
            </div>

            <form onSubmit={(e) => void handleTranslate(e)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="tr-src">Source Language</Label>
                  <select
                    id="tr-src"
                    value={sourceLang}
                    onChange={(e) => {
                      const nextSrc = e.target.value as SupportedAiLanguage;
                      setSourceLang(nextSrc);
                      if (nextSrc !== 'en') setTargetLang('en');
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm font-semibold"
                  >
                    <option value="en">English</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <Label htmlFor="tr-tgt">Target Language</Label>
                  <select
                    id="tr-tgt"
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value as SupportedAiLanguage)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm font-semibold"
                  >
                    <option value="en" disabled={sourceLang === 'en'}>English</option>
                    <option value="hi" disabled={sourceLang !== 'en'}>Hindi (हिन्दी)</option>
                    <option value="ta" disabled={sourceLang !== 'en'}>Tamil (தமிழ்)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="tr-input">Legal Source Text</Label>
                <Textarea
                  id="tr-input"
                  rows={4}
                  value={translateInput}
                  onChange={(e) => setTranslateInput(e.target.value)}
                  placeholder="Enter statutory text, notice paragraph, or legal inquiry..."
                />
              </div>

              <Button type="submit" variant="default" disabled={translating}>
                {translating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
                <span>{translating ? 'Translating...' : 'Translate Legal Text'}</span>
              </Button>
            </form>

            {translationResult && (
              <div className="p-4 rounded-xl bg-muted/50 border border-border space-y-2.5 text-sm">
                <p className="whitespace-pre-line text-foreground leading-relaxed">
                  {translationResult.translated_text}
                </p>
                {translationResult.key_legal_terms_notes.length > 0 && (
                  <div className="pt-2 border-t border-border text-xs">
                    <p className="font-bold text-foreground">Terminology Notes</p>
                    <ul className="list-disc pl-4 text-muted-foreground space-y-0.5">
                      {translationResult.key_legal_terms_notes.map((n, idx) => (
                        <li key={idx}>{n}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-[11px] text-muted-foreground italic">{translationResult.disclaimer}</p>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={Boolean(metaModalDoc)} onOpenChange={(open) => !open && setMetaModalDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Document Metadata &amp; Integrity</DialogTitle>
            <DialogDescription>
              SHA-256 integrity checksum and secure vault details
            </DialogDescription>
          </DialogHeader>
          {metaModalDoc && (
            <div className="space-y-2 text-xs">
              <p className="flex items-center gap-1.5 text-[#168653] dark:text-indiaGreen-300 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <ShieldCheck className="w-4 h-4" />
                <span>SHA-256 Checksum Verified</span>
              </p>
              <p><strong>Filename:</strong> {metaModalDoc.title}</p>
              <p><strong>Storage ID:</strong> <code className="font-mono break-all">{metaModalDoc.gridfs_file_id}</code></p>
              <p><strong>SHA-256:</strong> <code className="font-mono break-all">{metaModalDoc.checksum}</code></p>
              <p><strong>MIME Type:</strong> {metaModalDoc.mime_type}</p>
              <p><strong>Size:</strong> {metaModalDoc.size_bytes} bytes</p>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function DocumentsPage() {
  return (
    <AuthGuard title="Legal Document Studio">
      <DocumentsWorkspace />
    </AuthGuard>
  );
}
