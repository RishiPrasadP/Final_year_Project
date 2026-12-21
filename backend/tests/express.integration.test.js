import { spawn } from 'child_process';
import fs from 'fs';
import net from 'net';
import os from 'os';
import path from 'path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET = 'test-access-secret-key-minimum-32-chars!!';
process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-key-minimum-32-chars!';
process.env.COOKIE_SECRET = 'test-cookie-secret-key-minimum-32-chars!!';
process.env.CLIENT_URL = 'http://localhost:3000';
process.env.MONGODB_DATABASE = 'nyayasetu_test';

import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { User } from '../src/models/User.js';
import { emailService } from '../src/services/email.service.js';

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
      const sock = net.createConnection({ port, host: '127.0.0.1' });
      sock.once('connect', () => {
        sock.destroy();
        resolve();
      });
      sock.once('error', () => {
        sock.destroy();
        if (Date.now() - start > timeoutMs) {
          reject(new Error('Timed out waiting for mongod'));
        } else {
          setTimeout(attempt, 150);
        }
      });
    };
    attempt();
  });
}

let mongodProc;
let mongoDataDir;
let app;

let clientToken;
let clientRefreshToken;
let clientId;
let otherClientToken;
let lawyerToken;
let lawyerProfileId;
let lawyerUserId;
let adminToken;
let createdCaseId;
let uploadedDocId;
let consultationId;
let notificationId;

beforeAll(async () => {
  const port = await getFreePort();
  mongoDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'nyayasetu-mongo-'));
  mongodProc = spawn(
    '/opt/homebrew/bin/mongod',
    ['--dbpath', mongoDataDir, '--port', String(port), '--bind_ip', '127.0.0.1', '--quiet'],
    { stdio: 'ignore' },
  );
  await waitForPort(port);

  await connectDatabase(`mongodb://127.0.0.1:${port}`);
  app = createApp();
});

afterAll(async () => {
  await disconnectDatabase();
  if (mongodProc) {
    mongodProc.kill('SIGTERM');
  }
  if (mongoDataDir && fs.existsSync(mongoDataDir)) {
    fs.rmSync(mongoDataDir, { recursive: true, force: true });
  }
});

