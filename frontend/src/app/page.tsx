'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  Bell,
  BookOpen,
  Bot,
  ChevronDown,
  FileSearch,
  FileText,
  Globe,
  Info,
  Scale,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { FUNDAMENTAL_RIGHTS } from '@/lib/legal-data';
import { Button } from '@/components/ui/button';

const FAQS = [
  {
    q: 'Is NyayaSetu an official government portal or affiliated with Indian courts?',
    a: 'No. NyayaSetu is an independent AI-powered legal technology platform. It provides statutory educational references, drafting tools, and workflow tracking without claiming government endorsement or direct court registry integration.',
  },
  {
    q: 'Does the AI Legal Assistant provide binding legal advice?',
    a: 'No. AI responses are informational summaries based on statutory frameworks (such as BNS, BNSS, and BSA 2023) to help users prepare questions and understand procedures. Always consult a qualified advocate for formal legal advice.',
  },
  {
    q: 'Which languages are supported across the platform?',
    a: 'NyayaSetu supports English, Tamil (தமிழ்), and Hindi (हिन्दी) across navigation, legal resources, and dashboard workflows using persistent language preferences.',
  },
  {
    q: 'How are uploaded documents protected in Document Studio?',
    a: 'Uploaded files are validated for file type and size (PDF, DOCX, PNG, JPG up to 50MB), hashed with SHA-256 on the FastAPI backend, and stored in MongoDB GridFS scoped to your authenticated user account.',
  },
];

