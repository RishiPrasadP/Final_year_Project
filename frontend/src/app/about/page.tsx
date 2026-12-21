'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Activity, ArrowRight, CheckCircle2, Database, Scale, ShieldCheck, XCircle } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function AboutPage() {
  const [backendStatus, setBackendStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    let active = true;
    apiClient
      .healthCheck()
      .then((res) => {
        if (active) setBackendStatus(res?.status === 'ok' ? 'online' : 'offline');
      })
      .catch(() => {
        if (active) setBackendStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <section className="rounded-2xl bg-navy-900 text-white p-7 sm:p-10 space-y-4">
        <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-saffron-400 text-xs font-bold">
          About NyayaSetu
        </span>
        <h1 className="text-h1 text-white">
          An Independent AI-Powered Legal Technology Platform
        </h1>
        <p className="text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
          NyayaSetu brings together statutory legal awareness (BNS, BNSS, BSA 2023), document preparation tools, case timeline tracking, and advocate consultation workflows in a clean, multilingual interface. It is an independent platform and is not an official government or court portal.
        </p>

        <div className="pt-2">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-semibold">
            <Activity className="w-4 h-4 text-saffron-400" />
            <span>Platform Service Status:</span>
            {backendStatus === 'checking' && <span className="text-slate-300">Checking connectivity...</span>}
            {backendStatus === 'online' && (
              <span className="inline-flex items-center gap-1 text-indiaGreen-300 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Operational
              </span>
            )}
            {backendStatus === 'offline' && (
              <span className="inline-flex items-center gap-1 text-saffron-300 font-bold">
                <XCircle className="w-3.5 h-3.5" /> Currently Unavailable
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="surface-card p-6 rounded-2xl space-y-3">
          <div className="h-11 w-11 rounded-xl bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 flex items-center justify-center">
            <Scale className="w-5 h-5" />
          </div>
          <h2 className="text-h3 text-foreground">BNS, BNSS &amp; BSA Awareness</h2>
          <p className="text-caption text-muted-foreground">
            Clear civic summaries of India&apos;s 2023 criminal law statutes and constitutional Fundamental Rights.
          </p>
        </div>

        <div className="surface-card p-6 rounded-2xl space-y-3">
          <div className="h-11 w-11 rounded-xl bg-[#138A52]/10 text-[#138A52] dark:text-indiaGreen-400 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <h2 className="text-h3 text-foreground">Modern Legal Architecture</h2>
          <p className="text-caption text-muted-foreground">
            Built on Next.js, Express.js, MongoDB, and a dedicated Python FastAPI AI service for reliable, scalable legal workflows.
          </p>
        </div>

        <div className="surface-card p-6 rounded-2xl space-y-3">
          <div className="h-11 w-11 rounded-xl bg-navy-900/10 dark:bg-white/10 text-navy-900 dark:text-white flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h2 className="text-h3 text-foreground">Accessible &amp; Multilingual</h2>
          <p className="text-caption text-muted-foreground">
            Accessible design with light and dark themes plus full English, Tamil, and Hindi language support.
          </p>
        </div>
      </section>

      <section className="surface-card p-6 sm:p-8 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-h3 text-foreground">Explore Legal Resources &amp; Templates</h3>
          <p className="text-caption text-muted-foreground mt-1">
            Read Fundamental Rights articles or download ready-to-use RTI and BSA Section 63 templates.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link href="/downloads">Templates</Link>
          </Button>
          <Button asChild variant="default">
            <Link href="/legal-resources">
              <span>Legal Resources</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
