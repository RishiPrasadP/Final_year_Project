'use client';

import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Info, Mail, Phone, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';

export default function ContactPage() {
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Platform Support');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !email.includes('@') || message.trim().length < 10) {
      setError('Please enter your name, a valid email address, and a message of at least 10 characters.');
      return;
    }
    setSubmitted(true);
    toast({
      title: 'Inquiry Prepared',
      description: 'Copy or email your inquiry details — backend /contact API is not yet configured.',
      variant: 'info',
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="space-y-2 max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
          Support &amp; Inquiries
        </span>
        <h1 className="text-h1 text-foreground">Contact NyayaSetu</h1>
        <p className="text-body text-muted-foreground">
          Questions about platform features, accessibility, or API integration? Reach out or consult national legal aid helplines below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-2 surface-card rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="p-3.5 rounded-xl bg-muted/70 border border-border text-xs text-muted-foreground flex items-start gap-2">
            <Info className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
            <span>
              Note: NyayaSetu is an independent legal technology platform. The current FastAPI backend does not expose a `/contact` endpoint; submitting prepares a local summary you can copy or send directly.
            </span>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-xl bg-[#D64545]/10 border border-[#D64545]/30 text-[#D64545] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {submitted && (
            <div role="status" className="p-3.5 rounded-xl bg-[#168653]/10 border border-[#168653]/30 text-[#168653] dark:text-indiaGreen-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Your support inquiry summary has been prepared locally for {email}.</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="contact-name">Full Name</Label>
              <Input
                id="contact-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-email">Email Address</Label>
              <Input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-topic">Topic</Label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-input bg-background text-sm"
            >
              <option value="Platform Support">Platform Support</option>
              <option value="Accessibility Feedback">Accessibility Feedback</option>
              <option value="Legal Resource Suggestion">Legal Resource Suggestion</option>
              <option value="Technical / API Inquiry">Technical / API Inquiry</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact-msg">Message</Label>
            <Textarea
              id="contact-msg"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe how we can assist..."
            />
          </div>

          <Button type="submit" variant="default">
            <Send className="w-4 h-4" />
            <span>Prepare Support Inquiry</span>
          </Button>
        </form>

        <div className="space-y-5">
          <div className="surface-card rounded-2xl p-6 space-y-4">
            <h2 className="text-h3 text-foreground">Direct Channels</h2>
            <div className="space-y-3 text-xs text-muted-foreground">
              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground">Support Email</p>
                  <p>support@nyayasetu.example</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#138A52] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground">Public Legal Aid (NALSA)</p>
                  <p>Toll-free: 15100 · Cyber Crime: 1930</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
