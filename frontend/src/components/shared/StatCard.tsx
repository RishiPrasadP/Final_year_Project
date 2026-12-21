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
    <div className="surface-card p-5 rounded-2xl transition-colors">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground truncate">
            {title}
          </p>
          <p className="text-2xl font-extrabold mt-1 text-foreground truncate">{value}</p>
          {(change || subtitle) && (
            <div className="flex flex-wrap items-center mt-2 gap-1.5 text-xs">
              {change && (
                <span
                  className={`font-semibold px-2 py-0.5 rounded-md ${
                    isPositive
                      ? 'bg-[#168653]/10 text-[#168653] dark:text-indiaGreen-300'
                      : 'bg-[#D99022]/15 text-[#9a630c] dark:text-saffron-300'
                  }`}
                >
                  {change}
                </span>
              )}
              {subtitle && <span className="text-muted-foreground">{subtitle}</span>}
            </div>
          )}
        </div>
        <div className="h-11 w-11 rounded-xl bg-muted text-navy-900 dark:text-saffron-400 flex items-center justify-center shrink-0">
          {icon}
        </div>
      </div>
    </div>
  );
};
