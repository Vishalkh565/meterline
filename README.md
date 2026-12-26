<p align="center"><img src="public/logo.png" alt="Meterline" width="420"></p>

# Meterline — LLM Cost Optimizer

**Live:** https://meterline-umber.vercel.app
**GitHub:** https://github.com/Vishalkh565/meterline

For founders and engineering leads paying LLM API bills: describe your workload in plain English (or enter it directly), review the assumptions, and see current vs optimised spend with the saving split across five levers — model downgrade, routing easy requests to a cheaper model, prompt caching, batch processing, and committed-use pricing. No login. Every report gets a public shareable URL with an OG/Twitter card.

Default example: **$900/month → $37/month optimised, $10,350/year saved**, with every assumption visible and editable.

![Meterline home](https://meterline-umber.vercel.app/screenshots/home.png)

![Meterline intake](https://meterline-umber.vercel.app/screenshots/results.png)

## How it works

1. **Intake** — plain-English description extracted into a strict Zod schema (`/api/intake`): LLM when a server key is configured, otherwise a deterministic local parser (`lib/parse.ts`, no key, no network) that marks every guessed field. Manual form always available. Input capped at 2,000 characters, per-IP rate limit, $5/day LLM spend cap.
2. **Review** — parsed workload lines are shown for editing before any maths runs.
3. **Engine** — deterministic TypeScript cost engine (`lib/engine.ts`), 6 providers × flagship/mid/small tiers, five levers in fixed order so savings never double-count. No AI does arithmetic.
4. **Report** — top-3 cheaper same-quality options, lever chart, email capture, public share page `/r/[id]` (stateless encoded workload, works across serverless instances; email/company never included).

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # 43 tests: engine + security + local parser + model atlas + catalogue
npm run lint
npm run type-check
npm run build
```

## Environment

All optional locally; the calculator works with no keys. See `.env.example`.

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | Optional LLM intake (server-only); local parser works without it |
| `LLM_DAILY_CAP_USD` | Daily intake spend cap (default 5) |
| `EMAIL_WEBHOOK_URL` / `EMAIL_WEBHOOK_SECRET` | Free Google Apps Script report-email backend (live) |
| `RESEND_API_KEY` / `RESEND_FROM` | Alternative report email |
| `LEAD_WEBHOOK_URL` | Lead captures (HTTPS, no redirects) |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for share/OG links |

Never commit real keys; `.env*` is gitignored.

## Decisions and trade-offs

1. **Next.js + TypeScript** — server routes keep keys private and give an OG-image route; heavier than static, but intake/lead/report APIs need a server.
2. **Deterministic engine, not AI maths** — LLM parses language into a schema; pricing is pure, tested functions. Auditable and reproducible.
3. **Levers in fixed order** — downgrade, route, cache, batch, committed-use, each on remaining spend. Prevents double-counted savings.
4. **Routing 70% of easy requests** — safety margin over maximum theoretical saving; the report should not over-promise.
5. **Stateless share links** — the workload is encoded in the report URL and schema-validated on read, so links work across serverless instances with no database; email/company never included. Durable leads/rate limits would move to Postgres + Redis at scale. See `SECURITY.md`, `ARCHITECTURE.md`.
6. **Design** — final preview design ported live 24 Dec 2026: deep burgundy field (#5c0020), off-white cream curved cards (no pure white), Cormorant Garamond + Space Mono, canvas pixel-Earth scroll journey (25 steps, 20 model stops where they were made, black travel line, night side, north pole, dive inside Earth), Model Atlas, presets, lever toggles, all-currency selector, 12-month forecast, 18-model catalogue, CSV export, sticky savings pill, Before/After slider, pixel-burst, shareable Your-numbers card.

## Security

Strict CSP/HSTS, same-origin POST checks, streamed body caps, strict Zod schemas, per-IP rate limits, honeypot, no secrets in repo. Framework on current patched line (Next 15.5.31, React 19.1.10). Details: `SECURITY.md`.

## Docs

`ARCHITECTURE.md` · `API.md` · `GTM.md` · `UNIT_ECONOMICS.md` · `METRICS.md` · `BUILD_LOG.md` · `RETRO.md` · `CUSTOMER_CONVERSATIONS.md` · `TESTS.md` · `SECURITY.md` · `DEPLOY.md` · `PRICING_SOURCES.md` · `MODEL_TIERS.md` · `LANDING_COPY.md` · `PROMPTS.md`

Deployed free on Vercel Hobby. Built with AI assistance as the brief allows; every number and claim here is from the actual app.
