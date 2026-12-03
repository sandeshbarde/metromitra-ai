import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';

const app = createApp();

describe('Backend REST API & Security (Part 15.G)', () => {
  it('GET / returns API information', async () => {
    const res = await request(app).get('/');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.application).toBe('MetroMitra AI');
    expect(res.body.health).toBe('/api/v1/health');
    expect(res.body.readiness).toBe('/api/v1/ready');
  });

  it('GET /api/v1/health returns ok for liveness', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /api/v1/ready returns 200 or 503 with database status', async () => {
    const res = await request(app).get('/api/v1/ready');
    expect([200, 503]).toContain(res.status);
    expect(['connected', 'unavailable']).toContain(res.body.database);
  });

  it('GET /api/v1/pink-line/stations returns 23 PMRDA stations', async () => {
    const res = await request(app).get('/api/v1/pink-line/stations');
    expect(res.status).toBe(200);
    expect(res.body.stations).toHaveLength(23);
    expect(res.body.line.id).toBe('PINK_LINE_3');
  });

  it('GET /api/v1/lines returns all 3 Pune Metro lines and /lines/:id/stations returns line stations', async () => {
    const lines = await request(app).get('/api/v1/lines');
    expect(lines.status).toBe(200);
    expect(lines.body.lines).toHaveLength(3);

    const purple = await request(app).get('/api/v1/lines/PURPLE_LINE_1/stations');
    expect(purple.status).toBe(200);
    expect(purple.body.stations).toHaveLength(14);

    const aqua = await request(app).get('/api/v1/lines/AQUA_LINE_2/stations');
    expect(aqua.status).toBe(200);
    expect(aqua.body.stations).toHaveLength(16);
  });

  it('GET /api/v1/stations/search resolves alternate station names', async () => {
    const res = await request(app).get('/api/v1/stations/search?q=SPPU');
    expect(res.status).toBe(200);
    expect(res.body.stations.some((s: { id: string }) => s.id === 'PMR-19')).toBe(true);
  });

  it('POST /api/v1/journey/plan calculates valid Pink Line journey', async () => {
    const res = await request(app)
      .post('/api/v1/journey/plan')
      .send({ origin: 'Maan', destination: 'District Court, Pune' });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.alternatives[0].stations.length).toBe(23);
  });

  it('POST /api/v1/journey/plan rejects invalid payloads', async () => {
    const res = await request(app)
      .post('/api/v1/journey/plan')
      .send({ origin: '', destination: '' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });

  it('POST /api/v1/journey/plan safely handles SQL injection-like inputs', async () => {
    const res = await request(app)
      .post('/api/v1/journey/plan')
      .send({ origin: "'; DROP TABLE stations; --", destination: 'Maan' });
    expect(res.status).toBe(400);
    expect(res.body.errorCode).toBe('INVALID_ORIGIN');
  });

  it('POST /api/v1/journey/plan safely handles XSS payload inputs', async () => {
    const res = await request(app)
      .post('/api/v1/journey/plan')
      .send({ origin: '<script>alert(1)</script>', destination: 'Maan' });
    expect(res.status).toBe(400);
    expect(res.body.errorCode).toBe('INVALID_ORIGIN');
  });

  it('GET /api/v1/interchange/district-court returns verified Line 1 and Line 2 connections', async () => {
    const res = await request(app).get('/api/v1/interchange/district-court');
    expect(res.status).toBe(200);
    expect(res.body.station.id).toBe('PMR-23');
    expect(res.body.interchanges.length).toBeGreaterThanOrEqual(2);
  });

  it('POST /api/v1/journey/compare returns all 4 route preference comparisons', async () => {
    const res = await request(app)
      .post('/api/v1/journey/compare')
      .send({ origin: 'Wakad Chowk', destination: 'MML1-KP' });
    expect(res.status).toBe(200);
    expect(res.body.comparisons).toHaveLength(4);
  });

  it('GET /api/v1/crowd/insights returns non-live labeled observations', async () => {
    const res = await request(app).get('/api/v1/crowd/insights');
    expect(res.status).toBe(200);
    for (const obs of res.body.observations) {
      expect(obs.classification).not.toBe('VERIFIED_LIVE');
    }
  });

  it('POST /api/v1/last-mile/recommend returns estimated options', async () => {
    const res = await request(app)
      .post('/api/v1/last-mile/recommend')
      .send({ station: 'PMR-01' });
    expect(res.status).toBe(200);
    expect(res.body.options.length).toBeGreaterThan(0);
    expect(res.body.options[0].isEstimated).toBe(true);
  });

  it('rejects unauthorized user endpoint requests without Bearer token (including unsigned x-user-id)', async () => {
    const resNoHeader = await request(app).get('/api/v1/user/preferences');
    expect(resNoHeader.status).toBe(401);
    expect(resNoHeader.body.error).toBe('UNAUTHORIZED');

    const resUnsigned = await request(app)
      .get('/api/v1/user/preferences')
      .set('x-user-id', 'spoofed-user-id');
    expect(resUnsigned.status).toBe(401);
    expect(resUnsigned.body.error).toBe('UNAUTHORIZED');
  });

  it('returns graceful 503 DATABASE_UNAVAILABLE when DB is not connected for signed session', async () => {
    const guest = await request(app).post('/api/v1/auth/guest').send({});
    const res = await request(app)
      .get('/api/v1/user/preferences')
      .set('Authorization', `Bearer ${guest.body.token}`);
    expect([200, 503]).toContain(res.status);
    if (res.status === 503) {
      expect(res.body.error).toBe('DATABASE_UNAVAILABLE');
    }
  });

  it('enforces rate limiting on excessive requests', async () => {
    const limitedApp = createApp({ rateLimitMaxOverride: 2 });
    await request(limitedApp).get('/api/v1/health');
    await request(limitedApp).get('/api/v1/health');
    const res3 = await request(limitedApp).get('/api/v1/health');
    expect(res3.status).toBe(429);
    expect(res3.body.error).toBe('RATE_LIMIT_EXCEEDED');
  });
});
