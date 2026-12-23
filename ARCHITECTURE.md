# Architecture
```mermaid
flowchart LR
 A[Plain English] --> B[/api/intake LLM+Zod/]
 B --> C[Review/edit form localStorage]
 C --> D[Deterministic cost engine]
 D --> E[Results + levers]
 E --> F[/api/reports share URL + OG/]
 E --> G[/api/leads webhook/Resend/]
```
Stack: Next.js+TypeScript justified: one repo, serverless LLM proxy (no client secrets), OG image route, type-safe schema. LLM bounded: 2000 chars, 15s timeout, per-IP rate limit, $5/day cap (in-memory counter; use Redis/Upstash in prod). No key / cap hit / LLM failure falls back to a deterministic local parser (lib/parse.ts) plus the manual form. 10k reports/day: move reports/leads to Postgres (Neon/Supabase), Redis rate limit/cap, cache OG, queue email.
Design reference: supplied Instagram references (cinematic Three.js sites, particle fields, violet ribbons, silver fog, huge type, unbroken camera flight; 3D tools incl. Three.js/Babylon/PlayCanvas). Implemented original Three.js pinned 230vh scroll flight: up to 6,500 particles (1,500 on phones) morph sphere -> ribbons -> meter dial, camera dolly/orbit by scroll progress, sticky chapters SPEND/ROUTE/SAVE. Lazy-loaded after first paint/scroll (skipped on save-data), DPR capped 1.0 phones / 1.5 desktop, paused offscreen, reduced-motion static frame. One small 3D moment, tool stays usable below.
