# MetroMitra AI — Database Documentation

## Engine & ORM
- **Database:** PostgreSQL
- **ORM:** Prisma (`backend/prisma/schema.prisma`)

## Tables
1. `users` — Commuter identity (`id`, `externalId`, `displayName`)
2. `user_preferences` — Language, default route preference, theme, accessibility flag
3. `metro_lines` — Pink Line 3, Purple Line 1, Aqua Line 2 metadata and verification status
4. `stations` — Canonical station inventory with Marathi/Hindi names, schematic coordinates, optional GPS, and provenance
5. `station_aliases` — Indexed alternate names (e.g., `SPPU`, `Civil Court`, `Infosys Phase 2`)
6. `station_connections` — Directed graph edges with distance, estimated duration, enabled & accessible flags
7. `station_status` — Historical station verification status audit log
8. `interchanges` — District Court transfer walkways between lines
9. `journey_searches` — Recorded commuter journey queries
10. `journey_segments` — Ordered route segments per search
11. `saved_routes` — Bookmarked commuter routes
12. `crowd_observations` — Crowd levels with explicit classification (`SIMULATED_DEMO` / `VERIFIED_HISTORICAL`)
13. `service_alerts` — Line and station advisories
14. `accessibility_features` — Step-free, elevator, ramp, tactile paving, Braille, and gate width records
15. `ai_conversations` & `ai_messages` — AI copilot conversation threads and tool-use logs
16. `transport_modes` — Station-level last-mile transport mode records (`WALKING`, `AUTO_RICKSHAW`, `BUS`, `FEEDER_SHUTTLE`)
