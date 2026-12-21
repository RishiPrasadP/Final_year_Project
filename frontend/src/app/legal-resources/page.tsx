'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, BookOpen, ChevronRight, Info, Loader2, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { CURATED_STATUTES, FUNDAMENTAL_RIGHTS } from '@/lib/legal-data';
import type { LegalArticleRecord, LegalProvisionMatch } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/toast';

export default function LegalResourcesPage() {
  const { isAuthenticated, user, refreshProfile } = useAuthStore();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [activeCode, setActiveCode] = useState('ALL');
  const [dbArticles, setDbArticles] = useState<LegalArticleRecord[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [apiErrorNotice, setApiErrorNotice] = useState<string | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<LegalArticleRecord | null>(null);
  const [aiMatches, setAiMatches] = useState<LegalProvisionMatch[] | null>(null);
  const [aiSearching, setAiSearching] = useState(false);

  const handleAiSearch = async () => {
    if (!isAuthenticated) {
      toast({ title: 'Sign in required', description: 'Sign in to use FastAPI statutory retrieval.', variant: 'info' });
      return;
    }
    if (search.trim().length < 2) {
      toast({ title: 'Enter search terms', description: 'Type at least 2 characters to search statutes.', variant: 'info' });
      return;
    }
    setAiSearching(true);
    try {
      const res = await apiClient.ai.legalSearch({
        query: search.trim(),
        code: activeCode === 'ALL' ? undefined : activeCode,
        limit: 6,
      });
      setAiMatches(res.results);
    } catch (err) {
      toast({
        title: 'AI Search Unavailable',
        description: err instanceof ApiError ? err.message : 'Unable to reach statutory search service.',
        variant: 'error',
      });
    } finally {
      setAiSearching(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      setApiErrorNotice(null);
      try {
        const data = await apiClient.legal.listArticles({
          search: search || undefined,
          code: activeCode === 'ALL' ? undefined : activeCode,
        });
        if (!cancelled) {
          if (data.length > 0) {
            setDbArticles(data);
          } else {
            setDbArticles(null);
            setApiErrorNotice('No matching rows in MongoDB legal_documents; displaying curated statutory reference.');
          }
        }
      } catch (err) {
        if (!cancelled) {
          setDbArticles(null);
          setApiErrorNotice(
            err instanceof ApiError
              ? `${err.message} — displaying curated statutory reference.`
              : 'Backend unavailable — displaying curated statutory reference.',
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isAuthenticated, search, activeCode]);

  const handleBookmark = async (article: LegalArticleRecord) => {
    if (!isAuthenticated) {
      toast({ title: 'Sign in required', description: 'Please sign in to bookmark articles.', variant: 'info' });
      return;
    }
    if (article.id.startsWith('ref_')) {
      toast({
        title: 'Reference Entry',
        description: 'Bookmarks sync for articles stored in MongoDB legal_documents.',
        variant: 'info',
      });
      return;
    }
    try {
      await apiClient.legal.bookmark(article.id);
      await refreshProfile();
      toast({ title: 'Bookmarked', description: article.title, variant: 'success' });
    } catch (err) {
      toast({
        title: 'Bookmark Failed',
        description: err instanceof ApiError ? err.message : 'Unable to bookmark article.',
        variant: 'error',
      });
    }
  };

  const sourceArticles = isAuthenticated && dbArticles ? dbArticles : CURATED_STATUTES;
  const apiNotice = !isAuthenticated
    ? 'Viewing public statutory reference. Sign in to load database-backed articles and save bookmarks.'
    : apiErrorNotice;

  const filteredStatutes = sourceArticles.filter((art) => {
    const q = search.toLowerCase();
    const sec = (art.section_number || art.sectionNumber || '').toLowerCase();
    const matchesSearch =
      !q ||
      art.title.toLowerCase().includes(q) ||
      sec.includes(q) ||
      art.summary.toLowerCase().includes(q);
    const matchesCode = activeCode === 'ALL' || art.code === activeCode;
    return matchesSearch && matchesCode;
  });

  const filteredRights = FUNDAMENTAL_RIGHTS.filter((r) => {
    const q = search.toLowerCase();
    return (
      !q ||
      r.article.toLowerCase().includes(q) ||
      r.title.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q)
    );
  });

  const bookmarkedIds = new Set(user?.bookmarked_articles || []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Constitutional &amp; Statutory Digest</span>
          </span>
          <h1 className="text-h1 text-foreground">Legal Resources &amp; Fundamental Rights</h1>
          <p className="text-caption text-muted-foreground max-w-2xl">
            Educational reference on Part III Constitutional Rights, BNS 2023, BNSS 2023, and BSA 2023.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/downloads">Download Official Templates</Link>
        </Button>
      </div>

      <div className="surface-card p-4 rounded-2xl space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
            <Input
              aria-label="Search legal resources"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Article 21, BNS Section 103, Zero FIR, or electronic evidence..."
              className="pl-10"
            />
          </div>
          <Button type="button" variant="outline" onClick={() => void handleAiSearch()} disabled={aiSearching}>
            {aiSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-saffron-500" />}
            <span>AI Legal Retrieval</span>
          </Button>
        </div>

        {aiMatches && (
          <div className="p-3.5 rounded-xl bg-muted/50 border border-border space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-foreground">Ranked Statutory Provisions ({aiMatches.length})</span>
              <button type="button" onClick={() => setAiMatches(null)} className="text-muted-foreground hover:text-foreground">
                Clear
              </button>
            </div>
            {aiMatches.length === 0 ? (
              <p className="text-xs text-muted-foreground">No indexed provisions matched your query.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {aiMatches.map((m) => (
                  <div key={m.id} className="p-3 rounded-xl bg-card border border-border text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-navy-900 dark:text-saffron-400">
                        {m.code} · {m.section}
                      </span>
                      <span className="text-[10px] font-semibold text-[#138A52]">{m.category}</span>
                    </div>
                    <p className="font-semibold text-foreground">{m.title}</p>
                    <p className="text-muted-foreground">{m.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <Tabs defaultValue="rights" className="space-y-6">
        <TabsList className="w-full sm:w-auto">
          <TabsTrigger value="rights">Fundamental Rights</TabsTrigger>
          <TabsTrigger value="statutes">BNS / BNSS / BSA Codes</TabsTrigger>
        </TabsList>

        <TabsContent value="rights" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRights.map((item) => (
              <div key={item.article} className="surface-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 text-xs font-mono font-bold">
                      {item.article}
                    </span>
                    <span className="text-xs font-semibold text-[#138A52] dark:text-indiaGreen-400">
                      {item.category}
                    </span>
                  </div>
                  <h2 className="text-h3 text-foreground">{item.title}</h2>
                  <p className="text-caption text-muted-foreground">{item.summary}</p>
                  <div className="p-3 rounded-xl bg-muted/60 border border-border text-xs space-y-1">
                    <p className="font-bold text-foreground">Key Protection</p>
                    <p className="text-muted-foreground">{item.keyProtection}</p>
                  </div>
                </div>
                <div className="pt-3 border-t border-border text-xs text-[#138A52] dark:text-indiaGreen-300 font-semibold flex items-start gap-1.5">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{item.remedy}</span>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="statutes" className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {['ALL', 'BNS', 'BNSS', 'BSA', 'CONSTITUTION'].map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setActiveCode(code)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                    activeCode === code
                      ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {code === 'ALL' ? 'All Codes' : code}
                </button>
              ))}
            </div>
            {loading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Syncing with FastAPI...
              </span>
            )}
          </div>

          {apiNotice && (
            <div className="p-3.5 rounded-xl bg-muted/70 border border-border text-xs text-muted-foreground flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-saffron-500 shrink-0" />
                <span>{apiNotice}</span>
              </div>
              {!isAuthenticated && (
                <Link href="/login" className="font-bold text-foreground underline shrink-0">
                  Sign In
                </Link>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredStatutes.map((art) => {
              const sec = art.section_number || art.sectionNumber || 'Section';
              const keyChange = art.key_changes || art.keyChanges;
              const isBookmarked = bookmarkedIds.has(art.id);
              return (
                <div key={art.id} className="surface-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <span className="px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-[#138A52]/10 text-[#138A52] dark:text-indiaGreen-300 border border-[#138A52]/20">
                        {sec} ({art.code})
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleBookmark(art)}
                        aria-label={`Bookmark ${art.title}`}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-muted text-muted-foreground hover:text-saffron-500"
                      >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-saffron-500 text-saffron-500' : ''}`} />
                      </button>
                    </div>
                    <h3 className="text-h3 text-foreground">{art.title}</h3>
                    <p className="text-caption text-muted-foreground">{art.summary}</p>
                    {keyChange && (
                      <div className="p-3 rounded-xl bg-saffron-500/10 border border-saffron-500/20 text-xs text-foreground">
                        <strong className="block mb-0.5">Key Statutory Change</strong>
                        <span>{keyChange}</span>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{art.category}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedArticle(art)}
                      className="min-h-[40px] px-2 font-bold text-navy-900 dark:text-saffron-400 hover:underline inline-flex items-center"
                    >
                      <span>Read Statutory Text</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={Boolean(selectedArticle)} onOpenChange={(open) => !open && setSelectedArticle(null)}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{selectedArticle?.title}</DialogTitle>
            <DialogDescription>
              {selectedArticle?.section_number || selectedArticle?.sectionNumber} · {selectedArticle?.code} ·{' '}
              {selectedArticle?.category}
            </DialogDescription>
          </DialogHeader>
          <div className="p-4 rounded-xl bg-muted/60 border border-border text-sm leading-relaxed text-foreground whitespace-pre-line">
            {selectedArticle?.full_text || selectedArticle?.fullText || selectedArticle?.summary}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
