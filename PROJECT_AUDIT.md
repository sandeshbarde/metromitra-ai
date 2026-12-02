# MetroMitra AI — Real-World Product Audit

**Audit Date:** 2026-12-02  
**Auditor:** Principal Software Architect & Security/QA Team  
**Repository:** `c:\Users\sande\OneDrive\Desktop\metromitra`

---

## 1. Inspected Components
- **Shared (`@metromitra/shared`):** `pinkLineData.ts` (23 PMRDA Line 3 stations, District Court interchanges, MahaMetro Line 1 & 2 hubs), `routeEngine.ts` (Dijkstra shortest-path), 33 unit tests.
- **Backend (`@metromitra/backend`):** `app.ts`, `server.ts`, `env.ts`, `authService.ts`, `geminiService.ts`, `mobilityService.ts`, `userService.ts`, `prisma/schema.prisma`, `seed.ts`, 39 unit/integration tests.
- **Frontend (`@metromitra/frontend`):** 20 lazy-loaded pages, `Layout.tsx`, `PinkLineMap.tsx`, `AppContext.tsx`, `api/client.ts`, Recharts `CrowdInsightsPage.tsx`, 14 component tests.
- **DevOps & E2E:** `Dockerfile`, `.dockerignore`, `docker-compose.yml`, `.github/workflows/ci.yml`, `e2e/metromitra.spec.ts` (6 Playwright tests).

## 2. Working Baseline
- Deterministic Dijkstra route engine with alias resolution and District Court interchange separation.
- Official MetroMitra AI logo integrated across header, landing, login, and about pages.
- Production server serves both SPA (`frontend/dist`) and `/api/v1/*` on `PORT`.

## 3. Identified Gaps & Defects
1. **CRITICAL — Spoofable `x-user-id` Auth (`backend/src/app.ts`):** Protected `/api/v1/user/*` endpoints currently trust an unsigned `x-user-id` header instead of verifying a signed Bearer session token.
2. **HIGH — Hardcoded Fallback Session Secret (`backend/src/config/env.ts`):** `AUTH_SESSION_SECRET` defaults to a static literal string instead of generating an ephemeral CSPRNG secret in dev and failing fast in production.
3. **HIGH — Missing Auth-Specific Rate Limiter (`backend/src/app.ts`):** `/api/v1/auth/login` and `/api/v1/auth/register` share only the global 120 req/min limiter.
4. **MEDIUM — Prompt-Injection Defense (`backend/src/services/geminiService.ts`):** User queries are not wrapped in strict XML delimiters or screened for instruction-override attempts.
5. **MEDIUM — Missing Admin Audit Log & User Conversation Endpoint (`backend/prisma/schema.prisma`):** No `AdminAuditLog` table exists for tracking admin data changes.
6. **MEDIUM — Frontend Auth Token Wiring (`frontend/src/api/client.ts`, `AdminPage.tsx`):** `apiFetch` sends `x-user-id` rather than `Authorization: Bearer <token>`.
