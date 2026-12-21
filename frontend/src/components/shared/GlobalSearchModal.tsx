'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  BookOpen,
  Bot,
  ChevronRight,
  Download,
  FileText,
  Mail,
  Scale,
  Search,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const QUICK_ROUTES = [
  {
    title: 'AI Legal Assistant',
    category: 'AI Tools',
    path: '/dashboard/ai-assistant',
    icon: <Bot className="w-4 h-4 text-saffron-600 dark:text-saffron-400" />,
  },
  {
    title: 'Legal AI Studio',
    category: 'AI Tools',
    path: '/dashboard/ai-studio',
    icon: <Sparkles className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />,
  },
  {
    title: 'Document Services & Vault',
    category: 'Workspace',
    path: '/dashboard/documents',
    icon: <FileText className="w-4 h-4 text-navy-900 dark:text-saffron-400" />,
  },
  {
    title: 'Case Tracking & E-Filing',
    category: 'Workspace',
    path: '/dashboard/cases',
    icon: <Scale className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />,
  },
  {
    title: 'Advocate Consultations',
    category: 'Workspace',
    path: '/dashboard/consultations',
    icon: <UserCheck className="w-4 h-4 text-navy-800 dark:text-indiaGreen-400" />,
  },
  {
    title: 'Legal Resources & Fundamental Rights',
    category: 'Public',
    path: '/legal-resources',
    icon: <BookOpen className="w-4 h-4 text-saffron-600 dark:text-saffron-400" />,
  },
  {
    title: 'Templates & Downloads',
    category: 'Public',
    path: '/downloads',
    icon: <Download className="w-4 h-4 text-indiaGreen-600 dark:text-indiaGreen-400" />,
  },
  {
    title: 'Contact & Support',
    category: 'Public',
    path: '/contact',
    icon: <Mail className="w-4 h-4 text-muted-foreground" />,
  },
];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ isOpen, onToggle, onClose }) => {
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onToggle();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onToggle, onClose]);

  if (!isOpen) return null;

  const filtered = query
    ? QUICK_ROUTES.filter(
        (item) =>
          item.title.toLowerCase().includes(query.toLowerCase()) ||
          item.category.toLowerCase().includes(query.toLowerCase()),
      )
    : QUICK_ROUTES;

  const handleSelect = (path: string) => {
    router.push(path);
    setQuery('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global portal search"
      className="fixed inset-0 z-50 bg-navy-950/60 flex items-start justify-center pt-16 sm:pt-20 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl surface-card rounded-2xl shadow-elevated overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 border-b border-border py-2.5">
          <Search className="w-4 h-4 text-muted-foreground mr-3 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to AI Assistant, Legal AI Studio, Cases, or Resources..."
            className="w-full min-h-[40px] bg-transparent text-foreground outline-none placeholder:text-muted-foreground text-sm font-medium"
            autoFocus
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search modal"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60dvh] overflow-y-auto p-2">
          <div className="px-3 py-1.5 text-eyebrow text-muted-foreground">
            {query ? 'Matching Pages' : 'Quick Navigation'}
          </div>
          {filtered.length > 0 ? (
            filtered.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => handleSelect(item.path)}
                className="w-full min-h-[48px] flex items-center justify-between px-3 py-2 rounded-xl hover:bg-muted transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-9 w-9 rounded-lg bg-muted border border-border flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground truncate">{item.title}</p>
                    <span className="text-xs text-muted-foreground">{item.category}</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
              </button>
            ))
          ) : (
            <div className="py-8 text-center text-muted-foreground text-sm">
              No matching pages found for &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
