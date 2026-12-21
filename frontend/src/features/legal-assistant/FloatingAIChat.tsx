'use client';

import React, { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Maximize2, X } from 'lucide-react';
import { AIChatInterface } from '@/features/legal-assistant/AIChatInterface';

export const FloatingAIChat: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  if (pathname === '/dashboard/ai-assistant' || pathname === '/dashboard/ai-studio') {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-40">
      <AnimatePresence mode="wait">
        {isOpen ? (
          <motion.div
            key="chat-panel"
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="w-[calc(100vw-2rem)] sm:w-[400px] h-[520px] max-h-[82dvh] shadow-elevated rounded-2xl relative"
          >
            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push('/dashboard/ai-assistant');
                }}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground transition-colors"
                title="Open full AI workspace"
                aria-label="Expand AI workspace"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-card border border-border text-muted-foreground hover:text-foreground transition-colors"
                title="Close assistant"
                aria-label="Close AI assistant"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <AIChatInterface compact />
          </motion.div>
        ) : (
          <motion.button
            key="chat-trigger"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.16 }}
            type="button"
            onClick={() => setIsOpen(true)}
            className="min-h-[48px] flex items-center gap-2 px-4 py-2.5 rounded-full bg-navy-900 text-white shadow-elevated hover:bg-navy-800 transition-colors border border-saffron-500/40"
            aria-label="Open NyayaSetu AI Assistant"
          >
            <Bot className="w-5 h-5 text-saffron-400" />
            <span className="font-semibold text-xs sm:text-sm">Ask NyayaSetu AI</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};
