# Territory Command — Product Requirements Document (PRD)

> A mobile-first, map-first territory management app for direct marketers and field teams. Shows your real-time location and movement, tracks coverage, and turns territory work into measurable progress.

---

## 1. Vision

Create a simple, fast, and beautiful app that lets a field marketer take full control of a territory. When the user opens the app they should immediately know: where they are, what parts of their territory are done, what remains, and the best next steps — all on a live map.

Key feelings to deliver: clarity, control, momentum, pride.

---

## 2. Principles (Design & Product)

1. **Map-first**: everything starts and is solved on the map.
2. **Minimal friction**: one-tap visit logging, voice notes, minimal forms.
3. **Offline-first, sync-later**: the app works when network is weak; syncs reliably when connected.
4. **Real-time where it matters**: location, visit state, and team assignments update in near-real-time.
5. **Privacy & consent**: explicit controls for location sharing (only during work sessions), clear data retention policy.
6. **Low battery footprint**: efficient GPS sampling and smart location modes.
7. **Single-user MVP, multi-user ready**: ship for one user first, design for teams later.

---

## 3. Goals & Success Metrics

**Primary goals (MVP):**

* Let a user define a territory and draw its borders.
* Let a user log visits quickly and accurately.
* Show territory coverage visually with progress lines and colored micro-zones.
* Show the user’s live location & movement on the map.
* Provide simple daily planning and completion stats.

**Success metrics:**

* Time to log a visit ≤ 10 seconds (target for majority of visits).
* % of territory visually covered increases daily for active users.
* DAU/MAU ratio for active field users.
* User retention after 14 and 30 days.
* Sync conflicts < 1% per 1,000 syncs.

---

## 4. Personas

1. **Solo Field Marketer (Primary MVP user)**

   * Age 20–40. Works in streets visiting shops and offices. Needs a fast, reliable tool.
2. **Field Team Lead (Phase 2)**

   * Assigns territories and reviews team coverage.
3. **Manager / Ops (Phase 3)**

   * Aggregates performance across territories, exports reports.

---

## 5. Scope: MVP vs Roadmap

**MVP (must-have):**

* Draw territory boundaries (polygon on map).
* Manual territory import by pincode/ward.
* Subdivide territory into micro-zones automatically (grid or street-based).
* Real-time user location & path line (during ‘work session’).
* Visit logging: type, quick status, notes (text + voice), photo.
* Coverage visualization: segment lines for streets; micro-zone color states.
* Daily plan: nearest uncovered micro-zones and next suggested route.
* Offline capability + sync on connection.
* Basic stats: % complete, visits today, follow-ups.
* Authentication + basic privacy controls.

**Phase 2 (multi-user & collaboration):**

* Multiple users, territory assignment, overlap warnings.
* Live team presence on map (with privacy controls).
* Push notifications for assignments & follow-ups.

**Phase 3 (ops & analytics):**

* Exports (CSV, Excel), reports, heatmaps, CRM integrations.
* Territory templating and bulk territory import.

---

## 6. Key Features (Detailed)

### 6.1 Map & Territory

* Draw polygon tool: freehand, tap-to-add vertices, rectangle, circle.
* Import by administrative unit: pincode / ward / district (where available).
* Save multiple territories and switch between them.

### 6.2 Micro-zones & Coverage

* Auto-split territory into workable micro-zones (user can choose grid size or street-based segmentation).
* Each micro-zone has 3 states: Not visited, Partially covered, Completed.
* Visual indicators and legend on the map.

### 6.3 Live Location & Movement

* Start/Stop a **Work Session** (explicit button). When started:

  * App records location at configurable intervals (e.g., every 5–15s) and draws a path line.
  * Map shows a ping and a trailing path that updates in real-time.
  * User can pause tracking to preserve battery.
* Work sessions must be explicit to respect privacy.

### 6.4 Visit Logging (Lightning-fast)

* Tap on map > Add Visit OR tap from a nearby suggested list.
* Minimal fields: type (shop/corporate/industry/residence), name (optional), quick result (Interested / Not interested / Follow-up), notes (text/voice), photo.
* Tags for quick filtering (e.g., high-potential, blocked, demo done).

### 6.5 Coverage Lines and Street Completion

* As the user walks/visits, the map marks street segments as covered.
* A street is marked ‘covered’ when the user’s path overlaps > X% of that segment (configurable).
* Visually show completed lines vs remaining lines.

### 6.6 Daily Planner & Suggested Route

* Before starting, app displays: nearest uncovered micro-zones, high-potential locations, and an optimized short route.
* Route optimization is lightweight (local TSP heuristic) — only suggests next targets, not full routing.

### 6.7 Offline & Sync

* All user actions stored locally with change log.
* Two-way sync: local -> server and server -> local.
* Conflict resolution: last-write-wins for non-critical fields; prompt user for conflicting visit edits.

### 6.8 Notifications & Reminders

* Local reminders for follow-ups.
* Push notifications for assignments (phase 2).

### 6.9 Security & Privacy

* Auth: phone + OTP (MVP) or email/password.
* Location consent dialog; ability to share location only in work sessions.
* Data wipe and account deletion flow.
* Encrypted at rest and in transit.

---

## 7. User Flows & Main Screens

1. **Onboarding**

   * Welcome → Permissions (location) → Quick setup: draw territory or import by pincode → Quick tour.
2. **Home / Map screen (default)**

   * Top bar: territory selector, session Start/Stop, search.
   * Map: territory border, micro-zone colors, visit pins, user location & path.
   * Floating action: Add Visit / Plan Route.
3. **Visit Quick Add modal**

   * Minimal inputs + voice note + photo.
4. **Daily Planner**

   * List of suggested targets with distance and estimated time.
