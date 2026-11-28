# Travel FX v0.1.0 validation notes

Public source release under MIT. No signed mobile binaries or store submission are included.

## Included

- Live daily ECB reference rates with a dated bundled offline fallback.
- Converter, currency selection, onboarding and on-device settings.
- Active trip, budget, expense creation/editing/deletion and category filters.
- Read-only completed trips with saved totals and expenses. Returning from history
  preserves the active trip. No database migration was needed for this view.
- Confirmation before ending trips/deleting expenses, with web and native handling.
- Retained form values and errors after save failures.
- Expense loading waits for the active trip and saved record. Directly opened
  expense/trip forms return to the Trip tab when no navigation history exists.
- Expo SDK 58 dependency update and a scoped fingerprint/minimatch security override.
  See `DEPENDENCIES.md` for the rationale and validation.

## Sanitization

Removed private design references, assistant settings, project-origin comments and
personal bundle identifiers. The demo bundle identifier is `com.example.travelfx`;
replace it with an owned production identifier before signing a store build.
Optional image metadata was stripped without changing the icon's pixel data.

The rates URL is a public, functioning service dependency and is intentionally
retained, as are standard IANA city/time-zone names and ECB source attribution.
This repository begins with a fresh source snapshot and neutral commit metadata.

## Verification

The review checks include a clean install, npm dependency audit, four regression
test groups, type checking, lint, Expo Doctor, fingerprint generation, and
JavaScript exports for web, iOS and Android (not signed native builds). Browser review covers onboarding, live/cached rates,
conversion/swap, expense add/edit/delete, confirmation cancellation, reload
persistence, completed trips and phone-width layout.

## Run locally

```sh
npm ci
npm run web -- --port 8092
```

Open http://127.0.0.1:8092/. Finish onboarding, start a trip, save an expense,
then end the trip. Select it under Completed trips to inspect totals and expenses.

## Before mobile-store distribution

- Validate real iOS/Android builds and devices: native alerts, background/foreground
  rate refresh, SQLite persistence and airplane-mode cold launch. JavaScript export
  and browser checks do not establish those native behaviors.
- Finalize name, owned bundle identifiers, icons/splash, privacy text,
  signed builds and store metadata.
- Recheck the dependency audit and rate snapshot before building for distribution.

The browser SQLite implementation remains alpha and requires COEP/COOP hosting
headers. There is no account system or cloud trip sync in this candidate.

## Public browser demo — November 28, 2026

The public demo is https://travel-fx.upperarbor1.chatgpt.site. It is served by a
self-contained Worker with COEP/COOP headers; the initial static hosting path did
not forward them and was replaced before handoff. The browser reported
`crossOriginIsolated: true` with `SharedArrayBuffer` available.

Live Chromium checks at 390 px cover onboarding, conversion, SQLite trip/expense
creation, reload persistence, expense editing, ending a trip, and completed-trip
review. Screenshots in `docs/screenshots/` use fictional sample records from the
same app source in local preview. The production hosting check verifies every
exported asset byte, SPA routes, headers, MIME type for WASM, HEAD, and 404/405
handling. CI builds and checks this artifact on future pushes.

The browser demo has no service worker or guaranteed offline cold start. Cached
rates work after the app has loaded; clearing browser storage removes its wallet.