export default function HomePage() {
  const { t, i18n } = useTranslation();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const features = [
    {
      title: 'AI Legal Assistant',
      desc: 'Conversational statutory guidance with citations, history tracking, and clear non-advice disclaimers.',
      icon: <Bot className="w-5 h-5 text-saffron-500" />,
      href: '/dashboard/ai-assistant',
    },
    {
      title: 'Document Studio & Vault',
      desc: 'Preview PDFs/images, generate notices or RTI drafts, and store SHA-256 hashed files.',
      icon: <FileText className="w-5 h-5 text-navy-900 dark:text-saffron-400" />,
      href: '/dashboard/documents',
    },
    {
      title: 'Case & E-Complaint Tracking',
      desc: 'Follow milestones, hearing dates, and BNSS Sec 173 complaint drafts in a clear timeline.',
      icon: <Scale className="w-5 h-5 text-[#138A52]" />,
      href: '/dashboard/cases',
    },
    {
      title: 'Advocate Consultations',
      desc: 'Browse registered advocate profiles by specialization, court, and city without fabricated ratings.',
      icon: <UserCheck className="w-5 h-5 text-navy-900 dark:text-indiaGreen-400" />,
      href: '/dashboard/consultations',
    },
    {
      title: 'Fundamental Rights & BNS Digest',
      desc: 'Plain-language awareness covering Articles 14–39A alongside BNS, BNSS, and BSA 2023.',
      icon: <BookOpen className="w-5 h-5 text-saffron-500" />,
      href: '/legal-resources',
    },
    {
      title: 'Real-Time Alerts & Multilingual UI',
      desc: 'Docket notifications plus instant switching between English, தமிழ், and हिन्दी.',
      icon: <Bell className="w-5 h-5 text-[#138A52]" />,
      href: '/dashboard/notifications',
    },
  ];

  return (
    <div className="pb-12">
      {/* 2–4. HERO SECTION + PRIMARY/SECONDARY CTAS */}
      <section className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-900/5 dark:bg-white/5 border border-border text-xs font-semibold text-navy-900 dark:text-saffron-400">
                <Scale className="w-3.5 h-3.5 text-saffron-500 shrink-0" />
                <span>{t('home.badge')}</span>
              </div>

              <h1 className="text-display text-foreground">
                {t('home.heroTitlePrefix')}{' '}
                <span className="text-navy-900 dark:text-saffron-400 underline decoration-saffron-500/60 decoration-4 underline-offset-4">
                  {t('home.heroTitleHighlight')}
                </span>
              </h1>

              <p className="text-body text-muted-foreground max-w-2xl">{t('home.heroSubtitle')}</p>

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
                    <BookOpen className="w-4 h-4 text-[#138A52]" />
                    <span>{t('home.secondaryCta')}</span>
                  </Link>
                </Button>
              </div>

              <div className="p-3.5 rounded-xl bg-muted/60 border border-border flex items-start gap-2.5 text-xs text-muted-foreground max-w-2xl">
                <Info className="w-4 h-4 text-navy-800 dark:text-saffron-400 shrink-0 mt-0.5" />
                <p>{t('home.trustNote')}</p>
              </div>
            </motion.div>

            {/* Right Structured Summary Card */}
            <div className="lg:col-span-5">
              <div className="surface-card rounded-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-3.5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
                      Platform Modules
                    </p>
                    <h2 className="text-h3 text-foreground mt-0.5">Unified Legal Workspace</h2>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-[#138A52]/10 text-[#138A52] dark:text-indiaGreen-400 text-xs font-bold">
                    EN · தமிழ் · हिं
                  </span>
                </div>

                <div className="space-y-3 text-sm">
                  <Link
                    href="/dashboard/ai-assistant"
                    className="flex items-center justify-between p-3.5 rounded-xl border border-border hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Bot className="w-5 h-5 text-saffron-500 shrink-0" />
                      <div>
                        <p className="font-semibold text-foreground">AI Legal Assistant</p>
                        <p className="text-xs text-muted-foreground">BNS, BNSS &amp; BSA statutory Q&amp;A</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </Link>

                  <Link
                    href="/dashboard/documents"
                    className="flex items-center justify-between p-3.5 rounded-xl border border-border hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-navy-900 dark:text-saffron-400 shrink-0" />
                      <div>
                        <p className="font-semibold text-foreground">Document Studio</p>
                        <p className="text-xs text-muted-foreground">Drafts, PDF preview &amp; SHA-256 vault</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </Link>

                  <Link
                    href="/dashboard/cases"
                    className="flex items-center justify-between p-3.5 rounded-xl border border-border hover:bg-muted transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <Scale className="w-5 h-5 text-[#138A52] shrink-0" />
                      <div>
                        <p className="font-semibold text-foreground">Case &amp; Complaint Tracker</p>
                        <p className="text-xs text-muted-foreground">Milestones, hearings &amp; e-filing wizard</p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-muted-foreground" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. PLATFORM FEATURES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="max-w-2xl space-y-2">
          <p className="text-xs font-bold uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
            {t('home.featuresEyebrow')}
          </p>
          <h2 className="text-h1 text-foreground">{t('home.featuresTitle')}</h2>
          <p className="text-body text-muted-foreground">{t('home.featuresSubtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((feat) => (
            <Link
              key={feat.title}
              href={feat.href}
              className="surface-card rounded-2xl p-6 space-y-3 hover:border-navy-700/40 dark:hover:border-saffron-500/50 transition-colors group"
            >
              <div className="h-11 w-11 rounded-xl bg-muted flex items-center justify-center">
                {feat.icon}
              </div>
              <h3 className="text-h3 text-foreground group-hover:text-navy-900 dark:group-hover:text-saffron-400 transition-colors">
                {feat.title}
              </h3>
              <p className="text-caption text-muted-foreground">{feat.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 6. HOW NYAYASETU WORKS */}
      <section className="bg-card border-y border-border py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#138A52] dark:text-indiaGreen-400">
              {t('home.howEyebrow')}
            </p>
            <h2 className="text-h1 text-foreground">{t('home.howTitle')}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: t('home.howStep1Title'), desc: t('home.howStep1Desc') },
              { title: t('home.howStep2Title'), desc: t('home.howStep2Desc') },
              { title: t('home.howStep3Title'), desc: t('home.howStep3Desc') },
            ].map((step) => (
              <div key={step.title} className="rounded-2xl border border-border bg-background p-6 space-y-2.5">
                <h3 className="text-h3 text-foreground">{step.title}</h3>
                <p className="text-caption text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. LEGAL AWARENESS & FUNDAMENTAL RIGHTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="max-w-2xl space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
              {t('home.rightsEyebrow')}
            </p>
            <h2 className="text-h1 text-foreground">{t('home.rightsTitle')}</h2>
            <p className="text-caption text-muted-foreground">{t('home.rightsSubtitle')}</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/legal-resources">
              <span>{t('common.viewAll')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {FUNDAMENTAL_RIGHTS.slice(0, 3).map((item) => (
            <div key={item.article} className="surface-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 text-xs font-mono font-bold">
                  {item.article}
                </span>
                <span className="text-xs font-semibold text-[#138A52] dark:text-indiaGreen-400">
                  {item.category}
                </span>
              </div>
              <h3 className="text-h3 text-foreground">{item.title}</h3>
              <p className="text-caption text-muted-foreground">{item.summary}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 8–10. DOCUMENT ASSISTANCE, CASE TRACKING & LAWYER CONSULTATION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="surface-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center">
                <FileSearch className="w-5 h-5" />
              </div>
              <h3 className="text-h2 text-foreground">{t('home.docSectionTitle')}</h3>
              <p className="text-caption text-muted-foreground">{t('home.docSectionDesc')}</p>
            </div>
            <Button asChild variant="outline" className="w-full sm:w-fit">
              <Link href="/dashboard/documents">Open Document Studio</Link>
            </Button>
          </div>

          <div className="surface-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-xl bg-navy-900/10 dark:bg-white/10 text-navy-900 dark:text-white flex items-center justify-center">
                <Scale className="w-5 h-5" />
              </div>
              <h3 className="text-h2 text-foreground">{t('home.caseSectionTitle')}</h3>
              <p className="text-caption text-muted-foreground">{t('home.caseSectionDesc')}</p>
            </div>
            <Button asChild variant="outline" className="w-full sm:w-fit">
              <Link href="/dashboard/cases">Explore Case Tracker</Link>
            </Button>
          </div>

          <div className="surface-card rounded-2xl p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="h-11 w-11 rounded-xl bg-[#138A52]/10 text-[#138A52] dark:text-indiaGreen-400 flex items-center justify-center">
                <UserCheck className="w-5 h-5" />
              </div>
              <h3 className="text-h2 text-foreground">{t('home.consultSectionTitle')}</h3>
              <p className="text-caption text-muted-foreground">{t('home.consultSectionDesc')}</p>
            </div>
            <Button asChild variant="outline" className="w-full sm:w-fit">
              <Link href="/dashboard/consultations">Browse Advocates</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 11. MULTILINGUAL SUPPORT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="rounded-2xl bg-navy-900 text-white p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-saffron-400">
              <Globe className="w-4 h-4" />
              <span>English · தமிழ் · हिन्दी</span>
            </div>
            <h2 className="text-h1 text-white">{t('home.langSectionTitle')}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{t('home.langSectionDesc')}</p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            {[
              { code: 'en', label: 'English' },
              { code: 'ta', label: 'தமிழ்' },
              { code: 'hi', label: 'हिन्दी' },
            ].map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  void i18n.changeLanguage(lang.code);
                  if (typeof window !== 'undefined') localStorage.setItem('nyayasetu_lang', lang.code);
                }}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold border transition-colors ${
                  i18n.language === lang.code
                    ? 'bg-saffron-500 text-navy-950 border-saffron-500'
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                }`}
              >
                {lang.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 12. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        <div className="text-center space-y-1.5">
          <h2 className="text-h1 text-foreground">{t('home.faqTitle')}</h2>
          <p className="text-caption text-muted-foreground">{t('home.faqSubtitle')}</p>
        </div>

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
                  className="w-full min-h-[52px] px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-foreground hover:bg-muted/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-muted-foreground transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div id={panelId} className="px-5 pb-4 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-2 text-center">
          <Button asChild variant="outline">
            <Link href="/contact">
              <ShieldCheck className="w-4 h-4 text-[#138A52]" />
              <span>Have a question? Contact Support</span>
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
