# Tests
Run: npm test
Files: tests/engine.test.ts — 17 tests: providers/tiers, base cost, optimised<base, lever sum=no double-count, zero requests, caching, batch, annual, savings-message thresholds and boundaries, schema valid/invalid (2 LLM-output validation), candidates respect the required quality tier (cheapest first), out-of-range easy/prefix/wait shares are clamped so savings cannot be inflated, multi-line totals aggregate without double counting, and lever toggles (all off keeps base cost, disabling one lever never increases saving).
tests/security.test.ts — 9 tests: forwarded-IP parsing, same-origin POST checks (including no-origin), streamed body size cap, public-HTTPS webhook URLs, 128-bit report IDs, schemas rejecting unknown fields / unknown models, and stateless share tokens (round-trip recomputes the default saving, tampered tokens rejected).
tests/parse.test.ts — 4 tests: local plain-English parser (placeholder example, model/volume/shares, per-day conversion marked inferred, schema-valid output with guesses marked).
tests/atlas.test.ts — 4 tests: Model Atlas has 20 unique stops, every stop names its model/maker/place/country, coordinates are valid latitude/longitude, and each pin's map x/y matches the equirectangular projection of its lat/lon so pins cannot drift from the places they label.
Total: 34 tests, all passing as of 2026-12-25.
