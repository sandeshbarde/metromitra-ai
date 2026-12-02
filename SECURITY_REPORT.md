# MetroMitra AI — Security Report

**Audit Date:** 2026-12-02  
**Scope:** Backend Express API, Auth & Session Management, Gemini Prompt-Injection Defense, Frontend Production Bundle, Dependencies  

---

## 1. Security Controls Implemented & Verified

| Control | Implementation | Verification Result |
| --- | --- | --- |
| **Signed Session Auth (SEC-01 Fixed)** | Replaced unsigned `x-user-id` trust with HMAC-SHA256 signed Bearer tokens (`verifySessionToken`) on all `/api/v1/user/*` endpoints | **PASS** — `api.test.ts` & `security.test.ts` verify unsigned `x-user-id` returns `401` |
| **Production Secret Enforcement (SEC-02 Fixed)** | `env.ts` throws on startup in `NODE_ENV=production` if `AUTH_SESSION_SECRET` is missing or `<32` chars; dev/test uses CSPRNG secret | **PASS** — Verified in `env.ts` and Playwright production run |
| **Auth Brute-Force Rate Limiting (SEC-03 Fixed)** | Dedicated `authLimiter` (15 req / 15 min) on `/api/v1/auth/login` and `/api/v1/auth/register` | **PASS** — `security.test.ts` verifies `429 AUTH_RATE_LIMIT_EXCEEDED` |
| **Prompt-Injection Defense (SEC-04 Fixed)** | `geminiService.ts` blocks instruction-override patterns and wraps user text in `<user_query>` XML delimiters | **PASS** — `gemini.test.ts` #16 verifies injection is blocked without calling Gemini |
| **Server-Side AI Keys** | `GEMINI_API_KEY` loaded strictly in `backend/src/config/env.ts` | **PASS** — `Select-String` scan of `frontend/dist/assets/*.js` found `0` matches for `GEMINI_API_KEY`, `AIza`, `AUTH_SESSION_SECRET`, or `x-user-id` |
| **Input Validation & Headers** | Zod schemas on all endpoints + `helmet()` + strict `CORS_ORIGIN` allowlist + `scrypt` password hashing | **PASS** — Verified in `auth.test.ts`, `api.test.ts`, and `security.test.ts` |

---

## 2. Dependency Audit (`npm audit --omit=dev`)

Reported **8 vulnerabilities (2 moderate, 6 high)** in upstream transitive dependencies (`deepmerge-ts`/`effect` via `@prisma/config`, `uuid` via `gaxios`, `zod <4.6.6` via `@google/genai`). Mitigated at the API boundary via `express.json({ limit: '256kb' })` and explicit `.max()` Zod bounds.
