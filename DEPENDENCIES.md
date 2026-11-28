# Dependency security — November 28, 2026

The candidate uses Expo 58.1.0, Router 58.0.33, React Native 0.88.1, and the
SDK-compatible module versions selected by `expo install --fix`.

## Remediation

The SDK upgrade and regenerated lockfile resolve the vulnerable router query
parsing and lint/validation dependencies. There is no advisory suppression,
audit exclusion, or forced legacy peer installation.

One scoped npm override remains:

```json
{
  "@expo/fingerprint": {
    "minimatch": "11.0.9"
  }
}
```

The fingerprint package declares minimatch 10.x, which falls within the affected
range for [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249).
The override selects the patched 11.x line only for that tooling dependency.
Its named `Minimatch` API is retained; actual project fingerprint generation was
verified. Review and remove the override when the upstream dependency resolves
to a patched version without it.

Other advisory references:

- https://github.com/advisories/GHSA-qr28-fpjm-wq7f
- https://github.com/advisories/GHSA-mrhx-c7xc-m3w5

## Verification

A clean `npm ci --ignore-scripts` and `npm audit` report zero vulnerabilities.
Unit tests, type checking, lint, Expo Doctor, fingerprint generation and
JavaScript exports are checked separately. This is a point-in-time dependency
audit, not a guarantee against future vulnerabilities or a full security review.

Use a Node.js version supported by the `engines` field in package.json.
