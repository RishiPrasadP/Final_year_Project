'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Phone, Scale, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-card border-t border-border mt-16">
      <div className="h-[2px] w-full tricolor-hairline opacity-70" aria-hidden="true" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl">
              <div className="h-9 w-9 rounded-xl bg-navy-900 text-saffron-400 flex items-center justify-center">
                <Scale className="w-[18px] h-[18px]" aria-hidden="true" />
              </div>
              <span className="font-display font-extrabold text-lg text-foreground">NyayaSetu</span>
            </Link>
            <p className="text-caption text-muted-foreground">{t('footer.description')}</p>
            <div className="inline-flex items-center gap-2 text-xs text-indiaGreen-700 dark:text-indiaGreen-400 font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('brand.tagline')}</span>
            </div>
          </div>

          <div>
            <h3 className="text-eyebrow text-foreground mb-4">{t('footer.platform')}</h3>
            <ul className="space-y-2.5 text-caption text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground transition-colors">{t('nav.about')}</Link></li>
              <li><Link href="/legal-resources" className="hover:text-foreground transition-colors">{t('nav.legalResources')}</Link></li>
              <li><Link href="/downloads" className="hover:text-foreground transition-colors">{t('nav.downloads')}</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition-colors">{t('nav.contact')}</Link></li>
              <li><Link href="/login" className="hover:text-foreground transition-colors">{t('nav.login')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-eyebrow text-foreground mb-4">{t('footer.workspace')}</h3>
            <ul className="space-y-2.5 text-caption text-muted-foreground">
              <li><Link href="/dashboard" className="hover:text-foreground transition-colors">{t('nav.dashboard')}</Link></li>
              <li><Link href="/dashboard/ai-assistant" className="hover:text-foreground transition-colors">{t('nav.aiAssistant')}</Link></li>
              <li><Link href="/dashboard/ai-studio" className="hover:text-foreground transition-colors">{t('nav.aiStudio')}</Link></li>
              <li><Link href="/dashboard/documents" className="hover:text-foreground transition-colors">{t('nav.documentStudio')}</Link></li>
              <li><Link href="/dashboard/cases" className="hover:text-foreground transition-colors">{t('nav.cases')}</Link></li>
              <li><Link href="/dashboard/consultations" className="hover:text-foreground transition-colors">{t('nav.consultations')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-eyebrow text-foreground mb-4">{t('footer.helplines')}</h3>
            <ul className="space-y-2.5 text-caption text-muted-foreground">
              <li className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-indiaGreen-600 dark:text-indiaGreen-400" aria-hidden="true" />
                  <span>NALSA Free Legal Aid</span>
                </span>
                <strong className="font-mono text-foreground">15100</strong>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Cyber Crime Helpline</span>
                <strong className="font-mono text-foreground">1930</strong>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>Women Helpline</span>
                <strong className="font-mono text-foreground">181</strong>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span>National Emergency</span>
                <strong className="font-mono text-foreground">112</strong>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {t('footer.copyright')}</p>
          <p>{t('brand.disclaimerShort')}</p>
        </div>
      </div>
    </footer>
  );
};
