import path from 'node:path';
import fs from 'node:fs';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { env } from './config/env.js';
import { checkDatabaseHealth } from './db/prisma.js';
import {
  compareJourneyPreferences,
  computeJourney,
  findStations,
  getAccessibilityList,
  getAlertsList,
  getAllLinesSummary,
  getCrowdInsightsList,
  getInterchangeSummary,
  getPinkLineStations,
  getPinkLineStatus,
  getStationByIdOrName,
  getStationsByLine,
  recommendLastMile
} from './services/mobilityService.js';
import {
  askMobilityCopilot,
  type GeminiClientAdapter
} from './services/geminiService.js';
import {
  DatabaseUnavailableError,
  createSavedRoute,
  deleteSavedRoute,
  getSavedRoutes,
  getUserConversations,
  getUserHistory,
  getUserPreferences,
  recordJourneySearch,
  saveUserPreferences
} from './services/userService.js';
import {
  createGuestSession,
  loginUser,
  registerUser,
  verifySessionToken
} from './services/authService.js';

export interface AppOptions {
  geminiClientOverride?: GeminiClientAdapter;
  rateLimitMaxOverride?: number;
  authRateLimitMaxOverride?: number;
}

export function createApp(options: AppOptions = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: false
    })
  );

  const allowedOrigins = env.CORS_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
  if (!allowedOrigins.includes('https://metromitra-ai.vercel.app')) {
    allowedOrigins.push('https://metromitra-ai.vercel.app');
  }
  if (process.env.VERCEL_URL) {
    allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
  }
  if (process.env.RENDER_EXTERNAL_URL) {
    allowedOrigins.push(process.env.RENDER_EXTERNAL_URL);
  }
  const corsOptions: cors.CorsOptions = {
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin) || env.NODE_ENV === 'test') {
        callback(null, true);
      } else {
        callback(new Error('CORS_ORIGIN_NOT_ALLOWED'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 204
  };
  app.use(cors(corsOptions));
  app.options('*', cors(corsOptions));

  app.use(express.json({ limit: '256kb' }));

  // Structured request logging (never log PII or auth headers)
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      if (env.NODE_ENV !== 'test') {
        console.log(
          JSON.stringify({
            timestamp: new Date().toISOString(),
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            durationMs: Date.now() - start
          })
        );
      }
    });
    next();
  });

  const apiLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: options.rateLimitMaxOverride ?? env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'RATE_LIMIT_EXCEEDED', message: 'Too many requests, please try again later.' }
  });

  const aiLimiter = rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: options.rateLimitMaxOverride ?? env.AI_RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'AI_RATE_LIMIT_EXCEEDED', message: 'Too many AI requests, please wait a moment.' }
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60_000,
    max: options.authRateLimitMaxOverride ?? 15,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'AUTH_RATE_LIMIT_EXCEEDED', message: 'Too many authentication attempts. Please try again later.' }
  });

  app.use('/api/v1', apiLimiter);

  function requireUserAuth(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'A valid Bearer session token is required.'
      });
      return;
    }

    const session = verifySessionToken(token);
    if (session) {
      res.locals.userId = session.sub;
      res.locals.authSession = session;
      next();
      return;
    }

    const configuredToken = env.API_AUTH_TOKEN?.trim();
    if (configuredToken && token === configuredToken) {
      res.locals.userId = 'service-token-user';
      next();
      return;
    }

    res.status(401).json({
      error: 'UNAUTHORIZED',
      message: 'Invalid or expired session token.'
    });
  }

  // 0. Root endpoint
  app.get('/', (_req, res) => {
    res.status(200).json({
      success: true,
      application: 'MetroMitra AI',
      message: 'MetroMitra AI backend is running',
      api: '/api/v1',
      health: '/api/v1/health',
      readiness: '/api/v1/ready'
    });
  });

  // 1. Health check (liveness)
  app.get('/api/v1/health', (_req, res) => {
    res.status(200).json({
      status: 'ok',
      service: 'metromitra-api',
      geminiConfigured: Boolean(env.GEMINI_API_KEY && env.GEMINI_API_KEY !== 'your_gemini_api_key_here'),
      timestamp: new Date().toISOString()
    });
  });

  // 1a. Readiness check (database & dependencies)
  app.get('/api/v1/ready', async (_req, res) => {
    const dbStatus = await checkDatabaseHealth();
    const isReady = dbStatus === 'connected';
    res.status(isReady ? 200 : 503).json({
      status: isReady ? 'ready' : 'unavailable',
      service: 'metromitra-api',
      database: dbStatus,
      timestamp: new Date().toISOString()
    });
  });

  // 1b. Authentication (Register, Login, Guest Access, Session Check)
  app.post('/api/v1/auth/register', authLimiter, async (req, res, next) => {
    const schema = z.object({
      email: z.string().email().max(120),
      password: z.string().min(8).max(128),
      displayName: z.string().trim().min(2).max(80)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    try {
      const result = await registerUser(parsed.data);
      res.status(201).json(result);
    } catch (err) {
      if (err instanceof Error && err.message === 'EMAIL_ALREADY_EXISTS') {
        res.status(409).json({ error: 'EMAIL_EXISTS', message: 'An account with this email already exists.' });
        return;
      }
      next(err);
    }
  });

  app.post('/api/v1/auth/login', authLimiter, async (req, res, next) => {
    const schema = z.object({
      email: z.string().email().max(120),
      password: z.string().min(1).max(128)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    try {
      const result = await loginUser(parsed.data);
      res.json(result);
    } catch (err) {
      if (err instanceof Error && err.message === 'INVALID_CREDENTIALS') {
        res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' });
        return;
      }
      next(err);
    }
  });

  app.post('/api/v1/auth/guest', (req, res) => {
    const schema = z.object({
      displayName: z.string().trim().min(1).max(60).optional()
    });
    const parsed = schema.safeParse(req.body ?? {});
    const name = parsed.success ? parsed.data.displayName : undefined;
    res.status(201).json(createGuestSession(name));
  });

  app.get('/api/v1/auth/me', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = token ? verifySessionToken(token) : null;
    if (!session) {
      res.status(401).json({ error: 'UNAUTHORIZED', message: 'Valid session token required.' });
      return;
    }
    res.json({ user: session });
  });

  app.get('/api/v1/admin/overview', (req, res) => {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const session = token ? verifySessionToken(token) : null;
    const configuredAdminToken = env.API_AUTH_TOKEN?.trim();
    const isAdminToken = Boolean(configuredAdminToken && token === configuredAdminToken);
    if (!isAdminToken && session?.role !== 'ADMIN') {
      res.status(403).json({
        error: 'FORBIDDEN',
        message: 'Admin privileges required for dataset management.'
      });
      return;
    }
    res.json({
      pinkLineStatus: getPinkLineStatus(),
      interchange: getInterchangeSummary(),
      alertsCount: getAlertsList().length,
      crowdCount: getCrowdInsightsList().observations.length
    });
  });

  // 2. Multi-line & Pink Line stations & status
  app.get('/api/v1/lines', (_req, res) => {
    res.json({ lines: getAllLinesSummary() });
  });

  app.get('/api/v1/lines/:lineId/stations', (req, res) => {
    const lineId = req.params.lineId;
    if (lineId !== 'PINK_LINE_3' && lineId !== 'PURPLE_LINE_1' && lineId !== 'AQUA_LINE_2') {
      res.status(400).json({ error: 'INVALID_LINE_ID', message: 'Invalid metro line ID.' });
      return;
    }
    const result = getStationsByLine(lineId);
    res.json(result);
  });

  app.get('/api/v1/pink-line/stations', (_req, res) => {
    res.json(getPinkLineStations());
  });

  app.get('/api/v1/pink-line/status', (_req, res) => {
    res.json(getPinkLineStatus());
  });

  // 3. Station search & detail
  app.get('/api/v1/stations/search', (req, res) => {
    const schema = z.object({
      q: z.string().max(100).optional().default(''),
      lineId: z.enum(['PINK_LINE_3', 'PURPLE_LINE_1', 'AQUA_LINE_2']).optional()
    });
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    const stations = findStations(parsed.data.q, parsed.data.lineId);
    res.json({ count: stations.length, stations });
  });

  app.get('/api/v1/stations/:id', (req, res) => {
    const detail = getStationByIdOrName(req.params.id);
    if (!detail) {
      res.status(404).json({ error: 'STATION_NOT_FOUND', message: 'Station not found.' });
      return;
    }
    res.json(detail);
  });

  // 4. Journey plan & compare
  const journeyPlanSchema = z.object({
    origin: z.string().trim().min(1).max(120),
    destination: z.string().trim().min(1).max(120),
    preference: z
      .enum(['fastest', 'fewest_transfers', 'less_walking', 'accessible'])
      .optional()
      .default('fastest'),
    operationalOnly: z.boolean().optional().default(false),
    includeInterchangeExtensions: z.boolean().optional().default(true),
    allowedLines: z.array(z.enum(['PINK_LINE_3', 'PURPLE_LINE_1', 'AQUA_LINE_2'])).max(3).optional()
  });

  app.post('/api/v1/journey/plan', (req, res) => {
    const parsed = journeyPlanSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    const result = computeJourney(parsed.data);
    if (!result.success) {
      const status =
        result.errorCode === 'SERVICE_UNAVAILABLE'
          ? 422
          : result.errorCode === 'INVALID_ORIGIN' ||
              result.errorCode === 'INVALID_DESTINATION' ||
              result.errorCode === 'SAME_ORIGIN_DESTINATION'
            ? 400
            : 404;
      res.status(status).json(result);
      return;
    }
    res.json(result);
  });

  app.post('/api/v1/journey/compare', (req, res) => {
    const schema = z.object({
      origin: z.string().trim().min(1).max(120),
      destination: z.string().trim().min(1).max(120),
      operationalOnly: z.boolean().optional().default(false)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    res.json(
      compareJourneyPreferences(
        parsed.data.origin,
        parsed.data.destination,
        ['fastest', 'fewest_transfers', 'less_walking', 'accessible'],
        parsed.data.operationalOnly
      )
    );
  });

  // 5. District Court interchange
  app.get('/api/v1/interchange/district-court', (_req, res) => {
    res.json(getInterchangeSummary());
  });

  // 6. Last-mile recommendations
  app.post('/api/v1/last-mile/recommend', (req, res) => {
    const schema = z.object({
      station: z.string().trim().min(1).max(120),
      mode: z.enum(['WALKING', 'AUTO_RICKSHAW', 'BUS', 'FEEDER_SHUTTLE']).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    const result = recommendLastMile(parsed.data.station, parsed.data.mode);
    if (!result.found) {
      res.status(404).json({ error: 'STATION_NOT_FOUND', message: 'Station not found.' });
      return;
    }
    res.json(result);
  });

  // 7. Crowd insights, alerts, accessibility
  app.get('/api/v1/crowd/insights', (req, res) => {
    const stationId = typeof req.query.stationId === 'string' ? req.query.stationId : undefined;
    res.json(getCrowdInsightsList(stationId));
  });

  app.get('/api/v1/alerts', (req, res) => {
    const lineId = typeof req.query.lineId === 'string' ? req.query.lineId : undefined;
    res.json({ alerts: getAlertsList(lineId) });
  });

  app.get('/api/v1/accessibility', (req, res) => {
    const stationId = typeof req.query.stationId === 'string' ? req.query.stationId : undefined;
    res.json({ features: getAccessibilityList(stationId) });
  });

  // 8. Gemini AI Copilot
  app.post('/api/v1/ai/chat', aiLimiter, async (req, res, next) => {
    const schema = z.object({
      message: z.string().trim().min(1).max(1000),
      language: z.enum(['en', 'hi', 'mr']).optional().default('en'),
      origin: z.string().max(120).optional(),
      destination: z.string().max(120).optional(),
      conversationId: z.string().max(100).optional()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    try {
      const response = await askMobilityCopilot(parsed.data, options.geminiClientOverride);
      res.json(response);
    } catch (err) {
      next(err);
    }
  });

  // 9. Protected user preferences, history, saved routes
  app.get('/api/v1/user/preferences', requireUserAuth, async (_req, res, next) => {
    try {
      const userId = String(res.locals.userId);
      const preferences = await getUserPreferences(userId);
      res.json({ preferences });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/v1/user/preferences', requireUserAuth, async (req, res, next) => {
    const schema = z.object({
      language: z.enum(['en', 'hi', 'mr']).default('en'),
      routePreference: z
        .enum(['fastest', 'fewest_transfers', 'less_walking', 'accessible'])
        .default('fastest'),
      theme: z.enum(['light', 'dark']).default('light'),
      accessibleOnly: z.boolean().default(false)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    try {
      const userId = String(res.locals.userId);
      const preferences = await saveUserPreferences(userId, parsed.data);
      res.json({ preferences });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/v1/user/history', requireUserAuth, async (_req, res, next) => {
    try {
      const userId = String(res.locals.userId);
      const history = await getUserHistory(userId);
      res.json({ history });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/v1/user/history', requireUserAuth, async (req, res, next) => {
    const schema = z.object({
      originStationId: z.string().min(1).max(64),
      destinationStationId: z.string().min(1).max(64),
      preference: z.string().min(1).max(40),
      totalDistanceKm: z.number().nonnegative(),
      estimatedMinutes: z.number().int().nonnegative().nullable(),
      transfers: z.number().int().nonnegative()
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    try {
      const userId = String(res.locals.userId);
      const entry = await recordJourneySearch(userId, parsed.data);
      res.status(201).json({ entry });
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/v1/user/saved-routes', requireUserAuth, async (_req, res, next) => {
    try {
      const userId = String(res.locals.userId);
      const routes = await getSavedRoutes(userId);
      res.json({ routes });
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/v1/user/saved-routes', requireUserAuth, async (req, res, next) => {
    const schema = z.object({
      label: z.string().trim().min(1).max(100),
      originStationId: z.string().min(1).max(64),
      destinationStationId: z.string().min(1).max(64),
      preference: z.string().min(1).max(40)
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.flatten() });
      return;
    }
    try {
      const userId = String(res.locals.userId);
      const route = await createSavedRoute(userId, parsed.data);
      res.status(201).json({ route });
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/v1/user/saved-routes/:id', requireUserAuth, async (req, res, next) => {
    try {
      const userId = String(res.locals.userId);
      await deleteSavedRoute(userId, String(req.params.id));
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/v1/user/conversations', requireUserAuth, async (_req, res, next) => {
    try {
      const userId = String(res.locals.userId);
      const conversations = await getUserConversations(userId);
      res.json({ conversations });
    } catch (err) {
      next(err);
    }
  });

  // Serve built frontend in production
  const candidateDists = [
    path.resolve(process.cwd(), 'frontend/dist'),
    path.resolve(process.cwd(), '../frontend/dist')
  ];
  const frontendDist = candidateDists.find((p) => fs.existsSync(p));
  if (env.NODE_ENV === 'production' && frontendDist) {
    app.use(express.static(frontendDist));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(frontendDist, 'index.html'));
    });
  }

  // Centralized error handler (no stack trace leaks)
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof DatabaseUnavailableError) {
      res.status(503).json({
        error: 'DATABASE_UNAVAILABLE',
        message: 'Database service is unavailable. Public transit routing remains accessible.'
      });
      return;
    }
    if (err.message === 'CORS_ORIGIN_NOT_ALLOWED') {
      res.status(403).json({ error: 'CORS_FORBIDDEN', message: 'Origin is not allowed.' });
      return;
    }
    res.status(500).json({
      error: 'INTERNAL_SERVER_ERROR',
      message: 'An unexpected error occurred.'
    });
  });

  return app;
}
