'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  BookOpen,
  Bot,
  ChevronDown,
  FileCheck2,
  FileSearch,
  FileText,
  Globe,
  Info,
  Languages,
  Lock,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { FUNDAMENTAL_RIGHTS } from '@/lib/legal-data';
import { MotionReveal } from '@/components/shared/MotionReveal';
import { Button } from '@/components/ui/button';

const FAQS = [
  {
    q: 'Is NyayaSetu an official government portal or affiliated with Indian courts?',
    a: 'No. NyayaSetu is an independent AI-powered legal technology platform. It offers educational statutory references, document tools, and workflow tracking without claiming government endorsement or direct court registry integration.',
  },
  {
    q: 'Does the AI Legal Assistant provide binding legal advice?',
    a: 'No. AI responses are informational summaries based on Indian statutory frameworks (such as BNS, BNSS, and BSA 2023) to help users understand concepts and prepare questions. Always consult a qualified advocate for formal legal advice.',
  },
  {
    q: 'Which languages are supported across the platform?',
    a: 'NyayaSetu supports English, Tamil (தமிழ்), and Hindi (हिन्दी) across navigation, legal resources, AI tools, and dashboard workflows with persistent language preferences.',
  },
  {
    q: 'How are uploaded documents protected in Document Services?',
    a: 'Uploaded files are validated for file type and size (PDF, DOCX, PNG, and JPG up to 50 MB), fingerprinted with SHA-256 checksums, and stored scoped strictly to your authenticated user account.',
  },
  {
    q: 'What tools are included inside Legal AI Studio?',
    a: 'Legal AI Studio brings together five backend-powered capabilities: Legal Document Analyzer, Document Summarizer, Legal Draft Generator, Multilingual Legal Translation, and Legal Research Assistant.',
  },
];

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const services = [
    {
      title: 'AI Legal Assistant',
      desc: 'Ask statutory questions in plain language with source references, conversation history, and clear disclaimers.',
      icon: <Bot className="w-5 h-5 text-saffron-600 dark:text-saffron-400" />,
      href: '/dashboard/ai-assistant',
      cta: 'Open Assistant',
    },
    {
      title: 'Legal AI Studio',
      desc: 'Analyze PDF, DOCX, or TXT files, summarize long clauses, generate preliminary drafts, and translate legal text.',
      icon: <Sparkles className="w-5 h-5 text-indiaGreen-600 dark:text-indiaGreen-400" />,
      href: '/dashboard/ai-studio',
      cta: 'Explore Studio',
    },
    {
      title: 'Legal Document Services',
      desc: 'Upload confidential files with SHA-256 integrity checksums, preview documents inline, and download templates.',
      icon: <FileText className="w-5 h-5 text-navy-900 dark:text-slate-200" />,
      href: '/dashboard/documents',
      cta: 'Manage Documents',
    },
    {
      title: 'Case Tracking & E-Complaints',
      desc: 'Follow milestones, upcoming hearing dates, and guided BNSS Section 173 complaint preparation in one timeline.',
      icon: <Scale className="w-5 h-5 text-navy-900 dark:text-saffron-400" />,
      href: '/dashboard/cases',
      cta: 'Track Cases',
    },
    {
      title: 'Advocate Consultations',
      desc: 'Search registered advocate profiles by specialization, court, and city with transparent fee details.',
      icon: <UserCheck className="w-5 h-5 text-indiaGreen-600 dark:text-indiaGreen-400" />,
      href: '/dashboard/consultations',
      cta: 'Browse Advocates',
    },
    {
      title: 'Legal Resources & Templates',
      desc: 'Read Part III Fundamental Rights and BNS, BNSS, and BSA 2023 summaries alongside downloadable notice formats.',
      icon: <BookOpen className="w-5 h-5 text-saffron-600 dark:text-saffron-400" />,
      href: '/legal-resources',
      cta: 'Read Resources',
    },
  ];

  const trustPillars = [
    {
      title: 'Independent & Transparent',
      desc: 'Clear separation between informational AI guidance and formal legal advice from enrolled advocates.',
      icon: <ShieldCheck className="w-5 h-5 text-indiaGreen-600 dark:text-indiaGreen-400" />,
    },
    {
      title: 'Account-Scoped Security',
      desc: 'Protected workspace sessions with role-based access control for citizens, advocates, judicial officers, and admins.',
      icon: <Lock className="w-5 h-5 text-navy-900 dark:text-saffron-400" />,
    },
    {
      title: 'SHA-256 Document Integrity',
      desc: 'Every document stored in the vault is fingerprinted with a SHA-256 checksum for verifiable record keeping.',
      icon: <FileCheck2 className="w-5 h-5 text-saffron-600 dark:text-saffron-400" />,
    },
  ];

  return (
    <div className="pb-8">
      {/* 1. HERO SECTION */}
      <section className="bg-card border-b border-border overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-50 dark:bg-navy-800/80 border border-border text-xs font-semibold text-navy-900 dark:text-saffron-300">
                <Scale className="w-3.5 h-3.5 text-saffron-600 dark:text-saffron-400 shrink-0" aria-hidden="true" />
                <span>{t('home.badge')}</span>
              </div>

              <h1 className="text-display text-foreground">
                {t('home.heroTitlePrefix')}{' '}
                <span className="text-navy-800 dark:text-saffron-400">
                  {t('home.heroTitleHighlight')}
                </span>
              </h1>

              <p className="text-body text-muted-foreground max-w-2xl">
                {t('home.heroSubtitle')}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <Button asChild size="lg" variant="default">
                  <Link href="/dashboard/ai-assistant">
                    <Bot className="w-4 h-4 text-saffron-400 dark:text-navy-950" />
                    <span>{t('home.primaryCta')}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/legal-resources">
                    <BookOpen className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />
                    <span>{t('home.secondaryCta')}</span>
                  </Link>
                </Button>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/60 border border-border flex items-start gap-2.5 text-xs text-muted-foreground max-w-2xl">
                <Info className="w-4 h-4 text-navy-700 dark:text-saffron-400 shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">{t('home.trustNote')}</p>
              </div>
            </motion.div>

            {/* Balanced Visual Illustration & Quick Workspace Preview */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-5"
            >
              <div className="surface-card rounded-2xl overflow-hidden">
                <div className="h-[3px] w-full tricolor-hairline" aria-hidden="true" />
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center shrink-0">
                        <Scale className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <p className="text-eyebrow text-saffron-600 dark:text-saffron-400">
                          Unified Workspace
                        </p>
                        <h2 className="text-sm font-bold text-foreground">NyayaSetu Legal Suite</h2>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-indiaGreen-600/10 text-indiaGreen-700 dark:text-indiaGreen-300 text-xs font-semibold shrink-0">
                      EN · தமிழ் · हिं
                    </span>
                  </div>

                  {/* Clean illustrative preview cards */}
                  <div className="space-y-2.5">
                    <Link
                      href="/dashboard/ai-assistant"
                      className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-background hover:bg-muted/70 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center shrink-0">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">AI Legal Assistant</p>
                          <p className="text-xs text-muted-foreground truncate">BNS, BNSS &amp; BSA statutory Q&amp;A</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </Link>

                    <Link
                      href="/dashboard/ai-studio"
                      className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-background hover:bg-muted/70 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-indiaGreen-600/10 text-indiaGreen-600 dark:text-indiaGreen-400 flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">Legal AI Studio</p>
                          <p className="text-xs text-muted-foreground truncate">Analyze, summarize, draft &amp; translate</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </Link>

                    <Link
                      href="/dashboard/cases"
                      className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-background hover:bg-muted/70 transition-colors group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-9 w-9 rounded-lg bg-navy-900/10 dark:bg-white/10 text-navy-900 dark:text-slate-200 flex items-center justify-center shrink-0">
                          <FileSearch className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">Case &amp; Document Vault</p>
                          <p className="text-xs text-muted-foreground truncate">Timelines, hearings &amp; SHA-256 files</p>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </Link>
                  </div>

                  {/* Subtle architectural bottom bar */}
                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-indiaGreen-600 dark:text-indiaGreen-400" aria-hidden="true" />
                      <span>SHA-256 verified storage</span>
                    </span>
                    <span className="font-medium text-foreground">BNS · BNSS · BSA 2023</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. CLEAR INTRODUCTION TO NYAYASETU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16">
        <MotionReveal>
          <div className="max-w-3xl mx-auto text-center space-y-3">
            <p className="text-eyebrow text-saffron-600 dark:text-saffron-400">
              {t('home.introEyebrow')}
            </p>
            <h2 className="text-h1 text-foreground">{t('home.introTitle')}</h2>
            <p className="text-body text-muted-foreground">{t('home.introSubtitle')}</p>
          </div>
        </MotionReveal>
      </section>

      {/* 3 & 4. EXPLORE LEGAL SERVICES & KEY PLATFORM FEATURES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
        <MotionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-2">
            <p className="text-eyebrow text-indiaGreen-700 dark:text-indiaGreen-400">
              {t('home.servicesEyebrow')}
            </p>
            <h2 className="text-h1 text-foreground">{t('home.servicesTitle')}</h2>
            <p className="text-body-sm text-muted-foreground">{t('home.servicesSubtitle')}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/dashboard">
              <span>{t('nav.dashboard')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </MotionReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {services.map((service, idx) => (
            <MotionReveal key={service.title} delay={idx * 0.04}>
              <Link
                href={service.href}
                className="surface-card-interactive rounded-2xl p-6 h-full flex flex-col justify-between space-y-4 group"
              >
                <div className="space-y-3">
                  <div className="h-11 w-11 rounded-xl bg-muted border border-border flex items-center justify-center">
                    {service.icon}
                  </div>
                  <h3 className="text-h3 text-foreground group-hover:text-navy-900 dark:group-hover:text-saffron-400 transition-colors">
                    {service.title}
                  </h3>
                  <p className="text-caption text-muted-foreground">{service.desc}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-900 dark:text-saffron-400">
                  <span>{service.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </Link>
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* 5. HOW NYAYASETU WORKS */}
      <section className="bg-card border-y border-border py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <MotionReveal className="max-w-2xl space-y-1.5">
            <p className="text-eyebrow text-saffron-600 dark:text-saffron-400">
              {t('home.howEyebrow')}
            </p>
            <h2 className="text-h1 text-foreground">{t('home.howTitle')}</h2>
          </MotionReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: t('home.howStep1Title'), desc: t('home.howStep1Desc') },
              { step: '02', title: t('home.howStep2Title'), desc: t('home.howStep2Desc') },
              { step: '03', title: t('home.howStep3Title'), desc: t('home.howStep3Desc') },
            ].map((item, idx) => (
              <MotionReveal key={item.step} delay={idx * 0.06}>
                <div className="rounded-2xl border border-border bg-background p-6 h-full space-y-3">
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-navy-900 text-saffron-400 dark:bg-saffron-500 dark:text-navy-950 font-mono text-xs font-bold">
                    {item.step}
                  </span>
                  <h3 className="text-h3 text-foreground">{item.title}</h3>
                  <p className="text-caption text-muted-foreground">{item.desc}</p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6. FUNDAMENTAL RIGHTS & STATUTORY AWARENESS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16 space-y-8">
        <MotionReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-eyebrow text-saffron-600 dark:text-saffron-400">
              {t('home.rightsEyebrow')}
            </p>
            <h2 className="text-h1 text-foreground">{t('home.rightsTitle')}</h2>
            <p className="text-body-sm text-muted-foreground">{t('home.rightsSubtitle')}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/legal-resources">
              <span>{t('common.viewAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </MotionReveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FUNDAMENTAL_RIGHTS.slice(0, 3).map((item, idx) => (
            <MotionReveal key={item.article} delay={idx * 0.05}>
              <div className="surface-card rounded-2xl p-6 h-full space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 text-xs font-mono font-bold">
                    {item.article}
                  </span>
                  <span className="text-xs font-semibold text-indiaGreen-700 dark:text-indiaGreen-400">
                    {item.category}
                  </span>
                </div>
                <h3 className="text-h3 text-foreground">{item.title}</h3>
                <p className="text-caption text-muted-foreground">{item.summary}</p>
              </div>
            </MotionReveal>
          ))}
        </div>
      </section>

      {/* 7. LEGAL DOCUMENT SERVICES & WORKFLOW HIGHLIGHTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <MotionReveal>
            <div className="surface-card rounded-2xl p-6 h-full flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="h-11 w-11 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center">
                  <FileText className="w-5 h-5" />
                </div>
                <h3 className="text-h2 text-foreground">{t('home.docSectionTitle')}</h3>
                <p className="text-caption text-muted-foreground">{t('home.docSectionDesc')}</p>
              </div>
              <Button asChild variant="outline" className="w-full sm:w-fit">
                <Link href="/dashboard/documents">Open Document Services</Link>
              </Button>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.05}>
            <div className="surface-card rounded-2xl p-6 h-full flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="h-11 w-11 rounded-xl bg-navy-50 dark:bg-navy-800 text-navy-900 dark:text-white flex items-center justify-center">
                  <Scale className="w-5 h-5" />
                </div>
                <h3 className="text-h2 text-foreground">{t('home.caseSectionTitle')}</h3>
                <p className="text-caption text-muted-foreground">{t('home.caseSectionDesc')}</p>
              </div>
              <Button asChild variant="outline" className="w-full sm:w-fit">
                <Link href="/dashboard/cases">Open Case Tracking</Link>
              </Button>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.1}>
            <div className="surface-card rounded-2xl p-6 h-full flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="h-11 w-11 rounded-xl bg-indiaGreen-600/10 text-indiaGreen-700 dark:text-indiaGreen-400 flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h3 className="text-h2 text-foreground">{t('home.consultSectionTitle')}</h3>
                <p className="text-caption text-muted-foreground">{t('home.consultSectionDesc')}</p>
              </div>
              <Button asChild variant="outline" className="w-full sm:w-fit">
                <Link href="/dashboard/consultations">Browse Advocates</Link>
              </Button>
            </div>
          </MotionReveal>
        </div>
      </section>

      {/* 8. MULTILINGUAL SUPPORT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <MotionReveal>
          <div className="rounded-2xl bg-navy-900 text-white p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-eyebrow text-saffron-400">
                <Globe className="w-4 h-4" aria-hidden="true" />
                <span>English · தமிழ் · हिन्दी</span>
              </div>
              <h2 className="text-h1 text-white">{t('home.langSectionTitle')}</h2>
              <p className="text-body-sm text-slate-300">{t('home.langSectionDesc')}</p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              {[
                { code: 'en', label: 'English', sub: 'Default' },
                { code: 'ta', label: 'தமிழ்', sub: 'Tamil' },
                { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
              ].map((lang) => {
                const active = i18n.language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => {
                      void i18n.changeLanguage(lang.code);
                      if (typeof window !== 'undefined') localStorage.setItem('nyayasetu_lang', lang.code);
                    }}
                    className={`min-h-[48px] px-4 py-2 rounded-xl text-left border transition-colors ${
                      active
                        ? 'bg-saffron-500 text-navy-950 border-saffron-500'
                        : 'bg-white/10 text-white border-white/20 hover:bg-white/15'
                    }`}
                  >
                    <span className="block text-sm font-bold leading-tight">{lang.label}</span>
                    <span className={`block text-[11px] ${active ? 'text-navy-900/80' : 'text-slate-300'}`}>
                      {lang.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </MotionReveal>
      </section>

      {/* 9. TRUST & SECURITY SECTION */}
      <section className="bg-card border-y border-border py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <MotionReveal className="max-w-2xl space-y-1.5">
            <p className="text-eyebrow text-indiaGreen-700 dark:text-indiaGreen-400">
              {t('home.trustEyebrow')}
            </p>
            <h2 className="text-h1 text-foreground">{t('home.trustTitle')}</h2>
            <p className="text-body-sm text-muted-foreground">{t('home.trustSubtitle')}</p>
          </MotionReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {trustPillars.map((pillar, idx) => (
              <MotionReveal key={pillar.title} delay={idx * 0.05}>
                <div className="rounded-2xl border border-border bg-background p-6 h-full space-y-3">
                  <div className="h-11 w-11 rounded-xl bg-card border border-border flex items-center justify-center shadow-soft">
                    {pillar.icon}
                  </div>
                  <h3 className="text-h3 text-foreground">{pillar.title}</h3>
                  <p className="text-caption text-muted-foreground">{pillar.desc}</p>
                </div>
              </MotionReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 10. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 sm:pt-16 pb-8 space-y-6">
        <MotionReveal className="text-center space-y-1.5">
          <h2 className="text-h1 text-foreground">{t('home.faqTitle')}</h2>
          <p className="text-body-sm text-muted-foreground">{t('home.faqSubtitle')}</p>
        </MotionReveal>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            const panelId = `faq-panel-${idx}`;
            return (
              <div key={item.q} className="surface-card rounded-2xl overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full min-h-[54px] px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-[15px] text-foreground hover:bg-muted/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-muted-foreground transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pt-3 text-body-sm text-muted-foreground border-t border-border">
                        {item.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button asChild variant="outline">
            <Link href="/contact">
              <Languages className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />
              <span>Have a question? Contact Support</span>
            </Link>
          </Button>
          <Button asChild variant="default">
            <Link href="/register">
              <span>Create Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
