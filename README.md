# MetroMitra AI

**Pune Metro Line 3 – Pink Line Mobility Intelligence**  
*A Better Way to Move Through Pune.*

MetroMitra AI is a full-stack urban mobility platform for **Pune Metro Line 3 (PMRDA Pink Line)** from Maan (Hinjawadi Phase III) to District Court (Civil Court), featuring deterministic Dijkstra route calculation, verified District Court interchange connections to MahaMetro Line 1 (Purple) and Line 2 (Aqua), interactive schematic mapping, last-mile static estimates, crowd insights, accessibility specifications, and a grounded multilingual Google Gemini AI copilot (English, Marathi, Hindi).

## Quick Start

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and `GEMINI_API_KEY` (server-side only).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Generate Prisma client and run migrations (requires PostgreSQL):
   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```
4. Start development servers (API on `:8080`, Web on `:5173`):
   ```bash
   npm run dev
   ```

## Quality & Build Scripts

- `npm run lint` — ESLint across all TypeScript/React workspaces
- `npm run typecheck` — Strict TypeScript check (`shared`, `backend`, `frontend`)
- `npm run test` — Run all Vitest unit and integration tests
- `npm run test:coverage` — Run tests with V8 coverage report
- `npm run test:e2e` — Run Playwright end-to-end and responsive viewport tests
- `npm run build` — Build `shared`, `backend`, and `frontend` for production
# metromitra-ai
