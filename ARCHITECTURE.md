# Architecture
```mermaid
flowchart LR
 A[Plain English] --> B[/api/intake LLM+Zod/]
 B --> C[Review/edit form in page]
 C --> D[Deterministic cost engine]
 D --> E[Results + levers]
 E --> F[/api/reports share URL + OG/]
 E --> G[/api/leads Apps Script email/]
```
Stack: Next.js+TypeScript justified: one repo, serverless LLM proxy (no client secrets), OG image route, type-safe schema. LLM bounded: 2000 chars, 15s timeout, per-IP rate limit, $5/day cap (in-memory counter; use Redis/Upstash in prod). No key / cap hit / LLM failure falls back to a deterministic local parser (lib/parse.ts) plus the manual form. 10k reports/day: move reports/leads to Postgres (Neon/Supabase), Redis rate limit/cap, cache OG, queue email.
Design: final Meterline Preview design ported live 24 Dec 2026 (Vishal approved). Burgundy field #5c0020, cream #f6ead3 curved cards, Cormorant Garamond/Space Mono. Homepage serves the exact approved preview (public/preview.html + preview.css + preview-0.js/preview-1.js, rewritten at `/`) with the Next.js API/report/privacy/terms routes behind it; the React page and components/EarthJourney.tsx remain in the repo but are not the served homepage. Canvas 2D pixel-Earth journey: outline-first intro, far-to-zoom, 25 steps / 20 model stops in preview order, black dotted travel line, orbit/night-side/north-pole scenes, dive through crust/mantle/core into wrinkled-burgundy Inside, Model Atlas with visited progress. Calculator below: countdown, lever sequence, mocked proof (labelled), Orbit 01 intake (4 presets, local parser), Orbit 02 ledger (currency selector, lever toggles, top-3, forecast), Before/After, Orbit 03 receipt (share card, CSV), Orbit 04 catalogue, FAQ. Reduced-motion static fallback, responsive phone/iPad/laptop/desktop.
