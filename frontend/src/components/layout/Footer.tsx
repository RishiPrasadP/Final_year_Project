'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { Scale, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useTranslation();

  return (
    <footer className="bg-card border-t border-border mt-16 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
          <div className="space-y-3.5">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg bg-navy-900 text-saffron-500 flex items-center justify-center">
                <Scale className="w-4 h-4" />
              </div>
              <span className="font-display font-extrabold text-lg text-foreground">NyayaSetu</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">{t('footer.description')}</p>
            <div className="flex items-center gap-2 text-xs text-[#138A52] dark:text-indiaGreen-400 font-semibold">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t('brand.tagline')}</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3.5">
              {t('footer.platform')}
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/about" className="hover:text-foreground transition-colors">{t('nav.about')}</Link></li>
              <li><Link href="/legal-resources" className="hover:text-foreground transition-colors">{t('nav.legalResources')}</Link></li>
              <li><Link href="/downloads" className="hover:text-foreground transition-colors">{t('nav.downloads')}</Link></li>
              <li><Link href="/contact" className="hover:text-foreground transition-colors">{t('nav.contact')}</Link></li>
              <li><Link href="/login" className="hover:text-foreground transition-colors">{t('nav.login')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3.5">
              {t('footer.workspace')}
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li><Link href="/dashboard" className="hover:text-foreground transition-colors">{t('nav.dashboard')}</Link></li>
              <li><Link href="/dashboard/cases" className="hover:text-foreground transition-colors">{t('nav.cases')}</Link></li>
              <li><Link href="/dashboard/documents" className="hover:text-foreground transition-colors">{t('nav.documentStudio')}</Link></li>
              <li><Link href="/dashboard/consultations" className="hover:text-foreground transition-colors">{t('nav.consultations')}</Link></li>
              <li><Link href="/dashboard/ai-assistant" className="hover:text-foreground transition-colors">{t('nav.aiAssistant')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3.5">
              {t('footer.helplines')}
            </h4>
            <ul className="space-y-2 text-xs text-muted-foreground">
              <li>NALSA Free Legal Aid: <strong className="text-foreground">15100</strong></li>
              <li>Cyber Crime Helpline: <strong className="text-foreground">1930</strong></li>
              <li>Women Helpline: <strong className="text-foreground">181</strong></li>
              <li>National Emergency: <strong className="text-foreground">112</strong></li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} {t('footer.copyright')}</p>
          <p className="text-[11px]">{t('brand.disclaimerShort')}</p>
        </div>
      </div>
    </footer>
  );
};
