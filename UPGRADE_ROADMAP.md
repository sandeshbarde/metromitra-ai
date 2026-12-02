# MetroMitra AI — Upgrade Roadmap

## Phase 1: Complete Project Audit *(Completed)*
- Inspected all workspaces (`shared`, `backend`, `frontend`, `e2e`, `prisma`) and produced `PROJECT_AUDIT.md`, `SECURITY_AUDIT.md`, `BUG_REPORT.md`, and `UPGRADE_ROADMAP.md`.

## Phase 2: Security Hardening
- Replace `x-user-id` trust with signed HMAC-SHA256 Bearer session tokens on all `/api/v1/user/*` endpoints.
- Remove hardcoded `AUTH_SESSION_SECRET` fallback; enforce strong secret in production and CSPRNG ephemeral secret in dev/test.
- Add dedicated `authLimiter` on `/api/v1/auth/login` and `/api/v1/auth/register`.

## Phase 3–4: Transport Data & Route Engine Verification
- Verify 23 PMRDA Line 3 stations, District Court interchange separation, and all 4 route preferences.

## Phase 5: Gemini AI Prompt-Injection & Grounding Hardening
- Add prompt-injection pattern screening and strict `<user_query>` delimiters in `geminiService.ts`.

## Phase 6–7: Database Audit Logging & Frontend Auth Integration
- Add `AdminAuditLog` model to `schema.prisma` and `GET /api/v1/user/conversations`.
- Update `frontend/src/api/client.ts` to use `Authorization: Bearer <token>` and update `AdminPage.tsx` to enforce role-based `/api/v1/admin/overview`.

## Phase 8–9: Full QA Execution & Deployment Documentation
- Re-run all Vitest, Playwright E2E, lint, typecheck, security, and production build gates, and document rollback instructions in `DEPLOYMENT_GUIDE.md`.
