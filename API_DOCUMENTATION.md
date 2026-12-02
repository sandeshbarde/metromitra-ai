# MetroMitra AI — REST API Documentation

Base URL: `/api/v1`

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Service health, DB connectivity (`connected` \| `unavailable`), Gemini config status |
| `POST` | `/auth/register` | Public | Register a new commuter account (`scrypt` password hashing, HMAC session token) |
| `POST` | `/auth/login` | Public | Authenticate email + password and issue HMAC-SHA256 session token |
| `POST` | `/auth/guest` | Public | Issue a guest commuter session token |
| `GET` | `/auth/me` | Bearer Token | Validate active session token and return user/guest claims |
| `GET` | `/admin/overview` | Admin Token / Role | Dataset verification audit summary and line status counts |
| `GET` | `/lines` | Public | Returns all 3 Pune Metro lines (Purple L1, Aqua L2, Pink L3) with operator, color, and verification status |
| `GET` | `/lines/:lineId/stations` | Public | Returns stations for `PURPLE_LINE_1`, `AQUA_LINE_2`, or `PINK_LINE_3` |
| `GET` | `/pink-line/stations` | Public | Returns Pink Line 3 metadata and all 23 PMRDA alignment stations |
| `GET` | `/pink-line/status` | Public | Station verification status counts and Pink Line advisories |
| `GET` | `/stations/search?q=&lineId=` | Public | Search stations by name, ID, alias, Marathi, or Hindi name |
| `GET` | `/stations/:id` | Public | Station details, accessibility, last-mile, crowd, and alerts |
| `POST` | `/journey/plan` | Public | Dijkstra shortest-path route calculation (`origin`, `destination`, `preference`, `operationalOnly`) |
| `POST` | `/journey/compare` | Public | Compares `fastest`, `fewest_transfers`, `less_walking`, `accessible` preferences |
| `GET` | `/interchange/district-court` | Public | Verified District Court interchange connections to Purple Line 1 & Aqua Line 2 |
| `POST` | `/last-mile/recommend` | Public | Static estimated last-mile options (`station`, optional `mode`) |
| `GET` | `/crowd/insights` | Public | Crowd observations explicitly tagged `SIMULATED_DEMO` or `VERIFIED_HISTORICAL` |
| `GET` | `/alerts` | Public | Service alerts and verification notices |
| `GET` | `/accessibility` | Public | Step-free, elevator, tactile, and Braille specifications |
| `POST` | `/ai/chat` | Public (Rate-Limited) | Gemini AI Mobility Copilot (`message`, `language`: `en`\|`hi`\|`mr`, `origin`, `destination`) |
| `GET`/`POST` | `/user/preferences` | `x-user-id` (+ optional Bearer) | Get or update user preferences in PostgreSQL |
| `GET`/`POST` | `/user/history` | `x-user-id` (+ optional Bearer) | Read or record journey search history |
| `GET`/`POST`/`DELETE` | `/user/saved-routes` | `x-user-id` (+ optional Bearer) | Manage saved routes |
