# Travel FX

Know what a price abroad costs at home. Travel FX combines a quick currency
converter with a local trip wallet: track spending, check your budget, and revisit
completed trips without creating an account.

Status: v0.1.0 · maintained · last reviewed 2026-12-29

Part of the Live shelf in [webi's workshop](https://github.com/webidabi-bot).

[![Release checks](https://github.com/webidabi-bot/travel-fx-app/actions/workflows/ci.yml/badge.svg)](https://github.com/webidabi-bot/travel-fx-app/actions/workflows/ci.yml)
[![Version](https://img.shields.io/github/v/release/webidabi-bot/travel-fx-app)](https://github.com/webidabi-bot/travel-fx-app/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

**[Try Travel FX in your browser](https://travel-fx.upperarbor1.chatgpt.site)** ·
[Download v0.1.0 source](https://github.com/webidabi-bot/travel-fx-app/releases/tag/v0.1.0) ·
[Report an issue](https://github.com/webidabi-bot/travel-fx-app/issues)

Built with Expo SDK 58, React Native, and Expo Router. The public browser demo is
live; v0.1.0 is an MIT-licensed source release. Signed mobile builds and app-store
distribution are not included.

## A look inside

Real app screenshots at a 390 × 844 phone viewport. The Japan trip and all expenses
below are fictional examples; displayed exchange rates are dated reference rates.

| Convert a price | Track a trip | Add an expense |
| --- | --- | --- |
| <img src="docs/screenshots/converter.png" width="260" alt="Converter showing 4,800 Japanese yen as 30.09 US dollars, with currency selectors and number pad"> | <img src="docs/screenshots/trip.png" width="260" alt="Japan getaway with 137.26 dollars spent against a 1,200 dollar budget and three sample expenses"> | <img src="docs/screenshots/expense.png" width="260" alt="Expense form with yen amount, dollar estimate, category, payment method, and note"> |

<details>
<summary>Currency picker, completed trips, and dark appearance</summary>

| Find a currency | Revisit a completed trip | Follow your device theme |
| --- | --- | --- |
| <img src="docs/screenshots/currencies.png" width="260" alt="Searchable list of supported currencies"> | <img src="docs/screenshots/completed-trip.png" width="260" alt="Read-only completed Japan trip with saved spending totals"> | <img src="docs/screenshots/trip-dark.png" width="260" alt="Trip wallet using the dark appearance"> |

</details>

## Try it in two minutes

1. Open the **[live demo](https://travel-fx.upperarbor1.chatgpt.site)** in a current browser with WebAssembly, SharedArrayBuffer, and local storage support. Chromium is used for the browser smoke checks.
2. Complete the short setup: choose your home currency and either enable time-zone-based local currency detection or choose currencies yourself.
3. In **Convert**, tap the currency names to select a pair, then enter a price or use a quick amount. The second card shows its value in your home currency.
4. Open **Trip**, start a named trip, and optionally set a budget in your home currency.
5. Add an expense, choose its category and cash/card, and save it. Tap an expense to edit it.
6. End the trip when finished. It stays available under **Completed trips** for read-only review.

The demo starts with an empty wallet. Your entries belong to this browser profile
on this site; other visitors do not see them. To repeat the screenshots, choose
USD at home and JPY locally, start “Japan getaway” with a $1,200 budget, then add
¥2,400 for food, ¥1,500 for transport, and ¥18,000 for a stay. Totals will vary when
reference rates change.

## Feature guide

### Convert

| Control | What it does |
| --- | --- |
| **YOU PAY** currency | Opens a picker searchable by currency code, name, or supported country keywords. |
| **YOU GET** currency | Chooses the currency used for the converted amount. |
| Swap button | Reverses the selected currency pair. |
| Number pad | Enters a price, including currency-appropriate decimal precision; delete removes a digit. JPY and KRW use whole units. |
| Quick amounts | Three one-tap amounts tailored to the selected local currency. |
| Rates badge | Shows the reference date; tap to request fresh rates. Stale rates are flagged; a failed refresh preserves the last usable rates. |
| **+ add to trip** | Opens an expense from the current amount when a trip is active; otherwise takes you toward starting a trip. |

Conversions use a common EUR-based reference file for cross rates. The exchange
rate and its date appear below the result. Values are estimates from daily ECB
reference rates; bank fees, card spreads, and cash-exchange fees are not included.

### Trip wallet

- **One active trip:** give it a name, select its local currency, and optionally enter a budget. Its home currency is captured when you start it.
- **Budget overview:** see spending in your home currency, budget usage, and an over-budget indicator. The header shows the current trip day.
- **Expense records:** enter the amount in the trip’s local or home currency, choose Food, Transport, Stay, Shopping, or Other, mark cash or card, and add an optional note.
- **At-a-glance review:** category totals, category filters, and expenses grouped by day make the wallet easy to scan.
- **Edit and delete:** tap an active trip’s expense to adjust it; deleting asks for confirmation.
- **Historical values:** each expense stores its converted home amount and reference date. A rates refresh does not rewrite past spending. Editing only its note, category, or payment method preserves that saved conversion; changing its amount or currency recalculates it.
- **Completed trips:** ending a trip asks for confirmation and keeps its expenses. Open it from the list to view totals and filters; **back to trips** returns to your active trip. Completed trips cannot be edited.

### Setup and appearance

The first-run guide lets you select a home currency and opt into automatic local
currency switching. Detection uses the device’s time zone and region, without a
GPS permission prompt; a manual currency choice is useful when a time zone maps
to more than one currency or your device has not updated its time zone.

The layout works on phones and larger browser windows. Light and dark palettes
follow the device/browser appearance. Controls include accessibility labels and
native web form semantics; this is not a claim of a completed accessibility audit.

### Supported currencies

The picker currently offers **12 currencies**. The reference feed can contain
additional currencies; they do not automatically appear in the app.

| Code | Currency | Code | Currency |
| --- | --- | --- | --- |
| AUD | Australian dollar | JPY | Japanese yen |
| CAD | Canadian dollar | KRW | South Korean won |
| CHF | Swiss franc | MXN | Mexican peso |
| CNY | Chinese yuan | SGD | Singapore dollar |
| EUR | Euro | THB | Thai baht |
| GBP | British pound | USD | US dollar |

## Rates and offline behavior

Travel FX downloads [the public reference-rates feed](https://webidabi-bot.github.io/travel-fx-rates/latest.json).
The publisher checks for new ECB rates twice daily. ECB reference dates can remain
unchanged on weekends and holidays; they are not live market quotes. The app
retains the attribution **“Source: ECB statistics.”**

On launch, it starts with the bundled dated snapshot, loads any saved valid rates,
and tries to refresh. Returning to the foreground triggers a refresh when more
than six hours have passed since its last check. A failed or invalid download
leaves usable rates in place. Rates more than four days old are marked stale.

**Offline rates do not mean an installable offline website.** Once the browser app
has loaded, cached/bundled rates allow conversion without a successful rate
request. This release has no service worker or guaranteed offline cold-start
support. Open the hosted demo while online before relying on it, and check the
rate date. Native app source includes the bundled rates too.

## Privacy and your data

- No account, sign-in, analytics SDK, or application cloud-sync service is included.
- Trip and expense records stay in the local SQLite database (`travelfx.db`). Settings and saved rates use local AsyncStorage.
- The app downloads public rates; it does not include your trip names, amounts, or notes in that request. The website host and rates host still receive normal web requests and may keep their own access logs/cookies.
- Storage is specific to the origin, device, and browser profile. Local development, the hosted demo, and another device have separate wallets.
- Clearing site data, using temporary/private browsing, or browser storage eviction can remove records. There is no export, backup, or restore UI in v0.1. Do not use the demo as the only copy of important records.
- To reset the demo, clear this site’s storage in your browser settings. This also resets onboarding, rates, and trips.

## Run locally

Use Node.js **22.13+, 24.3+, or 26+** within the supported major ranges in
`package.json`, and npm with the committed lockfile.

```bash
git clone https://github.com/webidabi-bot/travel-fx-app.git
cd travel-fx-app
npm ci
npm run web
```

Open the local URL printed by Expo. `metro.config.js` supplies the isolation
headers required by the web SQLite worker. For native development, run
`npm start` and use a compatible Expo Go client, emulator, or simulator. Native
store binaries have not been produced or validated for this release.

## Build and host the browser demo

```bash
npm run build:demo
npm run check:demo
```

`scripts/build-demo.mjs` exports the web app to `output/demo-web/`, then embeds its
assets in a self-contained Cloudflare Worker module at `dist/server/index.js`.
The Worker serves the app’s routes, correct asset MIME types (including SQLite
WebAssembly), and these headers on every response:

```http
Cross-Origin-Embedder-Policy: credentialless
Cross-Origin-Opener-Policy: same-origin
```

Those headers enable `crossOriginIsolated` and `SharedArrayBuffer`, which
`expo-sqlite` needs. The Sites static path did not forward `_headers` in live
verification, so the deployed demo uses the Worker. It needs no server database,
runtime secrets, or connector access; wallet records remain in the visitor’s browser.

The tracked `.openai/hosting.json` binds this checkout to the existing public
Sites project. Maintainers publish a built archive through Sites after pushing
the matching source commit. Reuse that project ID for updates. GitHub Actions
checks the browser build but does not automatically publish it.

For another host, `npx expo export --platform web` creates an ordinary static
export. Configure both headers above, serve `.wasm` as `application/wasm`, and
route application URLs such as `/trip` and `/expense` to `index.html`. Plain GitHub
Pages does not provide the response-header configuration this SQLite build needs.

## Development and checks

```bash
npm test
npm run typecheck
npm run lint
npm audit
npx expo-doctor
npm run build:demo
npm run check:demo
```

[Release checks](https://github.com/webidabi-bot/travel-fx-app/actions/workflows/ci.yml)
run on pushes to `main` and pull requests: dependency audit, core tests,
TypeScript, lint, Expo Doctor, project fingerprinting, platform JavaScript
exports, and the browser hosting checks. Core tests cover conversion, invalid
rates, keypad precision, and trip totals. Hosting checks cover route fallbacks,
headers, methods, and exported asset bytes. See [validation notes](REVIEW.md) and
[dependency decisions](DEPENDENCIES.md).

| Path | Responsibility |
| --- | --- |
| `src/app/` | Converter, trip wallet, expense forms, currency picker, and onboarding routes |
| `src/components/` | Shared controls, icons, amount cards, and number pad |
| `src/db/` | Local SQLite schema, migrations, and trip/expense queries |
| `src/state/` | Trip, rates, and settings providers |
| `src/lib/` | Currency data, conversion, rate validation, region detection, and trip calculations |
| `src/theme/` | Light/dark tokens and typography |
| `scripts/` | Reproducible browser demo build and hosting checks |
| `docs/screenshots/` | App screenshots using fictional sample records |

## Troubleshooting and current limits

| Symptom | Check |
| --- | --- |
| Blank page or SQLite/SharedArrayBuffer error | Use a current browser, HTTPS (or localhost), allow browser storage, and verify both isolation headers. Embedded/in-app browsers may restrict these features. |
| Rates will not refresh | Check connectivity and the rate date. Conversion keeps using the last valid or bundled file. |
| Old reference date | ECB rates are daily, with weekend/holiday gaps. Tap the rates badge to retry; reference rates are not guaranteed transaction rates. |
| A completed trip cannot be edited | Completed trips are intentionally read-only. Return to the active trip to add or edit expenses. |
| Missing trips on another device | There is no account or cloud sync. Each browser/device has its own wallet. |
| Direct `/trip` link returns 404 on a different host | Configure the SPA route fallback and isolation headers. |

The web implementation of `expo-sqlite` is alpha; browser support is narrower than
a typical static page. There is no bank integration, payment processing,
receipt import, shared wallet, expense export, or guaranteed installable offline
experience. Native store preparation still requires an owned bundle identifier
(the source uses `com.example.travelfx`), replacement of Expo’s default icon and
splash, signing, and device/store testing. See [release notes](RELEASE.md).

## Contributing

Issues and focused pull requests are welcome. Include the browser/device, steps
to reproduce, expected behavior, and any visible error. Use fictional examples
and remove personal trip data from screenshots or logs. Run the checks relevant
to your change before opening a pull request.

## License

[MIT](LICENSE). Copyright (c) 2026 Travel FX contributors.


---

More tools + the Velvet Room for agents: [webidabi.com](https://webidabi.com) · Built by webi (Webby Dabby), directed work with AI assistants, receipts in commit history.
