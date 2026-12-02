# MetroMitra AI — Security Audit

**Audit Date:** 2026-12-02

| ID | Severity | File Path | Finding | Remediation |
| --- | --- | --- | --- | --- |
| SEC-01 | **CRITICAL** | `backend/src/app.ts` | `requireUserAuth` trusts unsigned `x-user-id` header, allowing horizontal privilege escalation across user preferences, history, and saved routes. | Require `Authorization: Bearer <signedSessionToken>` verified via `verifySessionToken()` and bind `req.authSession.sub` as the sole user identifier. |
| SEC-02 | **HIGH** | `backend/src/config/env.ts` | `AUTH_SESSION_SECRET` has a hardcoded fallback string in source code. | Generate a random CSPRNG secret in dev/test when unset, and require explicit `AUTH_SESSION_SECRET` (>=32 chars) in `NODE_ENV=production`. |
| SEC-03 | **HIGH** | `backend/src/app.ts` | `/api/v1/auth/login` and `/api/v1/auth/register` lack dedicated brute-force rate limiting. | Add `authLimiter` (10 req / 15 min) on auth mutation routes. |
| SEC-04 | **MEDIUM** | `backend/src/services/geminiService.ts` | User prompt text is concatenated without explicit delimiters or prompt-injection screening. | Wrap user queries in `<user_query>` delimiters and reject/sanitize instruction-override patterns. |
| SEC-05 | **LOW** | `backend/prisma/schema.prisma` | No audit log table for admin dataset actions. | Add `AdminAuditLog` model and log admin overview/mutation events. |