5. **History / Stats**

   * Timeline of visits, completion % and simple charts.
6. **Settings**

   * Work session preferences, GPS sampling, privacy toggles, sync status.

---

## 8. Data Model (Core Entities)

* **User**: id, name, phone, auth, settings, last_active
* **Territory**: id, name, polygon, owner_user_id, meta (pincode, source)
* **MicroZone**: id, territory_id, polygon, status (0,1,2), last_updated
* **Place (Visit target)**: id, microzone_id, lat, lng, name, type, tags
* **Visit**: id, place_id (nullable), lat, lng, timestamp, user_id, status, notes, photo_refs
* **WorkSession**: id, user_id, start_ts, end_ts, path_ref
* **PathSegment**: id, worksession_id, geojson_line, covered_percent
* **SyncLog**: id, object_type, object_id, change_ts, state

---

## 9. APIs (Examples)

* `POST /api/v1/auth/login` - phone OTP
* `GET /api/v1/territories` - list territories for user
* `POST /api/v1/territories` - create territory (polygon)
* `POST /api/v1/visits` - log visit (returns visit id)
* `POST /api/v1/work-sessions/start` - start live session
* `POST /api/v1/work-sessions/{id}/location` - stream location pings (or use WebSocket)
* `GET /api/v1/territories/{id}/coverage` - returns micro-zone coverage

**Realtime**: WebSocket or a realtime DB (e.g., Firebase Realtime DB / Firestore with presence) to stream location updates and small state changes.

---

## 10. Real-time Design (How "live" works)

* **Work Session streaming**: while a session is active, the client sends small location pings via WebSocket (or HTTP batching) every N seconds. The server validates and broadcasts aggregated updates to team members (Phase 2).
* **Movement visualization**: the client renders a local path immediately. Server returns authoritative path segments on sync for de-duplication.
* **Street coverage marking**: client computes local overlap with street segments and updates micro-zone status locally; synced to server.
* **Optimistic UI**: actions appear immediate; server confirms later. Conflicts are rare and surfaced gently.

---

## 11. UX & UI Guidelines

* Use large map area, minimal chrome.
* One primary CTA: Start Work / Stop Work.
* Quick-add must be within one tap from map.
* Use color language consistently: Red (unvisited) > Yellow (partial) > Green (done).
* Provide haptic feedback for key actions (visit logged, micro-zone completed).

---

## 12. Non-Functional Requirements

* **Battery**: adaptive GPS sampling; reduce to background mode when stationary.
* **Offline**: full offline read/write; conflict resolution described above.
* **Latency**: map interactions < 100ms, location updates visible locally instantly.
* **Storage**: local DB (SQLite / Realm) with encryption.
* **Scale**: design backend for many small writes (location pings) per user.

---

## 13. Privacy & Legal

* Clear consent for location recording and data retention policy.
* Work-session default: only record location during explicit sessions.
* Right to delete account & data. Export data (CSV) option.
* If operating in EU or handling EU users, add GDPR compliance steps.

---

## 14. Analytics & Telemetry

* Track: visits logged, session length, territory completion rate, app crashes.
* Use analytics to tune default GPS sample rate and suggested route heuristics.

---

## 15. Acceptance Criteria & Example Tests

**AC-1**: User can draw a territory polygon and save it.
**AC-2**: User can start a work session and see their live location and a path drawn on the map.
**AC-3**: User can log a visit with minimal fields in < 15s in normal conditions.
**AC-4**: App shows micro-zone coverage and updates state after sufficient path overlap.
**AC-5**: App persists all actions offline and syncs when online with no data loss.

**Manual tests**: offline visit logging and sync; conflict simulation (two edits); long session battery drain.

---

## 16. Implementation Notes & Suggested Tech

**Client**: React Native or Flutter (single codebase for Android+iOS). Use native location APIs for best battery.
**Local DB**: Realm or SQLite with an ORM.
**Maps**: Mapbox (recommended) or Google Maps. Mapbox offers better offline map support and styling.
**Realtime**: WebSocket server (e.g., socket.io) or Firebase Realtime DB for faster build.
**Backend**: Node.js / Python microservice with Postgres + PostGIS for territory geometry operations.
**Hosting**: AWS / GCP. Use S3 for photos.
**Auth**: Phone OTP (Twilio / Firebase Auth) for MVP.

---

## 17. Rollout & Beta Plan (no dates)

1. Internal alpha for single user: test drawing, logging, sessions.
2. Closed beta with 5–10 field users (manual feedback, battery, edge-cases).
3. Expand to team features and integrations.

---

## 18. Monitoring & Maintenance

* Monitor crash rates with Sentry.
* Monitor API health and write load.
* Daily cleanup job for stale work sessions.

---

## 19. Open Questions (to decide now)

* Default GPS interval during sessions: 5s/10s/15s?
* Micro-zone segmentation strategy: fixed grid vs street-based?
* Will the app support vehicle tracking vs walking tracking differently?

(Decisions below can be made quickly during design sprint.)

---

## 20. Next Deliverables (Concrete)

* Finalize MVP feature list (strip anything not needed for single-user flow).
* Create 6 mid-fidelity screens: Onboarding, Map Home, Draw Territory, Quick Add Visit, Daily Planner, History.
* Prepare API contract for backend team.
* Prepare test matrix for alpha.

---

### Appendix: Quick user stories (MVP)

* As a field marketer, I want to draw my territory so I can see my area of responsibility.
* As a field marketer, I want to start a work session so the app can track my path.
* As a field marketer, I want to mark a shop as visited with one tap so I move faster.
* As a field marketer, I want the app to show completed streets so I know what’s left.
* As a field marketer, I want the app to work offline so I can use it in low-network areas.

---

*End of PRD — Territory Command*
