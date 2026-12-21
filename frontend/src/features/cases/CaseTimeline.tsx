'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, Circle, Clock } from 'lucide-react';
import type { CaseTimelineItem } from '@/types';

interface CaseTimelineProps {
  timeline: CaseTimelineItem[];
  caseNumber: string;
}

export const CaseTimeline: React.FC<CaseTimelineProps> = ({ timeline, caseNumber }) => {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-h3 text-foreground">Case Progress Timeline</h3>
          <p className="text-xs text-muted-foreground font-mono">Docket: {caseNumber}</p>
        </div>
        <span className="text-xs px-2.5 py-1 rounded-full bg-[#168653]/10 text-[#168653] dark:text-indiaGreen-300 font-bold border border-[#168653]/25">
          {timeline.length} Stages
        </span>
      </div>

      {timeline.length === 0 ? (
        <p className="text-xs text-muted-foreground p-4 rounded-xl bg-muted/50 border border-border">
          No timeline entries recorded yet for this docket.
        </p>
      ) : (
        <div className="relative pl-6 space-y-5 before:absolute before:left-[15px] before:top-3 before:bottom-3 before:w-0.5 before:bg-border">
          {timeline.map((step, idx) => {
            const isLast = idx === timeline.length - 1;
            const formattedDate = step.date
              ? new Date(step.date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })
              : 'Pending';

            return (
              <motion.div
                key={`${step.title}-${idx}`}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.04 }}
                className="relative flex items-start gap-4"
              >
                <div
                  className={`absolute -left-[30px] top-1 p-1 rounded-full border-2 ${
                    step.completed
                      ? 'bg-[#168653] border-[#168653] text-white'
                      : isLast
                      ? 'bg-saffron-500 border-saffron-500 text-navy-950'
                      : 'bg-card border-border text-muted-foreground'
                  }`}
                >
                  {step.completed ? (
                    <CheckCircle className="w-3.5 h-3.5" />
                  ) : isLast ? (
                    <Clock className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                </div>

                <div className="flex-1 rounded-xl border border-border bg-background p-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1">
                    <h4 className="font-bold text-sm text-foreground">{step.title}</h4>
                    <span className="text-xs font-medium text-muted-foreground">{formattedDate}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};
