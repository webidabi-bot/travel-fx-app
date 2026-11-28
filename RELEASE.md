# Travel FX v0.1.0

Released November 28, 2026 under the MIT license.

## First public source release

- Convert between 12 supported travel currencies using daily ECB reference rates.
- Use bundled/cached rates when rate downloads are unavailable.
- Choose home/local currencies and optionally follow the phone's time zone.
- Track a local trip budget and categorized expenses.
- Add, edit and delete active-trip expenses; browse completed trips read-only.
- Keep trips and settings on the device, without accounts or cloud trip sync.

## Run

Use a supported Node.js version (see package.json), then:

```sh
npm ci
npm run web
```

For native development, run `npx expo start` with a compatible Expo Go or development
build. See README.md for SQLite web hosting headers and platform limitations.

## Validation and limitations

The dependency audit reports zero known vulnerabilities at release preparation.
Unit tests, TypeScript, lint, Expo Doctor, fingerprint generation and web/iOS/Android
JavaScript exports were checked. Browser flows were exercised separately.

This is a source release, not a signed mobile build or app-store release. Real-device
validation, production bundle identifiers, final artwork, privacy/store metadata and
signing remain before store distribution. The configured `com.example.travelfx`
identifier and default Expo artwork are placeholders.

Rates are daily reference rates, not card rates or live quotes. Source: ECB statistics.
The bundled rate snapshot is dated November 27, 2026. See REVIEW.md and DEPENDENCIES.md.