describe('NyayaSetu Express.js Backend Integration Suite', () => {
  it('returns 200 healthy status when MongoDB is connected', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database).toBe('connected');
  });

  it('registers client, blocks duplicate email, and blocks admin self-registration', async () => {
    const clientRes = await request(app).post('/api/v1/auth/register/client').send({
      name: 'Asha Citizen',
      mobile: '+919800000001',
      email: 'asha@example.com',
      aadhaar_identifier: '123456789012',
      address: 'Chennai, TN',
      password: 'Password@123',
    });
    expect(clientRes.status).toBe(201);
    expect(clientRes.body.data.password_hash).toBeUndefined();
    expect(clientRes.body.data.aadhaar_masked).toBe('XXXX-XXXX-9012');
    clientId = clientRes.body.data.id;

    const otherRes = await request(app).post('/api/v1/auth/register/client').send({
      name: 'Vikram Other',
      mobile: '+919800000002',
      email: 'vikram@example.com',
      aadhaar_identifier: '987654321098',
      address: 'Bengaluru, KA',
      password: 'Password@123',
    });
    expect(otherRes.status).toBe(201);

    const dupRes = await request(app).post('/api/v1/auth/register/client').send({
      name: 'Duplicate',
      mobile: '+919800000001',
      email: 'asha@example.com',
      aadhaar_identifier: '1234',
      address: 'Delhi',
      password: 'Password@123',
    });
    expect(dupRes.status).toBe(409);

    const adminSelfReg = await request(app).post('/api/v1/auth/register').send({
      name: 'Attacker',
      mobile: '+919800000099',
      email: 'attacker@example.com',
      password: 'Password@123',
      role: 'admin',
    });
    expect(adminSelfReg.status).toBe(400);
  });

  it('registers lawyer and creates unverified lawyer profile', async () => {
    const res = await request(app).post('/api/v1/auth/register/lawyer').send({
      name: 'Adv. Meera Iyer',
      bar_council_id: 'TN/2018/5512',
      practice_area: 'Constitutional Law',
      experience_years: 8,
      court: 'Madras High Court',
      mobile: '+919800000003',
      email: 'meera.adv@example.com',
      password: 'Password@123',
    });
    expect(res.status).toBe(201);
    expect(res.body.data.role).toBe('lawyer');
    lawyerUserId = res.body.data.id;
  });

  it('logs in users, rejects wrong password, and rotates refresh tokens', async () => {
    const badLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: 'asha@example.com',
      password: 'WrongPassword!',
    });
    expect(badLogin.status).toBe(401);

    const loginRes = await request(app).post('/api/v1/auth/login').send({
      identifier: 'asha@example.com',
      password: 'Password@123',
    });
    expect(loginRes.status).toBe(200);
    clientToken = loginRes.body.data.tokens.access_token;
    clientRefreshToken = loginRes.body.data.tokens.refresh_token;

    const otherLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: 'vikram@example.com',
      password: 'Password@123',
    });
    otherClientToken = otherLogin.body.data.tokens.access_token;

    const lawyerLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: 'meera.adv@example.com',
      password: 'Password@123',
    });
    lawyerToken = lawyerLogin.body.data.tokens.access_token;

    // Seed an admin directly in DB (never via self-registration)
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@example.com',
      mobile: '+919800000000',
      role: 'admin',
      password_hash: (await User.findOne({ email: 'asha@example.com' }).select('+password_hash')).password_hash,
    });
    expect(adminUser.role).toBe('admin');
    const adminLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: 'admin@example.com',
      password: 'Password@123',
    });
    adminToken = adminLogin.body.data.tokens.access_token;

    const refreshRes = await request(app).post('/api/v1/auth/refresh').send({
      refresh_token: clientRefreshToken,
    });
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.data.access_token).toBeTruthy();

    // Reusing old refresh token must fail
    const replayRes = await request(app).post('/api/v1/auth/refresh').send({
      refresh_token: clientRefreshToken,
    });
    expect(replayRes.status).toBe(401);

    clientToken = refreshRes.body.data.access_token;
    clientRefreshToken = refreshRes.body.data.tokens?.refresh_token || refreshRes.body.data.refresh_token;
  });

  it('requires real email provider for OTP and supports OTP verification + password reset when email delivery succeeds', async () => {
    // Without EMAIL_PROVIDER configured, returns 503 rather than faking OTP
    const unconfigured = await request(app).post('/api/v1/auth/request-otp').send({
      identifier: 'asha@example.com',
      purpose: 'email_verification',
    });
    expect(unconfigured.status).toBe(503);

    let capturedCode = '';
    const spy = vi.spyOn(emailService, 'sendEmail').mockImplementation(async ({ text }) => {
      const match = text.match(/(\d{6})/);
      if (match) capturedCode = match[1];
    });

    const otpReq = await request(app).post('/api/v1/auth/request-otp').send({
      identifier: 'asha@example.com',
      purpose: 'email_verification',
    });
    expect(otpReq.status).toBe(200);
    expect(capturedCode).toMatch(/^\d{6}$/);

    const verifyEmail = await request(app).post('/api/v1/auth/verify-email').send({
      identifier: 'asha@example.com',
      otp: capturedCode,
    });
    expect(verifyEmail.status).toBe(200);
    expect(verifyEmail.body.data.email_verified).toBe(true);

    // Forgot & reset password flow
    const fpReq = await request(app).post('/api/v1/auth/forgot-password').send({
      identifier: 'asha@example.com',
    });
    expect(fpReq.status).toBe(200);

    const resetRes = await request(app).post('/api/v1/auth/reset-password').send({
      identifier: 'asha@example.com',
      otp: capturedCode,
      new_password: 'NewPassword@123',
    });
    expect(resetRes.status).toBe(200);

    const newLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: 'asha@example.com',
      password: 'NewPassword@123',
    });
    expect(newLogin.status).toBe(200);
    clientToken = newLogin.body.data.tokens.access_token;
    spy.mockRestore();
  });

  it('handles user profile, password update, and rejects unauthorized access', async () => {
    const unauth = await request(app).get('/api/v1/users/profile');
    expect(unauth.status).toBe(401);

    const updateProf = await request(app)
      .patch('/api/v1/users/profile')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ name: 'Asha Updated', preferences: { language: 'ta' } });
    expect(updateProf.status).toBe(200);
    expect(updateProf.body.data.name).toBe('Asha Updated');
    expect(updateProf.body.data.preferences.language).toBe('ta');

    // Update password back cleanly
    const pwChange = await request(app)
      .patch('/api/v1/users/password')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({ current_password: 'NewPassword@123', new_password: 'Password@456' });
    expect(pwChange.status).toBe(200);

    // Revoked token after password change cannot be reused
    const afterChange = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(afterChange.status).toBe(401);

    const reLogin = await request(app).post('/api/v1/auth/login').send({
      identifier: 'asha@example.com',
      password: 'Password@456',
    });
    clientToken = reLogin.body.data.tokens.access_token;
  });

  it('enforces case CRUD ownership, authorization, and timeline updates', async () => {
    const createRes = await request(app)
      .post('/api/v1/cases')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        title: 'Property Boundary Injunction',
        category: 'Civil',
        description: 'Seeking injunction against unlawful encroachment.',
        court: 'City Civil Court',
        state: 'Tamil Nadu',
        district: 'Chennai',
        lawyer_id: lawyerUserId,
      });
    expect(createRes.status).toBe(201);
    createdCaseId = createRes.body.data.id;

    // Cross-user access must be blocked
    const forbidden = await request(app)
      .get(`/api/v1/cases/${createdCaseId}`)
      .set('Authorization', `Bearer ${otherClientToken}`);
    expect(forbidden.status).toBe(403);

    // Assigned lawyer can update status & timeline
    const patchRes = await request(app)
      .patch(`/api/v1/cases/${createdCaseId}`)
      .set('Authorization', `Bearer ${lawyerToken}`)
      .send({ status: 'HEARING_SCHEDULED', note: 'First hearing scheduled' });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe('HEARING_SCHEDULED');
    expect(patchRes.body.data.timeline.length).toBeGreaterThanOrEqual(2);
  });

  it('validates document magic bytes, streams authorized downloads, and blocks unauthorized access', async () => {
    // Reject spoofed PDF
    const badFile = await request(app)
      .post('/api/v1/documents/upload')
      .set('Authorization', `Bearer ${clientToken}`)
      .attach('file', Buffer.from('not-a-real-pdf'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });
    expect(badFile.status).toBe(400);

    // Accept valid PDF header
    const validPdf = Buffer.from('%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF');
    const uploadRes = await request(app)
      .post(`/api/v1/documents/upload?case_id=${createdCaseId}`)
      .set('Authorization', `Bearer ${clientToken}`)
      .field('category', 'Evidence')
      .attach('file', validPdf, { filename: 'evidence.pdf', contentType: 'application/pdf' });
    expect(uploadRes.status).toBe(201);
    uploadedDocId = uploadRes.body.data.id;
    expect(uploadRes.body.data.storage_key).toBeUndefined();

    // Unauthorized user blocked
    const otherDownload = await request(app)
      .get(`/api/v1/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${otherClientToken}`);
    expect(otherDownload.status).toBe(403);

    // Authorized owner downloads binary stream
    const ownerDownload = await request(app)
      .get(`/api/v1/documents/${uploadedDocId}/download`)
      .set('Authorization', `Bearer ${clientToken}`);
    expect(ownerDownload.status).toBe(200);
    expect(ownerDownload.headers['content-disposition']).toContain('evidence.pdf');
  });

  it('handles lawyer onboarding, admin verification, and consultation conflict prevention', async () => {
    const onboard = await request(app)
      .post('/api/v1/lawyers/onboard')
      .set('Authorization', `Bearer ${lawyerToken}`)
      .send({
        bar_council_id: 'TN/2018/5512',
        specialization: ['Constitutional Law', 'Civil Litigation'],
        experience_years: 8,
        court: 'Madras High Court',
        location: 'Chennai',
        consultation_fee: 1500,
        available_slots: ['2026-12-20 11:00 IST'],
      });
    expect(onboard.status).toBe(200);
    expect(onboard.body.data.verified).toBe(false);
    lawyerProfileId = onboard.body.data.id;

    // Non-admin cannot verify
    const nonAdminVerify = await request(app)
      .patch(`/api/v1/lawyers/${lawyerProfileId}/verify`)
      .set('Authorization', `Bearer ${lawyerToken}`)
      .send({ verified: true });
    expect(nonAdminVerify.status).toBe(403);

    const adminVerify = await request(app)
      .patch(`/api/v1/lawyers/${lawyerProfileId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ verified: true });
    expect(adminVerify.status).toBe(200);
    expect(adminVerify.body.data.verified).toBe(true);

    // Book consultation
    const bookRes = await request(app)
      .post('/api/v1/consultations')
      .set('Authorization', `Bearer ${clientToken}`)
      .send({
        lawyer_id: lawyerProfileId,
        case_id: createdCaseId,
        requested_slot: '2026-12-20 11:00 IST',
        message: 'Review boundary documents',
      });
    expect(bookRes.status).toBe(201);
    consultationId = bookRes.body.data.id;

    // Duplicate/conflicting slot must fail with 409
    const conflictRes = await request(app)
      .post('/api/v1/consultations')
      .set('Authorization', `Bearer ${otherClientToken}`)
      .send({
        lawyer_id: lawyerProfileId,
        requested_slot: '2026-12-20 11:00 IST',
      });
    expect(conflictRes.status).toBe(409);

    const confirmRes = await request(app)
      .patch(`/api/v1/consultations/${consultationId}`)
      .set('Authorization', `Bearer ${lawyerToken}`)
      .send({ status: 'CONFIRMED' });
    expect(confirmRes.status).toBe(200);
    expect(confirmRes.body.data.status).toBe('CONFIRMED');
  });

  it('fetches notifications, marks read, and returns real dashboard aggregations', async () => {
    const notifList = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(notifList.status).toBe(200);
    expect(notifList.body.data.length).toBeGreaterThanOrEqual(1);
    notificationId = notifList.body.data[0].id;

    const markOne = await request(app)
      .patch(`/api/v1/notifications/${notificationId}/read`)
      .set('Authorization', `Bearer ${clientToken}`);
    expect(markOne.status).toBe(200);
    expect(markOne.body.data.read).toBe(true);

    const markAll = await request(app)
      .patch('/api/v1/notifications/read-all')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(markAll.status).toBe(200);

    const summary = await request(app)
      .get('/api/v1/dashboard/summary')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(summary.status).toBe(200);
    expect(summary.body.data.total_cases).toBe(1);
    expect(summary.body.data.active_cases).toBe(1);
    expect(summary.body.data.recent_documents.length).toBe(1);

    const activity = await request(app)
      .get('/api/v1/dashboard/activity')
      .set('Authorization', `Bearer ${clientToken}`);
    expect(activity.status).toBe(200);
    expect(activity.body.data.length).toBeGreaterThan(0);
  });

  it('sanitizes NoSQL injection operators and returns 503 on database failure', async () => {
    const nosqlAttempt = await request(app).post('/api/v1/auth/login').send({
      identifier: { $ne: null },
      password: 'Password@456',
    });
    expect(nosqlAttempt.status).toBe(400);

    await disconnectDatabase();
    const degradedHealth = await request(app).get('/health');
    expect(degradedHealth.status).toBe(503);
    expect(degradedHealth.body.data.status).toBe('degraded');
  });
});
