'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  Check,
  Copy,
  History,
  Languages,
  LogIn,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { apiClient, ApiError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import type { AIChatMessage, SupportedAiLanguage } from '@/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';

interface ChatThread {
  id: string;
  serverId?: string;
  title: string;
  language: SupportedAiLanguage;
  updatedAt: string;
  messages: AIChatMessage[];
}

const SUGGESTED_PROMPTS = [
  'What are the penalties under BNS Section 103?',
  'How does Zero FIR work under BNSS Section 173?',
  'Explain electronic evidence admissibility under BSA Section 63',
  'Outline key steps for filing a consumer complaint',
];

function createWelcomeMessage(id: string): AIChatMessage {
  return {
    id,
    sender: 'assistant',
    text: 'Namaste. Ask me about Indian statutory codes (BNS, BNSS, BSA 2023), Fundamental Rights, or procedural filing steps.',
    timestamp: 'Ready',
  };
}

function loadInitialThreads(storageKey: string): ChatThread[] {
  if (typeof window !== 'undefined') {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatThread[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return [
    {
      id: 'thread_initial',
      title: 'New Legal Inquiry',
      language: 'en',
      updatedAt: 'initial',
      messages: [createWelcomeMessage('msg_welcome_initial')],
    },
  ];
}

const ChatWorkspace: React.FC<{ storageKey: string; compact?: boolean }> = ({ storageKey, compact = false }) => {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const { isAuthenticated } = useAuthStore();
  const idCounterRef = useRef(1);

  const [threads, setThreads] = useState<ChatThread[]>(() => loadInitialThreads(storageKey));
  const [activeId, setActiveId] = useState<string>(() => threads[0]?.id || 'thread_initial');
  const [language, setLanguage] = useState<SupportedAiLanguage>(() => {
    const code = i18n.language?.slice(0, 2);
    return code === 'hi' || code === 'ta' ? code : 'en';
  });
  const [historyOpen, setHistoryOpen] = useState(false);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedbackMap, setFeedbackMap] = useState<Record<string, 'up' | 'down'>>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(threads));
    } catch {
      // ignore quota errors
    }
  }, [threads, storageKey]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const serverConversations = await apiClient.ai.listConversations();
        if (cancelled || serverConversations.length === 0) return;

        const mapped: ChatThread[] = serverConversations.map((conv) => ({
          id: `srv_${conv.id}`,
          serverId: conv.id,
          title: conv.title || 'Legal Inquiry',
          language: conv.language || 'en',
          updatedAt: conv.updated_at,
          messages:
            conv.messages.length > 0
              ? conv.messages.map((m, idx) => ({
                  id: `srv_msg_${conv.id}_${idx}`,
                  sender: m.role,
                  text: m.content,
                  citations: m.citations,
                  disclaimer: m.disclaimer,
                  uncertain: m.uncertain,
                  timestamp: m.created_at
                    ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    : 'Saved',
                }))
              : [createWelcomeMessage(`msg_welcome_${conv.id}`)],
        }));

        setThreads(mapped);
        setActiveId(mapped[0].id);
      } catch {
        // Keep local threads cleanly if offline or unauthorized
      }
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isAuthenticated]);

  const activeThread = threads.find((th) => th.id === activeId) || threads[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeThread.messages.length, isLoading]);

  const nextId = (prefix: string) => {
    idCounterRef.current += 1;
    return `${prefix}_${idCounterRef.current}`;
  };

  const handleNewThread = () => {
    const fresh: ChatThread = {
      id: nextId('thread'),
      title: 'New Legal Inquiry',
      language,
      updatedAt: new Date().toISOString(),
      messages: [createWelcomeMessage(nextId('msg_welcome'))],
    };
    setThreads((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setLastFailedText(null);
    setHistoryOpen(false);
  };

  const handleDeleteThread = async (thread: ChatThread) => {
    if (isAuthenticated && thread.serverId) {
      try {
        await apiClient.ai.deleteConversation(thread.serverId);
      } catch {
        toast({ title: 'Could not remove saved thread on server', variant: 'error' });
        return;
      }
    }

    setThreads((prev) => {
      const next = prev.filter((th) => th.id !== thread.id);
      if (next.length === 0) {
        const fresh: ChatThread = {
          id: nextId('thread'),
          title: 'New Legal Inquiry',
          language,
          updatedAt: new Date().toISOString(),
          messages: [createWelcomeMessage(nextId('msg_welcome'))],
        };
        setActiveId(fresh.id);
        return [fresh];
      }
      if (activeId === thread.id) {
        setActiveId(next[0].id);
      }
      return next;
    });
  };

  const handleCopy = async (msg: AIChatMessage) => {
    try {
      await navigator.clipboard.writeText(msg.text);
      setCopiedId(msg.id);
      toast({ title: t('common.copied'), variant: 'success' });
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast({ title: 'Copy failed', variant: 'error' });
    }
  };

  const handleSend = async (textToSend?: string) => {
    const text = (textToSend ?? inputText).trim();
    if (!text || isLoading) return;

    if (!isAuthenticated) {
      toast({
        title: 'Sign in required',
        description: 'Please sign in to chat with the NyayaSetu AI Legal Assistant.',
        variant: 'info',
      });
      return;
    }

    setLastFailedText(null);
    const userMsg: AIChatMessage = {
      id: nextId('msg_u'),
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const streamMsgId = nextId('msg_ai');
    const currentThreadId = activeThread.id;
    const serverConvId = activeThread.serverId;

    setThreads((prev) =>
      prev.map((th) =>
        th.id === currentThreadId
          ? {
              ...th,
              title: th.messages.length <= 1 ? text.slice(0, 42) : th.title,
              language,
              updatedAt: new Date().toISOString(),
              messages: [
                ...th.messages,
                userMsg,
                {
                  id: streamMsgId,
                  sender: 'assistant',
                  text: '',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ],
            }
          : th,
      ),
    );
    if (!textToSend) setInputText('');
    setIsLoading(true);

    try {
      const finalResp = await apiClient.ai.streamChat(
        {
          message: text,
          language,
          conversation_id: serverConvId,
        },
        {
          onConversationId: (convId) => {
            setThreads((prev) =>
              prev.map((th) => (th.id === currentThreadId ? { ...th, serverId: convId } : th)),
            );
          },
          onMeta: (meta) => {
            setThreads((prev) =>
              prev.map((th) =>
                th.id === currentThreadId
                  ? {
                      ...th,
                      messages: th.messages.map((m) =>
                        m.id === streamMsgId
                          ? { ...m, citations: meta.citations, disclaimer: meta.disclaimer }
                          : m,
                      ),
                    }
                  : th,
              ),
            );
          },
          onDelta: (chunk) => {
            setThreads((prev) =>
              prev.map((th) =>
                th.id === currentThreadId
                  ? {
                      ...th,
                      messages: th.messages.map((m) =>
                        m.id === streamMsgId ? { ...m, text: `${m.text}${chunk}` } : m,
                      ),
                    }
                  : th,
              ),
            );
          },
        },
      );

      setThreads((prev) =>
        prev.map((th) =>
          th.id === currentThreadId
            ? {
                ...th,
                serverId: finalResp.conversation_id || th.serverId,
                updatedAt: new Date().toISOString(),
                messages: th.messages.map((m) =>
                  m.id === streamMsgId
                    ? {
                        ...m,
                        text: finalResp.response || m.text,
                        citations: finalResp.citations,
                        disclaimer: finalResp.disclaimer,
                      }
                    : m,
                ),
              }
            : th,
        ),
      );
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Unable to reach the AI Legal Assistant right now. Please try again.';
      setLastFailedText(text);
      setThreads((prev) =>
        prev.map((th) =>
          th.id === currentThreadId
            ? {
                ...th,
                messages: th.messages.map((m) =>
                  m.id === streamMsgId ? { ...m, text: msg, error: true } : m,
                ),
              }
            : th,
        ),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-full surface-card rounded-2xl overflow-hidden relative">
      {!compact && (
        <aside className="hidden md:flex flex-col w-64 border-r border-border bg-muted/30 shrink-0">
          <div className="p-3 border-b border-border">
            <Button type="button" variant="default" size="sm" className="w-full" onClick={handleNewThread}>
              <MessageSquarePlus className="w-4 h-4" />
              <span>{t('ai.newChat')}</span>
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              {t('ai.history')}
            </p>
            {threads.map((th) => (
              <div
                key={th.id}
                className={`group flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs transition-colors ${
                  th.id === activeThread.id
                    ? 'bg-navy-900 text-white dark:bg-saffron-500 dark:text-navy-950 font-semibold'
                    : 'hover:bg-muted text-foreground'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(th.id)}
                  className="flex-1 text-left truncate min-h-[32px]"
                >
                  {th.title}
                </button>
                <button
                  type="button"
                  aria-label={`Delete conversation ${th.title}`}
                  onClick={() => void handleDeleteThread(th)}
                  className="p-1.5 rounded-lg opacity-75 hover:opacity-100 hover:bg-black/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </aside>
      )}

      {!compact && historyOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Conversation history">
          <div className="fixed inset-0 bg-navy-950/60" onClick={() => setHistoryOpen(false)} />
          <div className="fixed top-0 left-0 bottom-0 w-72 bg-card border-r border-border p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-border pb-2">
              <span className="font-bold text-sm">{t('ai.history')}</span>
              <button
                type="button"
                aria-label="Close history"
                onClick={() => setHistoryOpen(false)}
                className="h-10 w-10 inline-flex items-center justify-center rounded-lg hover:bg-muted"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <Button type="button" variant="default" size="sm" onClick={handleNewThread}>
              <MessageSquarePlus className="w-4 h-4" />
              <span>{t('ai.newChat')}</span>
            </Button>
            <div className="flex-1 overflow-y-auto space-y-1">
              {threads.map((th) => (
                <div key={th.id} className="flex items-center gap-1 rounded-xl border border-border px-2.5 py-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveId(th.id);
                      setHistoryOpen(false);
                    }}
                    className="flex-1 text-left truncate min-h-[36px] font-medium"
                  >
                    {th.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${th.title}`}
                    onClick={() => void handleDeleteThread(th)}
                    className="p-2 text-muted-foreground hover:text-[#D64545]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <div className="px-4 py-3 border-b border-border bg-muted/30 flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            {!compact && (
              <button
                type="button"
                onClick={() => setHistoryOpen(true)}
                aria-label="Open conversation history"
                className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card shrink-0"
              >
                <History className="w-4 h-4" />
              </button>
            )}
            <div className="h-9 w-9 rounded-xl bg-navy-900 text-saffron-500 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="font-bold text-sm text-foreground truncate">{t('ai.widgetTitle')}</h2>
              <p className="text-[11px] text-muted-foreground truncate">
                BNS · BNSS · BSA 2023 Statutory Guidance
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="ai-chat-language" className="sr-only">
              Response Language
            </label>
            <div className="inline-flex items-center gap-1 px-2 py-1 rounded-xl border border-border bg-card text-xs">
              <Languages className="w-3.5 h-3.5 text-saffron-500" />
              <select
                id="ai-chat-language"
                aria-label="AI Response Language"
                value={language}
                onChange={(e) => setLanguage(e.target.value as SupportedAiLanguage)}
                className="bg-transparent font-semibold text-foreground outline-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="ta">தமிழ் (Tamil)</option>
              </select>
            </div>

            {compact ? (
              <button
                type="button"
                onClick={handleNewThread}
                className="px-2.5 py-1.5 rounded-lg border border-border text-xs font-medium hover:bg-muted mr-20"
              >
                New
              </button>
            ) : (
              <Button type="button" variant="outline" size="sm" onClick={handleNewThread} className="md:hidden">
                <MessageSquarePlus className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        {!isAuthenticated && (
          <div className="px-4 py-2.5 bg-saffron-500/10 border-b border-saffron-500/20 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-medium text-foreground">
              Sign in to start a conversation and save your legal chat history.
            </span>
            <Button asChild size="sm" variant="default">
              <Link href="/login">
                <LogIn className="w-3.5 h-3.5" />
                <span>{t('nav.login')}</span>
              </Link>
            </Button>
          </div>
        )}

        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {activeThread.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.sender === 'user' ? 'flex-row-reverse' : ''}`}
            >
              <div
                className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                  msg.sender === 'user'
                    ? 'bg-navy-900 text-white'
                    : msg.error
                    ? 'bg-[#D64545]/15 text-[#D64545]'
                    : 'bg-muted text-saffron-600 dark:text-saffron-400'
                }`}
              >
                {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div className="max-w-[85%] sm:max-w-[78%] space-y-1.5">
                <div
                  className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-navy-900 text-white rounded-tr-sm'
                      : msg.error
                      ? 'bg-[#D64545]/10 text-[#D64545] border border-[#D64545]/30 rounded-tl-sm'
                      : 'bg-muted/50 text-foreground border border-border rounded-tl-sm'
                  }`}
                >
                  <div className="whitespace-pre-line">{msg.text || (isLoading ? 'Thinking...' : '')}</div>

                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-border/60">
                      <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5 flex items-center">
                        <BookOpen className="w-3 h-3 mr-1" /> Source References
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.citations.map((cite, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 rounded-md bg-[#138A52]/10 text-[#138A52] dark:text-indiaGreen-300 text-xs font-semibold border border-[#138A52]/20"
                          >
                            {cite}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.disclaimer && (
                    <p className="mt-2 text-[11px] text-muted-foreground italic">{msg.disclaimer}</p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 px-1">
                  <span className="text-[11px] text-muted-foreground">{msg.timestamp}</span>
                  {msg.sender === 'assistant' && !msg.error && msg.text && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleCopy(msg)}
                        aria-label="Copy AI response"
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted text-xs inline-flex items-center gap-1"
                      >
                        {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-[#168653]" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeedbackMap((prev) => ({ ...prev, [msg.id]: 'up' }))}
                        aria-label="Helpful response"
                        className={`p-1.5 rounded-lg hover:bg-muted ${
                          feedbackMap[msg.id] === 'up' ? 'text-[#168653]' : 'text-muted-foreground'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFeedbackMap((prev) => ({ ...prev, [msg.id]: 'down' }))}
                        aria-label="Unhelpful response"
                        className={`p-1.5 rounded-lg hover:bg-muted ${
                          feedbackMap[msg.id] === 'down' ? 'text-[#D64545]' : 'text-muted-foreground'
                        }`}
                      >
                        <ThumbsDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {activeThread.messages.length === 1 && (
            <div className="pt-2 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Suggested Prompts
              </p>
              <div className="flex flex-wrap gap-2">
                {SUGGESTED_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void handleSend(prompt)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-medium bg-muted text-foreground hover:bg-saffron-500/10 border border-border transition-colors flex items-center gap-1.5 text-left"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-saffron-500 shrink-0" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {lastFailedText && (
            <div className="p-3 rounded-xl bg-[#D64545]/10 border border-[#D64545]/25 flex items-center justify-between gap-2 text-xs">
              <span className="flex items-center gap-1.5 text-[#D64545]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Request failed. Retry your last prompt?</span>
              </span>
              <Button type="button" size="sm" variant="outline" onClick={() => void handleSend(lastFailedText)}>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t('common.retry')}</span>
              </Button>
            </div>
          )}

          {isLoading && (
            <div className="flex items-center gap-2.5 text-xs text-muted-foreground">
              <div className="h-8 w-8 rounded-lg bg-muted flex items-center justify-center">
                <Bot className="w-4 h-4 text-saffron-500" />
              </div>
              <div className="px-3.5 py-2.5 rounded-xl bg-muted border border-border flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indiaGreen-600 animate-ping" />
                <span>Preparing response...</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-3 border-t border-border bg-card space-y-2">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              aria-label="Ask a legal question"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={t('ai.placeholder')}
              disabled={isLoading}
              className="flex-1 min-h-[44px] bg-background px-3.5 py-2 rounded-xl text-sm outline-none border border-input text-foreground placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            <Button type="submit" variant="default" size="icon" disabled={!inputText.trim() || isLoading} aria-label="Send message">
              <Send className="w-4 h-4" />
            </Button>
          </form>
          <p className="text-[11px] text-muted-foreground text-center">{t('ai.disclaimer')}</p>
        </div>
      </div>
    </div>
  );
};

export const AIChatInterface: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { user } = useAuthStore();
  const storageKey = `nyayasetu_ai_threads_${user?.id || 'guest'}`;
  return <ChatWorkspace key={storageKey} storageKey={storageKey} compact={compact} />;
};
