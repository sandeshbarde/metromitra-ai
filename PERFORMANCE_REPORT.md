# MetroMitra AI — Performance Report

**Measurement Date:** 2026-12-02

| Metric | Measured Result | Target | Status |
| --- | --- | --- | --- |
| **Route Engine (200 multi-line Dijkstra calls, 53-station graph)** | `528.47 ms` total (`2.642 ms` avg) | `< 10 ms` per route | **PASS** |
| **Route Engine Heap Usage** | `5.76 MB` | `< 50 MB` | **PASS** |
| **Frontend Core Entry Bundle (`index-*.js`)** | `309.35 kB` (`98.07 kB` gzip) | `< 150 kB` gzip | **PASS** |
| **Lazy-Loaded Page Chunks** | `1.54 kB – 16.28 kB` (`CrowdInsights` w/ Recharts `109.79 kB` gzip) | Code-split per route | **PASS** |
| **Playwright Full E2E + 7-Viewport Suite** | `13.4 s` total (`9` tests) | `< 30 s` | **PASS** |

