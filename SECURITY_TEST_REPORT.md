# MetroMitra AI — Security Test Report

**Test Date:** 2026-12-02

| Test ID | Feature Tested | Expected Result | Actual Result | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| SEC-T01 | Password hashing (`scrypt` + `timingSafeEqual`) | Hash verifies matching password, rejects wrong password | Verified | **PASS** | `auth.test.ts` #1 |
| SEC-T02 | HMAC-SHA256 session token signing & tamper rejection | Valid token accepted; tampered token rejected (`null`) | Verified | **PASS** | `auth.test.ts` #2 |
| SEC-T03 | Unsigned `x-user-id` rejection | Returns `401 UNAUTHORIZED` | `401 UNAUTHORIZED` | **PASS** | `api.test.ts` |
| SEC-T04 | Admin endpoint RBAC (`/api/v1/admin/overview`) | Guest returns `403 FORBIDDEN`; Admin token returns `200` | `403` / `200` | **PASS** | `auth.test.ts` #5 |
| SEC-T05 | Auth brute-force rate limiting (`/auth/login`) | Returns `429 AUTH_RATE_LIMIT_EXCEEDED` | `429` | **PASS** | `security.test.ts` |
| SEC-T06 | CORS origin enforcement in production | Disallowed origin returns `403 CORS_FORBIDDEN` | `403` | **PASS** | `security.test.ts` |
| SEC-T07 | SQLi & XSS-like inputs on `/journey/plan` | Rejected safely with `400 INVALID_ORIGIN`, no DB/XSS execution | `400` | **PASS** | `api.test.ts` |
| SEC-T08 | Prompt-injection defense (`geminiService.ts`) | Injection blocked before calling Gemini | Blocked (`isFallback: true`) | **PASS** | `gemini.test.ts` #16 |
| SEC-T09 | Frontend bundle secret scan | `0` matches for `GEMINI_API_KEY`, `AIza`, `AUTH_SESSION_SECRET`, `x-user-id` | `0` matches | **PASS** | `Select-String` on `frontend/dist/assets/*.js` |

