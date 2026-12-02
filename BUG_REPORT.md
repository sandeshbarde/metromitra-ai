# MetroMitra AI — Bug Report

**Report Date:** 2026-12-02

| Bug ID | Severity | Component | Description | Fix Applied | Retest |
| --- | --- | --- | --- | --- | --- |
| BUG-01 | **CRITICAL** | `backend/src/app.ts` | Unsigned `x-user-id` header trusted on `/api/v1/user/*`. | Replaced with `verifySessionToken` Bearer auth deriving `userId` from `session.sub`. | **PASS** (`api.test.ts`, `security.test.ts`) |
| BUG-02 | **HIGH** | `backend/src/config/env.ts` | Hardcoded fallback `AUTH_SESSION_SECRET`. | Fail-fast in production if `<32` chars; CSPRNG secret in dev/test. | **PASS** (Playwright production server) |
| BUG-03 | **HIGH** | `backend/src/app.ts` | Missing brute-force limiter on `/auth/login` and `/register`. | Added dedicated `authLimiter`. | **PASS** (`security.test.ts`) |
| BUG-04 | **MEDIUM** | `frontend/src/components/PinkLineMap.tsx` | SVG station `<g>` hit-target failed Chromium click hit-testing on 53-station map. | Added `<circle r="16" fill="transparent" />` hit-target inside each station marker. | **PASS** (`task-704` Playwright `9/9`) |
| BUG-05 | **LOW** | `frontend/src/__tests__/*.tsx` | `React.lazy` dynamic chunks (`recharts`) exceeded default `1000ms` `findBy*` timeout under V8 coverage. | Increased `testTimeout` to `15000ms` and `findBy*` timeouts to `5000–14000ms`. | **PASS** (`task-690` `14/14`) |
