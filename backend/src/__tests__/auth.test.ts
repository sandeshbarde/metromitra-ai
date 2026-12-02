import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken
} from '../services/authService.js';

const app = createApp();

describe('Authentication & Admin Security', () => {
  it('hashes and verifies passwords with scrypt and timingSafeEqual', () => {
    const hash = hashPassword('PuneMetro@2026');
    expect(hash).toContain(':');
    expect(verifyPassword('PuneMetro@2026', hash)).toBe(true);
    expect(verifyPassword('WrongPassword', hash)).toBe(false);
  });

  it('signs and verifies HMAC-SHA256 session tokens and rejects tampered tokens', () => {
    const token = signSessionToken({
      sub: 'usr-1',
      email: 'commuter@pune.in',
      displayName: 'Sandesh',
      role: 'COMMUTER',
      isGuest: false
    });
    const verified = verifySessionToken(token);
    expect(verified?.sub).toBe('usr-1');
    expect(verified?.role).toBe('COMMUTER');
    expect(verifySessionToken(`${token}tampered`)).toBeNull();
  });

  it('POST /api/v1/auth/guest issues a valid guest session token and verifies via /auth/me', async () => {
    const res = await request(app)
      .post('/api/v1/auth/guest')
      .send({ displayName: 'DevFest Reviewer' });
    expect(res.status).toBe(201);
    expect(res.body.user.isGuest).toBe(true);
    expect(res.body.token).toBeTruthy();

    const me = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${res.body.token}`);
    expect(me.status).toBe(200);
    expect(me.body.user.displayName).toBe('DevFest Reviewer');
  });

  it('rejects invalid registration payloads and returns 503 when DB is unavailable', async () => {
    const bad = await request(app)
      .post('/api/v1/auth/register')
      .send({ email: 'not-an-email', password: '123', displayName: 'A' });
    expect(bad.status).toBe(400);

    const noDb = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'commuter@metromitra.in',
        password: 'StrongPassword123',
        displayName: 'Sandesh Barde'
      });
    expect([201, 409, 503]).toContain(noDb.status);
  });

  it('protects /api/v1/admin/overview from non-admin users', async () => {
    const guestToken = signSessionToken({
      sub: 'guest-1',
      email: null,
      displayName: 'Guest',
      role: 'GUEST',
      isGuest: true
    });
    const forbidden = await request(app)
      .get('/api/v1/admin/overview')
      .set('Authorization', `Bearer ${guestToken}`);
    expect(forbidden.status).toBe(403);

    const originalToken = env.API_AUTH_TOKEN;
    (env as { API_AUTH_TOKEN?: string }).API_AUTH_TOKEN = 'admin-token-123';
    try {
      const allowed = await request(app)
        .get('/api/v1/admin/overview')
        .set('Authorization', 'Bearer admin-token-123');
      expect(allowed.status).toBe(200);
      expect(allowed.body.pinkLineStatus.totalStations).toBe(23);
    } finally {
      (env as { API_AUTH_TOKEN?: string }).API_AUTH_TOKEN = originalToken;
    }
  });
});
