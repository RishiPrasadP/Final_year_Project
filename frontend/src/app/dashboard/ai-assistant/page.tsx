'use client';

import React from 'react';
import { AuthGuard } from '@/features/auth/AuthGuard';
import { AIChatInterface } from '@/features/legal-assistant/AIChatInterface';

export default function AIAssistantPage() {
  return (
    <AuthGuard title="NyayaSetu AI Legal Assistant">
      <div className="h-[calc(100dvh-8rem)] min-h-[520px] max-w-6xl mx-auto">
        <AIChatInterface />
      </div>
    </AuthGuard>
  );
}
