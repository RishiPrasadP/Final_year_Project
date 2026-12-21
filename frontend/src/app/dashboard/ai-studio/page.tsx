'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Copy,
  Download,
  FileSearch,
  FileText,
  Languages,
  Loader2,
  Search,
  ShieldAlert,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import type {
  AiDocumentAnalysisResult,
  AiDocumentGenerateResult,
  AiDocumentSummaryResult,
  AiDocumentTemplateType,
  AiLegalSearchResult,
  AiServiceStatus,
  AiTranslationResult,
  SupportedAiLanguage,
} from '@/types';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { ErrorState, PageHeader } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';

type StudioToolId = 'analyze' | 'summarize' | 'generate' | 'translate' | 'research';

interface ToolCardDef {
  id: StudioToolId;
  title: string;
  description: string;
  cta: string;
  icon: React.ReactNode;
  accentBg: string;
}

const TOOL_CARDS: ToolCardDef[] = [
  {
    id: 'analyze',
    title: 'Legal Document Analyzer',
    description: 'Upload PDF, DOCX, or TXT files to extract clauses, parties, key dates, and potential risks.',
    cta: 'Open Analyzer',
    icon: <FileSearch className="w-5 h-5 text-saffron-600 dark:text-saffron-400" />,
    accentBg: 'bg-saffron-500/10',
  },
  {
    id: 'summarize',
    title: 'Document Summarizer',
    description: 'Paste long petitions, agreements, or notices for plain-language summaries and obligations.',
    cta: 'Open Summarizer',
    icon: <FileText className="w-5 h-5 text-navy-900 dark:text-slate-200" />,
    accentBg: 'bg-navy-50 dark:bg-navy-800',
  },
  {
    id: 'generate',
    title: 'Legal Draft Generator',
    description: 'Generate preliminary legal notices, affidavits, and agreements ready for advocate review.',
    cta: 'Open Generator',
    icon: <Sparkles className="w-5 h-5 text-indiaGreen-600 dark:text-indiaGreen-400" />,
    accentBg: 'bg-indiaGreen-600/10',
  },
  {
    id: 'translate',
    title: 'Legal Translation',
    description: 'Translate legal text across English, Tamil (தமிழ்), and Hindi (हिन्दी) while preserving terms.',
    cta: 'Open Translator',
    icon: <Languages className="w-5 h-5 text-saffron-600 dark:text-saffron-400" />,
    accentBg: 'bg-saffron-500/10',
  },
  {
    id: 'research',
    title: 'Legal Research Assistant',
    description: 'Search indexed Indian statutory provisions across BNS, BNSS, BSA 2023, and the Constitution.',
    cta: 'Open Research',
    icon: <BookOpen className="w-5 h-5 text-indiaGreen-600 dark:text-indiaGreen-400" />,
    accentBg: 'bg-indiaGreen-600/10',
  },
];

