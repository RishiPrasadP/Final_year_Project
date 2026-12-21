'use client';

import React from 'react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon: React.ReactNode;
  subtitle?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  isPositive = true,
  icon,
  subtitle,
}) => {
  return (
    <div className="surface-card-interactive p-5 rounded-2xl">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
            {title}
          </p>
          <p className="text-2xl sm:text-[1.75rem] font-extrabold tracking-tight mt-1.5 text-foreground tabular-nums truncate">
            {value}
          </p>
          {(change || subtitle) && (
            <div className="flex flex-wrap items-center mt-2 gap-1.5 text-xs">
              {change && (
                <span
                  className={`font-semibold px-2 py-0.5 rounded-md ${
                    isPositive
                      ? 'bg-indiaGreen-600/10 text-indiaGreen-700 dark:text-indiaGreen-300'
                      : 'bg-saffron-500/15 text-saffron-800 dark:text-saffron-300'
                  }`}
                >
                  {change}
                </span>
              )}
              {subtitle && <span className="text-muted-foreground">{subtitle}</span>}
            </div>
          )}
        </div>
        <div className="h-11 w-11 rounded-xl bg-navy-50 dark:bg-navy-800/80 text-navy-900 dark:text-saffron-400 border border-border flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
    </div>
  );
};
