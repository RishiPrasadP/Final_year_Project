'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download, Eye, FileText, FolderLock, Info } from 'lucide-react';
import { DOWNLOADABLE_TEMPLATES, type DownloadableTemplate } from '@/lib/legal-data';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

export default function DownloadsPage() {
  const [previewTemplate, setPreviewTemplate] = useState<DownloadableTemplate | null>(null);

  const handleDownload = (tpl: DownloadableTemplate) => {
    const blob = new Blob([tpl.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = tpl.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#138A52] dark:text-indiaGreen-400">
            <FileText className="w-3.5 h-3.5" />
            <span>Templates &amp; Checklists</span>
          </span>
          <h1 className="text-h1 text-foreground">Legal Forms &amp; Downloads</h1>
          <p className="text-caption text-muted-foreground">
            Standard drafting formats for RTI applications, BSA Section 63 certificates, Zero FIR checklists, and consumer notices.
          </p>
        </div>

        <Button asChild variant="outline" size="sm">
          <Link href="/dashboard/documents">
            <FolderLock className="w-4 h-4" />
            <span>Open Document Studio</span>
          </Link>
        </Button>
      </div>

      <div className="p-4 rounded-2xl bg-muted/60 border border-border flex items-start gap-3 text-xs text-muted-foreground">
        <Info className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
        <p>
          These public templates download locally as plain-text drafts. For authenticated case uploads and SHA-256 hashed GridFS storage, open{' '}
          <Link href="/dashboard/documents" className="font-bold text-foreground underline">
            Document Studio
          </Link>
          .
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DOWNLOADABLE_TEMPLATES.map((tpl) => (
          <div key={tpl.id} className="surface-card p-6 rounded-2xl flex flex-col justify-between space-y-4">
            <div className="space-y-2.5">
              <span className="inline-block px-2.5 py-1 rounded-lg bg-saffron-500/10 text-saffron-700 dark:text-saffron-300 text-xs font-bold border border-saffron-500/20">
                {tpl.act}
              </span>
              <h2 className="text-h3 text-foreground">{tpl.title}</h2>
              <p className="text-caption text-muted-foreground">{tpl.description}</p>
            </div>

            <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span className="text-xs font-mono text-muted-foreground truncate">{tpl.filename}</span>
              <div className="flex items-center gap-2 shrink-0">
                <Button type="button" variant="outline" size="sm" onClick={() => setPreviewTemplate(tpl)}>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </Button>
                <Button type="button" variant="default" size="sm" onClick={() => handleDownload(tpl)}>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={Boolean(previewTemplate)} onOpenChange={(open) => !open && setPreviewTemplate(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewTemplate?.title}</DialogTitle>
            <DialogDescription>{previewTemplate?.act}</DialogDescription>
          </DialogHeader>
          <pre className="p-4 rounded-xl bg-muted/70 border border-border text-xs font-mono whitespace-pre-wrap max-h-[55vh] overflow-y-auto text-foreground">
            {previewTemplate?.content}
          </pre>
          <div className="flex justify-end gap-2">
            {previewTemplate && (
              <Button type="button" variant="default" size="sm" onClick={() => handleDownload(previewTemplate)}>
                <Download className="w-4 h-4" />
                <span>Download .TXT</span>
              </Button>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
