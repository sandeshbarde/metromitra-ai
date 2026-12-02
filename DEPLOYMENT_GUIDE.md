# MetroMitra AI — Deployment Guide & Rollback Instructions (Google Cloud Run)

## Prerequisites
- PostgreSQL instance (e.g., Cloud SQL for PostgreSQL)
- Google Gemini API Key (`GEMINI_API_KEY`)
- Docker / Artifact Registry / Google Cloud CLI (`gcloud`)

## Required Production Environment Variables
Configure via Cloud Run secrets/environment variables (never bake `.env` into the image):
- `NODE_ENV=production`
- `PORT=8080` (automatically provided by Cloud Run)
- `DATABASE_URL=postgresql://...`
- `GEMINI_API_KEY=...`
- `AUTH_SESSION_SECRET=<32+ character cryptographically random secret>` *(mandatory in production; startup fails fast if missing or <32 chars)*
- `CORS_ORIGIN=https://your-cloud-run-url.a.run.app`
- `API_AUTH_TOKEN=<optional admin/service bearer token>`

## Container Build & Local Compose
```bash
docker compose up --build
```
Or standalone Docker:
```bash
docker build -t metromitra-ai .
docker run -p 8080:8080 --env-file .env metromitra-ai
```

## Database Migrations & Seeding
```bash
npm run db:migrate
npm run db:seed
```

## Health Check
Cloud Run startup/liveness probe: `GET /api/v1/health`

## Rollback Instructions
1. **Cloud Run Traffic Rollback:**
   ```bash
   gcloud run services update-traffic metromitra-ai --to-revisions=PREVIOUS_REVISION=100 --region=asia-south1
   ```
2. **Secret Rotation Rollback:** If `AUTH_SESSION_SECRET` was rotated and active sessions must be preserved or invalidated, restore the prior secret version in Google Secret Manager and redeploy the previous revision.
3. **Database Rollback:** Restore from the pre-migration Cloud SQL automated backup before reverting the application revision if a schema migration was applied.
