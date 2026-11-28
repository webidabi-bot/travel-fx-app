# Travel FX

Travel currency converter and local trip wallet, built with Expo SDK 58 and Expo Router.

**v0.1.0 — MIT-licensed source release.** Includes a browser preview; signed mobile
builds and app-store distribution are not included. See [release notes](RELEASE.md).

## Run it

```bash
npm ci
npx expo start
```

Scan the QR code with Expo Go on a phone, or press `w` for the web preview.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npx expo-doctor
```

## Layout

- `src/app/` — screens (Expo Router): `(tabs)/` Convert and Trip with the bottom tab bar; `expense.tsx` add or edit
  an expense; `new-trip.tsx`; `currencies.tsx` currency picker; `onboarding/` first-run setup (welcome, home currency,
  switching on arrival, offline rates). New installs start in onboarding.
- `src/db/` — the on-device SQLite database: `schema.ts` tables and migrations, `trips.ts` queries. Rows use UUIDs, timestamps and soft deletes; all trip records stay on the device.
- `src/state/trip.tsx` — the trip in progress and its expenses, for the screens.
- `src/components/` — amount cards, quick amounts, number pad, icons.
- `src/lib/` — conversion, number-pad rules, the currency list, the rates file format, the time-zone table and trip
  sums; no React, easy to test.
  `region.ts` reads the phone's time zone and region to detect the local currency and suggest a home currency.
- `src/state/rates.tsx` — downloads the daily rates file, keeps the last good copy on the device, falls back to the bundled snapshot.
- `src/state/settings.tsx` — local and home currency, saved on the device.
- `src/theme/tokens.ts` — standalone dark/light palettes, typography and spacing.

## Rates

Daily European Central Bank reference rates, published unmodified by
the public reference-rates feed at
`https://webidabi-bot.github.io/travel-fx-rates/latest.json`. The app shows "Source: ECB statistics",
as the ECB's reuse terms require. `src/lib/bundled-rates.json` is a real dated copy so the first
launch works offline; refresh it from that URL before each store release.

## Web preview

The database uses expo-sqlite, whose web version is alpha. `metro.config.js` adds what it needs for local preview;
a web host would also need the `Cross-Origin-Embedder-Policy: credentialless` and
`Cross-Origin-Opener-Policy: same-origin` headers. The iOS and Android apps don't need any of this.

## Not ready for the stores yet

- Bundle ID `com.example.travelfx` is a non-production placeholder; select an owned identifier before signing a store build.
- App icon and splash images are still Expo's defaults.

## Trip wallet

The Trip tab lists completed trips below the active trip (or the start-trip button).
Open one to inspect its saved totals, category filters and expenses. Completed trips
are read-only; **back to trips** returns to the active trip without changing it.
No database migration is required for this addition: ended trips already existed
in the local database.

The rates publisher is configured for GitHub Pages and its manual publication
succeeded on November 28, 2026. The bundled snapshot is dated November 27, 2026.
See `REVIEW.md` for verified flows and remaining release limitations.

## Dependency security

This release uses Expo SDK 58 with its matching React Native and Router versions.
The lockfile and one scoped security override are documented in `DEPENDENCIES.md`.
Run `npm audit` after a clean install to check the resolved dependency tree.
This repository starts from a clean source snapshot with neutral commit metadata.

## License

[MIT](LICENSE). Copyright (c) 2026 Travel FX contributors.
