# MetroMitra AI — API Test Report

**Test Date:** 2026-12-02  
**Suite:** `backend/src/__tests__/api.test.ts`, `auth.test.ts`, `security.test.ts`, `gemini.test.ts` (**42 / 42 PASS**)

| Test ID | Endpoint / Feature | Expected Result | Actual Result | Status |
| --- | --- | --- | --- | --- |
| API-01 | `GET /api/v1/health` | `200 OK`, DB status (`connected`\|`unavailable`) | `200 OK` | **PASS** |
| API-02 | `GET /api/v1/lines` & `/lines/:lineId/stations` | `200 OK`, 3 lines (14 Purple, 16 Aqua, 23 Pink) | `200 OK` | **PASS** |
| API-03 | `GET /api/v1/pink-line/stations` | `200 OK`, 23 PMRDA stations | `200 OK` | **PASS** |
| API-04 | `GET /api/v1/stations/search?q=SPPU` | `200 OK`, resolves `PMR-19` | `200 OK` | **PASS** |
| API-05 | `POST /api/v1/journey/plan` (valid & invalid) | `200 OK` for valid; `400` for empty/invalid/SQLi/XSS | `200` / `400` | **PASS** |
| API-06 | `POST /api/v1/journey/compare` | `200 OK`, 4 preference comparisons | `200 OK` | **PASS** |
| API-07 | `GET /api/v1/interchange/district-court` | `200 OK`, verified Line 1 & Line 2 links | `200 OK` | **PASS** |
| API-08 | `POST /api/v1/last-mile/recommend` | `200 OK`, `isEstimated: true` | `200 OK` | **PASS** |
| API-09 | `GET /api/v1/crowd/insights` | `200 OK`, never `VERIFIED_LIVE` | `200 OK` | **PASS** |
| API-10 | `POST /api/v1/ai/chat` (16 Gemini scenarios) | `200 OK` (EN/HI/MR, timeout/429/malformed/injection fallbacks) | `200 OK` | **PASS** |
| API-11 | `POST /api/v1/auth/guest` & `GET /api/v1/auth/me` | `201` token issued, `200` verified | `201` / `200` | **PASS** |
| API-12 | `GET/POST /api/v1/user/*` (unauth vs DB down) | `401` unauth; `503 DATABASE_UNAVAILABLE` when DB offline | `401` / `503` | **PASS** |

