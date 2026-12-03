# MetroMitra AI — Render Deployment Guide

## Deploy with a Blueprint

The root `render.yaml` provisions a Node web service and a Render Postgres database in Singapore. Connect this repository to Render and deploy the Blueprint. The configured web service and database use paid plans; review or change the plans in `render.yaml` before creating resources.

Render builds all workspaces, generates Prisma Client, and builds the frontend. On startup, it applies database migrations, seeds the reference transit data, and starts the API. Seeding uses upserts, so restarts do not duplicate the reference records.

## Environment Variables

The Blueprint configures `NODE_ENV`, links `DATABASE_URL` to the Render Postgres database, and generates a secure `AUTH_SESSION_SECRET`. `GEMINI_API_KEY` is optional; add it in the Render dashboard to enable the live Gemini copilot.

Render's `RENDER_EXTERNAL_URL` is allowed as a CORS origin automatically. If you add a custom domain or a separate frontend, add its origin to `CORS_ORIGIN` as a comma-separated list.

## Health Check

Render checks `GET /api/v1/health`. The application serves the built frontend and API from the same web service.

## Local Docker Compose

Copy `.env.example` to `.env`, set a unique `AUTH_SESSION_SECRET` (at least 32 characters), then run:

```bash
docker compose up --build
npm run db:migrate
npm run db:seed
```

Generate a secret locally with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

## Rollback

Use the Render dashboard to redeploy a previous successful deploy. Database migrations are forward-only; take a database backup before deploying future schema changes and do not roll back application code across an incompatible schema migration.
