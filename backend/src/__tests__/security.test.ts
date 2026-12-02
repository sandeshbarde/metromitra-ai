import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../app.js';
import { env } from '../config/env.js';

describe('Backend Security & Auth Controls (Part 15.G)', () => {
  it('enforces Bearer token when API_AUTH_TOKEN is configured and rejects invalid tokens', async () => {
    const originalToken = env.API_AUTH_TOKEN;
    (env as { API_AUTH_TOKEN?: string }).API_AUTH_TOKEN = 'super-secret-token';
    try {
      const app = createApp();
      const unauth = await request(app).get('/api/v1/user/preferences');
      expect(unauth.status).toBe(401);

      const wrongToken = await request(app)
        .get('/api/v1/user/preferences')
        .set('Authorization', 'Bearer wrong');
      expect(wrongToken.status).toBe(401);

      const validHeader = await request(app)
        .get('/api/v1/user/preferences')
        .set('Authorization', 'Bearer super-secret-token');
      expect([200, 503]).toContain(validHeader.status);
    } finally {
      (env as { API_AUTH_TOKEN?: string }).API_AUTH_TOKEN = originalToken;
    }
  });

  it('enforces strict auth rate limiting on /api/v1/auth/login', async () => {
    const limitedApp = createApp({ authRateLimitMaxOverride: 2 });
    await request(limitedApp).post('/api/v1/auth/login').send({ email: 'a@b.com', password: '123' });
    await request(limitedApp).post('/api/v1/auth/login').send({ email: 'a@b.com', password: '123' });
    const res3 = await request(limitedApp)
      .post('/api/v1/auth/login')
      .send({ email: 'a@b.com', password: '123' });
    expect(res3.status).toBe(429);
    expect(res3.body.error).toBe('AUTH_RATE_LIMIT_EXCEEDED');
  });

  it('rejects disallowed CORS origins in production mode', async () => {
    const originalEnv = env.NODE_ENV;
    (env as { NODE_ENV: string }).NODE_ENV = 'production';
    try {
      const app = createApp();
      const res = await request(app)
        .get('/api/v1/health')
        .set('Origin', 'https://evil-attacker.example.com');
      expect(res.status).toBe(403);
      expect(res.body.error).toBe('CORS_FORBIDDEN');
    } finally {
      (env as { NODE_ENV: string }).NODE_ENV = originalEnv;
    }
  });

  it('sets security headers via Helmet', async () => {
    const app = createApp();
    const res = await request(app).get('/api/v1/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBeDefined();
  });

  it('returns 503 gracefully on user history & saved routes when DB is disconnected', async () => {
    const app = createApp();
    const guest = await request(app).post('/api/v1/auth/guest').send({});
    const hist = await request(app)
      .get('/api/v1/user/history')
      .set('Authorization', `Bearer ${guest.body.token}`);
    expect([200, 503]).toContain(hist.status);

    const saved = await request(app)
      .post('/api/v1/user/saved-routes')
      .set('Authorization', `Bearer ${guest.body.token}`)
      .send({
        label: 'Work',
        originStationId: 'PMR-01',
        destinationStationId: 'PMR-23',
        preference: 'fastest'
      });
    expect([201, 503]).toContain(saved.status);
  });

  it('does not leak internal stack traces on malformed JSON body', async () => {
    const app = createApp();
    const res = await request(app)
      .post('/api/v1/journey/plan')
      .set('Content-Type', 'application/json')
      .send('{"origin": invalid');
    expect([400, 500]).toContain(res.status);
    expect(JSON.stringify(res.body)).not.toContain('node_modules');
    vi.restoreAllMocks();
  });
});
