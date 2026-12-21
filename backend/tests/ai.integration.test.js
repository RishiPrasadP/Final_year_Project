import { spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import net from 'net';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-key-minimum-32-chars!!';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-minimum-32-chars!';
process.env.COOKIE_SECRET = 'test-cookie-secret-key-minimum-32-chars!!';
process.env.CLIENT_URL = 'http://localhost:3000';
process.env.MONGODB_DATABASE = 'nyayasetu_ai_test';
process.env.AI_SERVICE_INTERNAL_KEY = 'dev-internal-service-key-min-32-chars!!';

import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { env } from '../src/config/environment.js';

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

function waitForPort(port, timeoutMs = 15000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const sock = net.createConnection({ host: '127.0.0.1', port });
      sock.once('connect', () => {
        sock.destroy();
        resolve();
      });
      sock.once('error', () => {
        sock.destroy();
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timed out waiting for port ${port}`));
        } else {
          setTimeout(attempt, 150);
        }
      });
    };
    attempt();
  });
}

let mongodProc;
let uvicornProc;
let mongoDataDir;
let app;
let accessToken;
let fastapiPort;

beforeAll(async () => {
  const mongoPort = await getFreePort();
  mongoDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nyayasetu-ai-mongo-'));
  mongodProc = spawn(
    '/opt/homebrew/bin/mongod',
    ['--dbpath', mongoDataDir, '--port', String(mongoPort), '--bind_ip', '127.0.0.1', '--quiet'],
    { stdio: 'ignore' },
  );
  await waitForPort(mongoPort);
  await connectDatabase(`mongodb://127.0.0.1:${mongoPort}`);

  fastapiPort = await getFreePort();
  const aiServiceDir = path.resolve(process.cwd(), '../ai-service');
  const uvicornBin = path.join(aiServiceDir, '.venv/bin/uvicorn');
  uvicornProc = spawn(
    uvicornBin,
    ['app.main:app', '--host', '127.0.0.1', '--port', String(fastapiPort)],
    {
      cwd: aiServiceDir,
      env: {
        ...process.env,
        APP_ENV: 'test',
        INTERNAL_SERVICE_KEY: env.aiServiceInternalKey,
        AI_PROVIDER: 'unconfigured',
        AI_API_KEY: '',
      },
      stdio: 'ignore',
    },
  );
  await waitForPort(fastapiPort);

  env.aiServiceUrl = `http://127.0.0.1:${fastapiPort}`;
  app = createApp();

  await request(app).post('/api/v1/auth/register/client').send({
    name: 'AI Integration User',
    mobile: '+919877770001',
    email: 'ai.user@example.com',
    aadhaar_identifier: '987654321012',
    address: 'Bengaluru, KA',
    password: 'Password@123',
  });
  const loginRes = await request(app).post('/api/v1/auth/login').send({
    identifier: 'ai.user@example.com',
    password: 'Password@123',
  });
  accessToken = loginRes.body.data.tokens.access_token;
});

afterAll(async () => {
  if (uvicornProc) uvicornProc.kill('SIGTERM');
  await disconnectDatabase();
  if (mongodProc) mongodProc.kill('SIGTERM');
  if (mongoDataDir && fs.existsSync(mongoDataDir)) {
    fs.rmSync(mongoDataDir, { recursive: true, force: true });
  }
});

describe('NyayaSetu Express <-> FastAPI AI Integration Suite', () => {
  it('blocks unauthenticated requests to Express AI routes', async () => {
    const res = await request(app).post('/api/v1/ai/chat').send({ message: 'Explain Zero FIR' });
    expect(res.status).toBe(401);
  });

  it('connects to live FastAPI /health and /api/v1/legal-search over internal service auth', async () => {
    const statusRes = await request(app)
      .get('/api/v1/ai/status')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(statusRes.status).toBe(200);
    expect(statusRes.body.data.reachable).toBe(true);
    expect(statusRes.body.data.service).toBe('nyayasetu-fastapi-ai');
    expect(statusRes.body.data.provider_configured).toBe(false);

    const searchRes = await request(app)
      .post('/api/v1/ai/legal-search')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ query: 'Zero FIR BNSS 173', limit: 3 });
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.results.some((r) => r.section.includes('173'))).toBe(true);

    // Real FastAPI propagates 503 AI_PROVIDER_UNCONFIGURED when AI_API_KEY is unset
    const chatRes = await request(app)
      .post('/api/v1/ai/chat')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ message: 'What is Zero FIR?', language: 'en' });
    expect(chatRes.status).toBe(503);
    expect(chatRes.body.error_code).toBe('AI_PROVIDER_UNCONFIGURED');
  });

  it('handles chat conversation persistence, streaming, doc analysis/summary/generation/translation, and timeout/downtime', async () => {
    const stubServer = http.createServer(async (req, res) => {
      expect(req.headers['x-internal-service-key']).toBe(env.aiServiceInternalKey);

      if (req.url === '/api/v1/chat') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            response: 'BNSS Section 173 empowers police to register Zero FIRs.',
            citations: ['BNSS 2023 — Section 173'],
            retrieved_provisions: [],
            disclaimer: 'General legal information only.',
            language: 'en',
            model: 'gpt-4o-mini',
            provider: 'openai',
            uncertain: false,
          }),
        );
        return;
      }

      if (req.url === '/api/v1/chat/stream') {
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        res.write('data: {"type":"delta","content":"Article 21 protects "}\n\n');
        res.end('data: {"type":"done","response":"Article 21 protects life and liberty.","citations":["Constitution Art 21"],"disclaimer":"General legal information only."}\n\n');
        return;
      }

      if (req.url === '/api/v1/documents/analyze') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            filename: 'lease.txt',
            file_type: 'TXT',
            char_count: 120,
            word_count: 20,
            extracted_preview: 'Sample rent agreement',
            executive_summary: 'Residential lease summary.',
            important_clauses: [],
            parties_identified: ['Landlord', 'Tenant'],
            dates_and_deadlines: ['01 Feb 2026'],
            legal_terminology: [],
            potential_risks: [],
            disclaimer: 'Educational use only.',
            model: 'gpt-4o-mini',
            provider: 'openai',
          }),
        );
        return;
      }

      if (req.url === '/api/v1/documents/summarize') {
        await new Promise((r) => setTimeout(r, 150));
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            executive_summary: 'Concise summary.',
            important_legal_points: ['Point A'],
            obligations_and_responsibilities: [],
            deadlines_and_dates: [],
            important_clauses: [],
            plain_language_explanations: [],
            disclaimer: 'Educational use only.',
            model: 'gpt-4o-mini',
            provider: 'openai',
          }),
        );
        return;
      }

      if (req.url === '/api/v1/documents/generate') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            template_type: 'legal_notice',
            title: 'Statutory Legal Notice Draft',
            draft_text: 'LEGAL NOTICE DRAFT',
            review_checklist: ['Verify parties'],
            requires_lawyer_review: true,
            disclaimer: 'DRAFT REQUIRING LAWYER REVIEW',
            model: 'gpt-4o-mini',
            provider: 'openai',
          }),
        );
        return;
      }

      if (req.url === '/api/v1/translation/translate') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            source_language: 'en',
            target_language: 'hi',
            translated_text: 'भारतीय संविधान अनुच्छेद 21',
            key_legal_terms_notes: [],
            disclaimer: 'General legal information only.',
            model: 'gpt-4o-mini',
            provider: 'openai',
          }),
        );
        return;
      }

      res.writeHead(404);
      res.end();
    });

    await new Promise((resolve) => stubServer.listen(0, '127.0.0.1', resolve));
    const stubPort = stubServer.address().port;
    const savedUrl = env.aiServiceUrl;
    const savedTimeout = env.aiServiceTimeoutMs;
    env.aiServiceUrl = `http://127.0.0.1:${stubPort}`;

    try {
      // 1. Chat & MongoDB conversation persistence
      const chatRes = await request(app)
        .post('/api/v1/ai/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'Explain Zero FIR', language: 'en' });
      expect(chatRes.status).toBe(200);
      expect(chatRes.body.data.conversation_id).toBeTruthy();

      const convId = chatRes.body.data.conversation_id;
      const listRes = await request(app)
        .get('/api/v1/ai/conversations')
        .set('Authorization', `Bearer ${accessToken}`);
      expect(listRes.status).toBe(200);
      expect(listRes.body.data.some((c) => c.id === convId && c.messages.length === 2)).toBe(true);

      // 2. Streaming chat SSE proxy
      const streamRes = await request(app)
        .post('/api/v1/ai/chat/stream')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'What is Article 21?', conversation_id: convId, language: 'en' });
      expect(streamRes.status).toBe(200);
      expect(streamRes.text).toContain('Article 21 protects');

      // 3. Document analysis upload (TXT + unsupported executable rejected)
      const analyzeRes = await request(app)
        .post('/api/v1/ai/documents/analyze')
        .set('Authorization', `Bearer ${accessToken}`)
        .field('language', 'en')
        .attach('file', Buffer.from('Sample rent agreement dated 01 Feb 2026'), 'lease.txt');
      expect(analyzeRes.status).toBe(200);
      expect(analyzeRes.body.data.parties_identified).toContain('Landlord');

      const badUpload = await request(app)
        .post('/api/v1/ai/documents/analyze')
        .set('Authorization', `Bearer ${accessToken}`)
        .attach('file', Buffer.from('bad'), 'evil.exe');
      expect(badUpload.status).toBe(400);

      // 4. Document generation & translation
      const genRes = await request(app)
        .post('/api/v1/ai/documents/generate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          template_type: 'legal_notice',
          language: 'en',
          party_a: 'Arjun',
          subject: 'Pending invoice',
          facts: 'Invoice #102 overdue since 01 Jan 2026.',
          relief_or_terms: 'Pay INR 50,000 within 15 days.',
        });
      expect(genRes.status).toBe(200);
      expect(genRes.body.data.requires_lawyer_review).toBe(true);

      const trRes = await request(app)
        .post('/api/v1/ai/translate')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ text: 'Constitution Article 21', source_language: 'en', target_language: 'hi' });
      expect(trRes.status).toBe(200);
      expect(trRes.body.data.translated_text).toContain('अनुच्छेद');

      // 5. Timeout handling -> 504 AI_SERVICE_TIMEOUT
      env.aiServiceTimeoutMs = 30;
      const timeoutRes = await request(app)
        .post('/api/v1/ai/documents/summarize')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ text: 'A long legal document text exceeding thirty characters for summary test.', language: 'en' });
      expect(timeoutRes.status).toBe(504);
      expect(timeoutRes.body.error_code).toBe('AI_SERVICE_TIMEOUT');
      env.aiServiceTimeoutMs = savedTimeout;

      // 6. Delete conversation
      const delRes = await request(app)
        .delete(`/api/v1/ai/conversations/${convId}`)
        .set('Authorization', `Bearer ${accessToken}`);
      expect(delRes.status).toBe(200);

      // 7. FastAPI unreachable -> 503 AI_SERVICE_UNAVAILABLE
      await new Promise((r) => stubServer.close(r));
      const downRes = await request(app)
        .post('/api/v1/ai/chat')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ message: 'Hello?', language: 'en' });
      expect(downRes.status).toBe(503);
      expect(downRes.body.error_code).toBe('AI_SERVICE_UNAVAILABLE');
    } finally {
      env.aiServiceUrl = savedUrl;
      env.aiServiceTimeoutMs = savedTimeout;
      stubServer.close();
    }
  });
});
