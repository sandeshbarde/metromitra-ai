# MetroMitra AI — Development Plan

**Version:** 1.0  
**Date:** 2026-12-02  
**Target Product:** Pune Metro Line 3 (Pink Line) Mobility Intelligence  

---

## Target Architecture Overview

MetroMitra AI will be structured as a modular TypeScript full-stack application:

- **`shared/`**: Canonical TypeScript types, Zod schemas, verification status enums, and verified Pune Metro Pink Line + District Court interchange datasets.
- **`backend/`**: Node.js + Express + TypeScript REST API (`/api/v1/*`), deterministic Dijkstra route engine, District Court interchange service, last-mile & crowd services, Google Gemini AI copilot with tool-calling & response validation, Prisma ORM (PostgreSQL), security middleware (Helmet, CORS, rate-limiting, structured logging).
- **`frontend/`**: React + Vite + TypeScript + Tailwind CSS + React Router + TanStack React Query + Lucide React + Framer Motion + Leaflet (with local SVG network map fallback).
- **`e2e/`**: Playwright end-to-end and responsive layout tests.
- **`.github/workflows/`**: Automated CI pipeline (lint, typecheck, unit/integration tests, frontend & backend builds).

---

## Phased Execution Schedule

### Phase 1: Audit and Architecture *(Current Phase)*
- Inspect workspace and toolchain.
- Produce `PROJECT_AUDIT.md` and `DEVELOPMENT_PLAN.md`.
- Initialize root workspace configuration (`package.json`, `.gitignore`, `.env.example`, `tsconfig.base.json`).

### Phase 2: Design System and Application Layout
- Configure Tailwind CSS with MetroMitra palette (`#E83E8C` Metro Pink, `#142238` Deep Navy, `#F7F8FA` Background, `#FFFFFF` Surface, `#182334` Text, `#718096` Secondary, `#20B8C5` Cyan, `#23865B` Success, `#D99B35` Warning, `#D64A4A` Danger).
- Build accessible layout shell (header navigation, mobile drawer, theme toggle, language selector EN/HI/MR, status banner, footer).
- Scaffold all 14 routes with lazy loading and consistent loading/empty/error/retry states.

### Phase 3: Pink Line Station Data
- Create provenance-tagged datasets for Pune Metro Line 3 (Hinjawadi/Maan – Civil Court / District Court corridor) and verified District Court interchange links to MahaMetro Line 1 & Line 2.
- Enforce verification states (`OPERATIONAL_VERIFIED`, `PROJECT_PLANNED`, `NOT_OPERATIONAL`, `SERVICE_STATUS_UNKNOWN`, `DATA_UNAVAILABLE`).
- Write and run station data integrity tests.

### Phase 4: Route Engine and Unit Tests
- Implement deterministic graph builder and Dijkstra shortest-path algorithm with multi-criteria ranking (`fastest`, `fewest_transfers`, `less_walking`, `accessible`).
- Implement station alias resolution and District Court interchange extension.
- Write and run comprehensive route engine and interchange unit tests.

### Phase 5: Interactive Map
- Build interactive Pink Line map using Leaflet (OpenStreetMap tiles) with a built-in accessible SVG network map fallback.
- Support station markers, route highlighting, origin/destination pins, transfer indicators, zoom controls, and station detail drawer.

### Phase 6: Backend and Database
- Author Prisma schema (`users`, `user_preferences`, `metro_lines`, `stations`, `station_aliases`, `station_connections`, `station_status`, `interchanges`, `journey_searches`, `journey_segments`, `crowd_observations`, `service_alerts`, `accessibility_features`, `ai_conversations`, `ai_messages`).
- Build Express REST API (`/api/v1/*`) with Zod validation, centralized error handling, rate limiting, CORS, and graceful shutdown.
- Write Supertest integration tests.

### Phase 7: Gemini AI Integration
- Implement server-side Google Gemini integration (`@google/genai`) with the 9 verified tool functions.
- Implement strict response validation (station reference verification, provenance checking, hallucination stripping, safe fallbacks, EN/HI/MR support).
- Write mocked Gemini unit/integration tests + optional live key test.

### Phase 8: Last-Mile and Crowd Services
- Implement Last-Mile Connectivity service (Metro, Walking, Auto-rickshaw, Bus) with clear estimated/unverified labels.
- Implement Crowd Intelligence service with explicit classification (`VERIFIED_LIVE`, `VERIFIED_HISTORICAL`, `SIMULATED_DEMO`, `DATA_UNAVAILABLE`).

### Phase 9: Frontend Integration
- Connect all 14 pages to live backend APIs via React Query.
- Implement Journey Planner, Station Explorer, Journey Details, Gemini AI Assistant (with Marathi/Hindi/English), Last-Mile, Crowd Insights, Accessibility Center, Service Alerts, Travel History, Saved Routes, User Preferences, and About page.

### Phase 10: Full Automated Testing
- Run frontend tests (Vitest + React Testing Library), backend tests (Vitest + Supertest), and Playwright E2E + responsive tests (`1920x1080`, `1366x768`, `768px`, `390px`, `360px`).
- Generate `TEST_REPORT.md` from actual execution output.

### Phase 11: Security and Performance
- Run `npm audit`, secret checks, input validation / XSS / SQLi / CORS tests, and bundle checks.
- Generate `SECURITY_REPORT.md` and `API_DOCUMENTATION.md` / `DATABASE_DOCUMENTATION.md`.

### Phase 12: Docker and Cloud Run Deployment
- Create `Dockerfile` (respecting `PORT` env var), `.dockerignore`, `DEPLOYMENT_GUIDE.md`, `ARCHITECTURE.md`, and `README.md`.
- Configure `.github/workflows/ci.yml`.
- Verify full production build and all quality gates.
