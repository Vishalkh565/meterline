# Tests
Run: npm test
Files: tests/engine.test.ts — 15 tests: providers/tiers, base cost, optimised<base, lever sum=no double-count, zero requests, caching, batch, annual, savings-message thresholds and boundaries, schema valid/invalid (2 LLM-output validation), candidates respect the required quality tier (cheapest first), out-of-range easy/prefix/wait shares are clamped so savings cannot be inflated, and multi-line totals aggregate without double counting.
tests/security.test.ts — 7 tests: forwarded-IP parsing, same-origin POST checks (including no-origin), streamed body size cap, public-HTTPS webhook URLs, 128-bit report IDs, and schemas rejecting unknown fields / unknown models.
tests/parse.test.ts — 4 tests: local plain-English parser (placeholder example, model/volume/shares, per-day conversion marked inferred, schema-valid output with guesses marked).
Total: 28 tests, all passing as of 2026-12-23.