function LegalAIStudioWorkspace() {
  const { toast } = useToast();
  const [activeTool, setActiveTool] = useState<StudioToolId>('analyze');
  const [aiStatus, setAiStatus] = useState<AiServiceStatus | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 1. Analyzer
  const [analysisFile, setAnalysisFile] = useState<File | null>(null);
  const [analysisLang, setAnalysisLang] = useState<SupportedAiLanguage>('en');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AiDocumentAnalysisResult | null>(null);

  // 2. Summarizer
  const [summaryTitle, setSummaryTitle] = useState('');
  const [summaryText, setSummaryText] = useState('');
  const [summaryLang, setSummaryLang] = useState<SupportedAiLanguage>('en');
  const [summarizing, setSummarizing] = useState(false);
  const [summaryResult, setSummaryResult] = useState<AiDocumentSummaryResult | null>(null);

  // 3. Generator
  const [templateType, setTemplateType] = useState<AiDocumentTemplateType>('legal_notice');
  const [draftLang, setDraftLang] = useState<SupportedAiLanguage>('en');
  const [partyA, setPartyA] = useState('');
  const [partyB, setPartyB] = useState('');
  const [authority, setAuthority] = useState('');
  const [subject, setSubject] = useState('');
  const [facts, setFacts] = useState('');
  const [relief, setRelief] = useState('');
  const [place, setPlace] = useState('New Delhi');
  const [generating, setGenerating] = useState(false);
  const [draftResult, setDraftResult] = useState<AiDocumentGenerateResult | null>(null);

  // 4. Translation
  const [srcLang, setSrcLang] = useState<SupportedAiLanguage>('en');
  const [tgtLang, setTgtLang] = useState<SupportedAiLanguage>('ta');
  const [translateText, setTranslateText] = useState('');
  const [translating, setTranslating] = useState(false);
  const [translationResult, setTranslationResult] = useState<AiTranslationResult | null>(null);

  // 5. Research
  const [researchQuery, setResearchQuery] = useState('');
  const [researchCode, setResearchCode] = useState('ALL');
  const [researchLang, setResearchLang] = useState<SupportedAiLanguage>('en');
  const [researching, setResearching] = useState(false);
  const [researchResult, setResearchResult] = useState<AiLegalSearchResult | null>(null);

  useEffect(() => {
    let active = true;
    apiClient.ai
      .status()
      .then((res) => {
        if (active) setAiStatus(res);
      })
      .catch(() => {
        if (active) setAiStatus(null);
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectTool = (id: StudioToolId) => {
    setActiveTool(id);
    setError(null);
    const panel = document.getElementById('studio-active-panel');
    if (panel) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!analysisFile) {
      setError('Select a PDF, DOCX, or TXT file (up to 15 MB) to analyze.');
      return;
    }
    if (analysisFile.size > 15 * 1024 * 1024) {
      setError('File exceeds the 15 MB limit for AI document analysis.');
      return;
    }
    setError(null);
    setAnalyzing(true);
    try {
      const res = await apiClient.ai.analyzeDocument(analysisFile, analysisLang);
      setAnalysisResult(res);
      toast({ title: 'Analysis complete', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Document analysis could not be completed.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSummarize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (summaryText.trim().length < 30) {
      setError('Enter at least 30 characters of legal text to summarize.');
      return;
    }
    setError(null);
    setSummarizing(true);
    try {
      const res = await apiClient.ai.summarizeDocument({
        title: summaryTitle.trim() || undefined,
        text: summaryText.trim(),
        language: summaryLang,
      });
      setSummaryResult(res);
      toast({ title: 'Summary generated', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Summarization could not be completed.');
    } finally {
      setSummarizing(false);
    }
  };

  const handleGenerateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!partyA.trim() || !subject.trim() || facts.trim().length < 10) {
      setError('Please provide Party A, Subject, and at least 10 characters describing the facts.');
      return;
    }
    setError(null);
    setGenerating(true);
    try {
      const res = await apiClient.ai.generateDocument({
        template_type: templateType,
        language: draftLang,
        party_a: partyA.trim(),
        party_b: partyB.trim() || undefined,
        authority_or_court: authority.trim() || undefined,
        subject: subject.trim(),
        facts: facts.trim(),
        relief_or_terms: relief.trim() || 'Appropriate legal relief and compliance.',
        place: place.trim() || 'New Delhi',
      });
      setDraftResult(res);
      toast({ title: 'Preliminary draft ready', description: 'Review with an enrolled advocate before use.', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Draft generation could not be completed.');
    } finally {
      setGenerating(false);
    }
  };

  const handleTranslate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!translateText.trim()) {
      setError('Enter legal text to translate.');
      return;
    }
    if (srcLang === tgtLang) {
      setError('Choose two different languages (English ↔ Hindi or English ↔ Tamil).');
      return;
    }
    setError(null);
    setTranslating(true);
    try {
      const res = await apiClient.ai.translate({
        text: translateText.trim(),
        source_language: srcLang,
        target_language: tgtLang,
        preserve_legal_terms: true,
      });
      setTranslationResult(res);
      toast({ title: 'Translation complete', variant: 'success' });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Translation could not be completed.');
    } finally {
      setTranslating(false);
    }
  };

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (researchQuery.trim().length < 2) {
      setError('Enter at least 2 characters to search Indian statutory provisions.');
      return;
    }
    setError(null);
    setResearching(true);
    try {
      const res = await apiClient.ai.legalSearch({
        query: researchQuery.trim(),
        code: researchCode === 'ALL' ? undefined : researchCode,
        limit: 8,
        include_ai_overview: true,
        language: researchLang,
      });
      setResearchResult(res);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Statutory research could not be completed.');
    } finally {
      setResearching(false);
    }
  };

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Copied to clipboard', variant: 'success' });
    } catch {
      toast({ title: 'Copy failed', variant: 'error' });
    }
  };

  const downloadText = (filename: string, text: string) => {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const currentCard = TOOL_CARDS.find((c) => c.id === activeTool)!;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="AI Legal Workspace"
        title="Legal AI Studio"
        description="Structured AI-powered tools for document review, summarization, preliminary drafting, translation, and Indian statutory research."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Legal AI Studio' },
        ]}
        actions={
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border bg-card text-xs font-medium">
            {statusLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-muted-foreground" />
                <span className="text-muted-foreground">Checking AI service...</span>
              </>
            ) : aiStatus?.reachable && aiStatus.provider_configured ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-indiaGreen-600 dark:text-indiaGreen-400" />
                <span className="text-foreground">AI Service Connected</span>
              </>
            ) : aiStatus?.reachable ? (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-saffron-600 dark:text-saffron-400" />
                <span className="text-foreground">AI Service Reachable (Setup Pending)</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">AI Service Offline</span>
              </>
            )}
          </div>
        }
      />

      {/* 5 Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {TOOL_CARDS.map((card) => {
          const isSelected = activeTool === card.id;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => handleSelectTool(card.id)}
              className={`text-left rounded-2xl p-6 flex flex-col justify-between space-y-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                isSelected
                  ? 'bg-card border-2 border-navy-900 dark:border-saffron-500 shadow-elevated'
                  : 'surface-card-interactive'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className={`h-11 w-11 rounded-xl ${card.accentBg} flex items-center justify-center`}>
                    {card.icon}
                  </div>
                  {isSelected && (
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950">
                      Active
                    </span>
                  )}
                </div>
                <h2 className="text-h3 text-foreground">{card.title}</h2>
                <p className="text-caption text-muted-foreground">{card.description}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 dark:text-saffron-400">
                <span>{card.cta}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Interactive Tool Panel */}
      <section id="studio-active-panel" className="surface-card rounded-2xl p-6 sm:p-8 space-y-6 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-xl ${currentCard.accentBg} flex items-center justify-center shrink-0`}>
              {currentCard.icon}
            </div>
            <div>
              <h2 className="text-h2 text-foreground">{currentCard.title}</h2>
              <p className="text-caption text-muted-foreground">{currentCard.description}</p>
            </div>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-saffron-500/10 border border-saffron-500/25 flex items-start gap-2.5 text-xs text-foreground">
          <ShieldAlert className="w-4 h-4 text-saffron-700 dark:text-saffron-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            AI outputs in Legal AI Studio are informational and assist with preparation only. Always verify statutory references and drafts with a qualified advocate.
          </p>
        </div>

        {error && <ErrorState message={error} />}

        {/* TOOL 1: Legal Document Analyzer */}
        {activeTool === 'analyze' && (
          <div className="space-y-6">
            <form onSubmit={handleAnalyze} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 rounded-2xl border-2 border-dashed border-border bg-muted/20 p-6 text-center space-y-3">
                  <UploadCloud className="w-8 h-8 text-saffron-600 dark:text-saffron-400 mx-auto" />
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-foreground">
                      {analysisFile ? analysisFile.name : 'Choose a PDF, DOCX, or TXT file'}
                    </p>
                    <p className="text-xs text-muted-foreground">Maximum file size: 15 MB</p>
                  </div>
                  <input
                    id="studio-analyzer-file"
                    type="file"
                    accept=".pdf,.docx,.txt"
                    className="sr-only"
                    onChange={(e) => setAnalysisFile(e.target.files?.[0] || null)}
                  />
                  <Button asChild variant="outline" size="sm">
                    <label htmlFor="studio-analyzer-file" className="cursor-pointer">
                      Select File
                    </label>
                  </Button>
                </div>

                <div className="space-y-3 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <Label htmlFor="analyzer-lang">Output Language</Label>
                    <select
                      id="analyzer-lang"
                      value={analysisLang}
                      onChange={(e) => setAnalysisLang(e.target.value as SupportedAiLanguage)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                    >
                      <option value="en">English</option>
                      <option value="ta">Tamil (தமிழ்)</option>
                      <option value="hi">Hindi (हिन्दी)</option>
                    </select>
                  </div>

                  <Button type="submit" disabled={analyzing || !analysisFile} className="w-full">
                    {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSearch className="w-4 h-4" />}
                    <span>{analyzing ? 'Analyzing Document...' : 'Run Document Analysis'}</span>
                  </Button>
                </div>
              </div>
            </form>

            {analysisResult && (
              <div className="rounded-xl border border-border bg-background p-5 space-y-4 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-foreground">
                    {analysisResult.filename} ({analysisResult.word_count} words)
                  </h3>
                  <Button type="button" variant="outline" size="sm" onClick={() => void copyText(analysisResult.executive_summary)}>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Summary</span>
                  </Button>
                </div>
                <p className="text-body-sm text-foreground leading-relaxed">{analysisResult.executive_summary}</p>
                {analysisResult.parties_identified.length > 0 && (
                  <p className="text-xs"><strong className="text-foreground">Parties Identified:</strong> {analysisResult.parties_identified.join(', ')}</p>
                )}
                {analysisResult.dates_and_deadlines.length > 0 && (
                  <p className="text-xs"><strong className="text-foreground">Dates &amp; Deadlines:</strong> {analysisResult.dates_and_deadlines.join(' · ')}</p>
                )}
                {analysisResult.important_clauses.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-foreground uppercase tracking-wider">Important Clauses</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {analysisResult.important_clauses.map((c, idx) => (
                        <div key={idx} className="p-3.5 rounded-xl bg-card border border-border space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-foreground">{c.clause}</span>
                            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                              c.risk_level === 'high'
                                ? 'bg-destructive/10 text-destructive'
                                : c.risk_level === 'medium'
                                ? 'bg-saffron-500/15 text-saffron-800 dark:text-saffron-300'
                                : 'bg-indiaGreen-600/10 text-indiaGreen-700 dark:text-indiaGreen-300'
                            }`}>
                              {c.risk_level} risk
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">{c.explanation}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {analysisResult.potential_risks.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-saffron-700 dark:text-saffron-400">Potential Risks</p>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
                      {analysisResult.potential_risks.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TOOL 2: Document Summarizer */}
        {activeTool === 'summarize' && (
          <div className="space-y-6">
            <form onSubmit={handleSummarize} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1.5">
                  <Label htmlFor="sum-title">Document Title (optional)</Label>
                  <Input
                    id="sum-title"
                    value={summaryTitle}
                    onChange={(e) => setSummaryTitle(e.target.value)}
                    placeholder="e.g., Lease Agreement or Legal Notice"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="sum-lang">Summary Language</Label>
                  <select
                    id="sum-lang"
                    value={summaryLang}
                    onChange={(e) => setSummaryLang(e.target.value as SupportedAiLanguage)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="en">English</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="sum-text">Legal Text (minimum 30 characters)</Label>
                <Textarea
                  id="sum-text"
                  rows={6}
                  value={summaryText}
                  onChange={(e) => setSummaryText(e.target.value)}
                  placeholder="Paste text from a notice, contract, affidavit, or order to summarize key legal points and obligations..."
                />
              </div>

              <Button type="submit" disabled={summarizing}>
                {summarizing ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                <span>{summarizing ? 'Generating Summary...' : 'Summarize Text'}</span>
              </Button>
            </form>

            {summaryResult && (
              <div className="rounded-xl border border-border bg-background p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">Executive Summary</h3>
                  <Button type="button" variant="outline" size="sm" onClick={() => void copyText(summaryResult.executive_summary)}>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </Button>
                </div>
                <p className="text-body-sm text-foreground">{summaryResult.executive_summary}</p>
                {summaryResult.important_legal_points.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-foreground">Important Legal Points</p>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
                      {summaryResult.important_legal_points.map((pt, i) => <li key={i}>{pt}</li>)}
                    </ul>
                  </div>
                )}
                {summaryResult.obligations_and_responsibilities.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-foreground">Obligations &amp; Responsibilities</p>
                    <ul className="list-disc pl-5 space-y-1 text-xs text-muted-foreground">
                      {summaryResult.obligations_and_responsibilities.map((ob, i) => <li key={i}>{ob}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TOOL 3: Legal Draft Generator */}
        {activeTool === 'generate' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <form onSubmit={handleGenerateDraft} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="gen-type">Document Type</Label>
                  <select
                    id="gen-type"
                    value={templateType}
                    onChange={(e) => setTemplateType(e.target.value as AiDocumentTemplateType)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="legal_notice">Statutory Legal Notice</option>
                    <option value="affidavit">Sworn Affidavit</option>
                    <option value="rental_agreement">Rental Agreement</option>
                    <option value="service_agreement">Service Agreement</option>
                    <option value="general_application">General Legal Application</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gen-lang">Language</Label>
                  <select
                    id="gen-lang"
                    value={draftLang}
                    onChange={(e) => setDraftLang(e.target.value as SupportedAiLanguage)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="en">English</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="gen-pa">Party A / Applicant</Label>
                  <Input id="gen-pa" required value={partyA} onChange={(e) => setPartyA(e.target.value)} placeholder="Full name" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gen-pb">Party B / Counterparty</Label>
                  <Input id="gen-pb" value={partyB} onChange={(e) => setPartyB(e.target.value)} placeholder="Optional" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gen-auth">Court or Authority</Label>
                  <Input id="gen-auth" value={authority} onChange={(e) => setAuthority(e.target.value)} placeholder="Optional" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="gen-place">Place</Label>
                  <Input id="gen-place" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="City" />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="gen-subj">Subject</Label>
                <Input id="gen-subj" required value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Concise legal subject" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="gen-facts">Key Facts &amp; Background</Label>
                <Textarea id="gen-facts" rows={4} required value={facts} onChange={(e) => setFacts(e.target.value)} placeholder="Describe chronological facts clearly..." />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="gen-relief">Relief Sought / Key Terms</Label>
                <Textarea id="gen-relief" rows={2} value={relief} onChange={(e) => setRelief(e.target.value)} placeholder="Action or commercial terms requested" />
              </div>

              <Button type="submit" disabled={generating} className="w-full sm:w-auto">
                {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{generating ? 'Generating Draft...' : 'Generate Preliminary Draft'}</span>
              </Button>
            </form>

            <div className="rounded-xl border border-border bg-background p-5 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {draftResult ? draftResult.title : 'Draft Preview'}
                  </h3>
                  {draftResult && (
                    <div className="flex items-center gap-2">
                      <Button type="button" variant="outline" size="sm" onClick={() => void copyText(draftResult.draft_text)}>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </Button>
                      <Button
                        type="button"
                        variant="default"
                        size="sm"
                        onClick={() => downloadText(`NyayaSetu_${templateType}_draft.txt`, draftResult.draft_text)}
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </Button>
                    </div>
                  )}
                </div>

                {draftResult ? (
                  <>
                    <pre className="p-4 rounded-xl bg-card border border-border text-xs font-mono whitespace-pre-wrap max-h-[380px] overflow-y-auto text-foreground leading-relaxed">
                      {draftResult.draft_text}
                    </pre>
                    {draftResult.review_checklist.length > 0 && (
                      <div className="space-y-1 text-xs">
                        <p className="font-semibold text-foreground">Advocate Review Checklist</p>
                        <ul className="list-disc pl-5 text-muted-foreground space-y-0.5">
                          {draftResult.review_checklist.map((item, i) => <li key={i}>{item}</li>)}
                        </ul>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-16 text-center text-xs text-muted-foreground">
                    Fill in the details on the left and click <strong>Generate Preliminary Draft</strong> to preview your document.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TOOL 4: Legal Translation */}
        {activeTool === 'translate' && (
          <div className="space-y-6 max-w-4xl">
            <form onSubmit={handleTranslate} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="studio-tr-src">Source Language</Label>
                  <select
                    id="studio-tr-src"
                    value={srcLang}
                    onChange={(e) => {
                      const next = e.target.value as SupportedAiLanguage;
                      setSrcLang(next);
                      if (next !== 'en') setTgtLang('en');
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="en">English</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="studio-tr-tgt">Target Language</Label>
                  <select
                    id="studio-tr-tgt"
                    value={tgtLang}
                    onChange={(e) => setTgtLang(e.target.value as SupportedAiLanguage)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="en" disabled={srcLang === 'en'}>English</option>
                    <option value="ta" disabled={srcLang !== 'en'}>Tamil (தமிழ்)</option>
                    <option value="hi" disabled={srcLang !== 'en'}>Hindi (हिन्दी)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="studio-tr-input">Legal Source Text</Label>
                <Textarea
                  id="studio-tr-input"
                  rows={5}
                  value={translateText}
                  onChange={(e) => setTranslateText(e.target.value)}
                  placeholder="Enter statutory text, notice paragraphs, or legal clauses to translate..."
                />
              </div>

              <Button type="submit" disabled={translating}>
                {translating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Languages className="w-4 h-4" />}
                <span>{translating ? 'Translating...' : 'Translate Legal Text'}</span>
              </Button>
            </form>

            {translationResult && (
              <div className="rounded-xl border border-border bg-background p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-foreground">Translated Output</h3>
                  <Button type="button" variant="outline" size="sm" onClick={() => void copyText(translationResult.translated_text)}>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy</span>
                  </Button>
                </div>
                <p className="text-body-sm text-foreground whitespace-pre-line">{translationResult.translated_text}</p>
                {translationResult.key_legal_terms_notes.length > 0 && (
                  <div className="pt-3 border-t border-border text-xs space-y-1">
                    <p className="font-semibold text-foreground">Legal Terminology Notes</p>
                    <ul className="list-disc pl-5 text-muted-foreground space-y-0.5">
                      {translationResult.key_legal_terms_notes.map((n, i) => <li key={i}>{n}</li>)}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TOOL 5: Legal Research Assistant */}
        {activeTool === 'research' && (
          <div className="space-y-6">
            <form onSubmit={handleResearch} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-6 relative">
                  <Label htmlFor="res-query" className="sr-only">Statutory Research Query</Label>
                  <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                  <Input
                    id="res-query"
                    value={researchQuery}
                    onChange={(e) => setResearchQuery(e.target.value)}
                    placeholder="e.g., Zero FIR, electronic evidence, cheating, Article 21..."
                    className="pl-10"
                  />
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="res-code" className="sr-only">Legal Code Filter</Label>
                  <select
                    id="res-code"
                    value={researchCode}
                    onChange={(e) => setResearchCode(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="ALL">All Codes</option>
                    <option value="BNS">BNS 2023</option>
                    <option value="BNSS">BNSS 2023</option>
                    <option value="BSA">BSA 2023</option>
                    <option value="CONSTITUTION">Constitution</option>
                  </select>
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="res-lang" className="sr-only">Language</Label>
                  <select
                    id="res-lang"
                    value={researchLang}
                    onChange={(e) => setResearchLang(e.target.value as SupportedAiLanguage)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-input bg-background text-sm"
                  >
                    <option value="en">English</option>
                    <option value="ta">Tamil (தமிழ்)</option>
                    <option value="hi">Hindi (हिन्दी)</option>
                  </select>
                </div>
              </div>
              <Button type="submit" disabled={researching}>
                {researching ? <Loader2 className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
                <span>{researching ? 'Searching Statutes...' : 'Search Statutory Provisions'}</span>
              </Button>
            </form>

            {researchResult && (
              <div className="space-y-4">
                {researchResult.ai_overview && (
                  <div className="rounded-xl border border-border bg-navy-50/70 dark:bg-navy-800/50 p-5 space-y-1.5">
                    <p className="text-eyebrow text-saffron-700 dark:text-saffron-400">AI Research Overview</p>
                    <p className="text-body-sm text-foreground whitespace-pre-line">{researchResult.ai_overview}</p>
                  </div>
                )}

                {researchResult.results.length === 0 ? (
                  <p className="text-xs text-muted-foreground">No matching statutory provisions were found for &ldquo;{researchResult.query}&rdquo;.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {researchResult.results.map((m) => (
                      <div key={m.id} className="rounded-xl border border-border bg-background p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-bold text-navy-900 dark:text-saffron-400">
                            {m.code} · {m.section}
                          </span>
                          <span className="font-medium text-indiaGreen-700 dark:text-indiaGreen-400">
                            {m.category}
                          </span>
                        </div>
                        <h3 className="text-sm font-semibold text-foreground">{m.title}</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">{m.summary}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export default function LegalAIStudioPage() {
  return (
    <AuthGuard title="Legal AI Studio">
      <LegalAIStudioWorkspace />
    </AuthGuard>
  );
}
