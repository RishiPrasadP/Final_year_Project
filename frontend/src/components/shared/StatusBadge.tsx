'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, CheckCircle2, Clock, FileCheck, Scale } from 'lucide-react';
import type { BackendCaseStatus } from '@/types';

interface StatusBadgeProps {
  status: string;
}

const STATUS_MAP: Record<string, { color: string; icon: React.ReactNode }> = {
  FILED: {
    color: 'bg-navy-900/10 text-navy-900 dark:bg-navy-700/40 dark:text-slate-100 border-navy-900/20',
    icon: <FileCheck className="w-3.5 h-3.5 shrink-0" />,
  },
  UNDER_REVIEW: {
    color: 'bg-[#D99022]/15 text-[#8c590a] dark:text-saffron-300 border-[#D99022]/30',
    icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
  },
  INVESTIGATION: {
    color: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
    icon: <AlertCircle className="w-3.5 h-3.5 shrink-0" />,
  },
  COURT_ASSIGNED: {
    color: 'bg-navy-700/10 text-navy-800 dark:text-navy-200 border-navy-700/25',
    icon: <Scale className="w-3.5 h-3.5 shrink-0" />,
  },
  HEARING_SCHEDULED: {
    color: 'bg-[#168653]/12 text-[#168653] dark:text-indiaGreen-300 border-[#168653]/30',
    icon: <Clock className="w-3.5 h-3.5 shrink-0" />,
  },
  JUDGMENT_PENDING: {
    color: 'bg-saffron-500/15 text-saffron-800 dark:text-saffron-300 border-saffron-500/30',
    icon: <Scale className="w-3.5 h-3.5 shrink-0" />,
  },
  CLOSED: {
    color: 'bg-muted text-muted-foreground border-border',
    icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
  },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { t } = useTranslation();
  const normalized = (status || 'FILED').toUpperCase() as BackendCaseStatus;
  const config = STATUS_MAP[normalized] || STATUS_MAP.FILED;
  const label = t(`cases.${normalized}`, { defaultValue: normalized.replace(/_/g, ' ') });

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border whitespace-nowrap ${config.color}`}>
      {config.icon}
      <span>{label}</span>
    </span>
  );
};
