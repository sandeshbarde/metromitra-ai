# MetroMitra AI — Route Engine Test Report

**Test Date:** 2026-12-02  
**Suite:** `shared/src/__tests__/stationData.test.ts` (10/10), `routeEngine.test.ts` (15/15), `interchange.test.ts` (8/8), `multiline.test.ts` (8/8) — **41 / 41 PASS** (`96.72%` statements, `92.13%` on `routeEngine.ts`)

| Test ID | Scenario | Expected | Actual | Status |
| --- | --- | --- | --- | --- |
| RE-01 | Purple Line 1 (`PCMC` → `Swargate`, `operationalOnly: true`) | 14 stations, 0 transfers, `OPERATIONAL_VERIFIED` | Verified | **PASS** |
| RE-02 | Aqua Line 2 (`Vanaz` → `Ramwadi`, `operationalOnly: true`) | 16 stations, 0 transfers, `OPERATIONAL_VERIFIED` | Verified | **PASS** |
| RE-03 | Pink Line 3 (`Maan` → `District Court, Pune`) | 23 stations, `PROJECT_PLANNED` / `SERVICE_STATUS_UNKNOWN` | Verified | **PASS** |
| RE-04 | Purple ↔ Aqua (`PCMC` → `Ramwadi`, `operationalOnly: true`) | 1 transfer at District Court (`110m`), `OPERATIONAL_VERIFIED` | Verified | **PASS** |
| RE-05 | Pink ↔ Aqua (`Maan` → `Pune Railway Station`) | 1 transfer at District Court, `SERVICE_STATUS_UNKNOWN` propagated | Verified | **PASS** |
| RE-06 | 3-Line bridged journey (`Pink` → `Purple` → `Aqua`) | 2 transfers across all 3 lines | Verified | **PASS** |
| RE-07 | Origin equals destination | `SAME_ORIGIN_DESTINATION` error | Verified | **PASS** |
| RE-08 | Invalid origin / destination | `INVALID_ORIGIN` / `INVALID_DESTINATION` | Verified | **PASS** |
| RE-09 | Disconnected / disabled connection | `DISCONNECTED_NETWORK` | Verified | **PASS** |
| RE-10 | Unavailable service (`operationalOnly: true` on Pink Line) | `SERVICE_UNAVAILABLE` | Verified | **PASS** |
| RE-11 | Preferences (`fastest`, `fewest_transfers`, `less_walking`, `accessible`) | Matches preference weights & filters | Verified | **PASS** |
| RE-12 | Missing segment duration | `estimatedDurationMinutes: null`, `hasMissingDurationData: true` | Verified | **PASS** |
| RE-13 | `allowedLines` filter | Blocks routes requiring excluded lines | Verified | **PASS** |

