# MetroMitra AI — System Architecture

## Overview

MetroMitra AI uses a three-package TypeScript workspace:

1. **`@metromitra/shared`**:
   - Canonical TypeScript types and verification status enums (`OPERATIONAL_VERIFIED`, `PROJECT_PLANNED`, `NOT_OPERATIONAL`, `SERVICE_STATUS_UNKNOWN`, `DATA_UNAVAILABLE`).
   - Verified Pune Metro Line 3 (23 stations, PMRDA alignment) and District Court interchange datasets (MahaMetro Lines 1 & 2).
   - Deterministic Dijkstra Route Engine (`planJourney`, `resolveStation`, `searchStations`, `getDistrictCourtInterchangeDetails`).

2. **`@metromitra/backend`**:
   - Express REST API (`/api/v1/*`) with Zod input validation, Helmet security headers, CORS restrictions, and rate limiting.
   - Prisma ORM for PostgreSQL persistence (`users`, `user_preferences`, `metro_lines`, `stations`, `station_aliases`, `station_connections`, `station_status`, `interchanges`, `journey_searches`, `journey_segments`, `saved_routes`, `crowd_observations`, `service_alerts`, `accessibility_features`, `ai_conversations`, `ai_messages`).
   - Server-side Google Gemini AI Copilot (`geminiService.ts`) with 9 verified mobility tools and strict JSON/station-ID response validation.

3. **`@metromitra/frontend`**:
   - React 19 + Vite + TypeScript + Tailwind CSS + TanStack React Query + React Router.
   - 14 lazy-loaded pages, accessible navigation, EN/HI/MR language selector, Light/Dark theme, and interactive SVG Pink Line & Interchange Map.
