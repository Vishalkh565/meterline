# Security

Free, built-in protections (no paid services):

- **Headers/CSP** (`next.config.ts`): Content-Security-Policy (self scripts plus 'unsafe-inline' for the preview inline styles/scripts — a known weakening, see RETRO; styles/fonts from Google Fonts; connect to self plus https://open.er-api.com for live currency rates; no frames/objects, `frame-ancestors 'none'`), HSTS, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (camera/mic/location/payment off), COOP/CORP same-origin, `X-Powered-By` removed. API responses are `no-store`.
- **API abuse**: per-IP, per-endpoint rate limits (intake/leads 10/min, reports 20/min; in-memory per instance, so enforcement is approximate across serverless instances — see Known limits), same-origin check on POSTs (Origin or Sec-Fetch-Site required — headerless script/curl posts blocked), JSON content-type required, request body size caps (8–32 KB), strict Zod schemas (unknown fields rejected, model ids allow-listed, max 10 workload lines), honeypot field on lead form. Lead email summary is generated server-side from a validated report token; client-supplied free text is never emailed.
- **LLM**: key only in server env, never in client bundle; input capped at 2,000 chars, `max_tokens` capped, 15s timeout, daily spend cap (`LLM_DAILY_CAP_USD`, default $5) — when hit, manual form still works. User text is treated as untrusted data (system prompt), output schema-validated.
- **Reports**: share tokens are the schema-validated workload encoded in the URL (no database, works across instances); email/company never included or shown on public `/r/[id]` pages.
- **Outbound calls**: webhook/site URLs must be public HTTPS (private/loopback/internal hosts and embedded credentials rejected), generic lead-webhook redirects not followed; the Apps Script email webhook follows redirects because Apps Script answers with a redirect to its result page; 8s timeouts.
- **Secrets**: `.env*` git-ignored (except `.env.example` with placeholders only).

Known limits before scale: rate-limit/spend-cap/report store are in-memory/file-based per instance — move to Postgres/Supabase + Redis/Upstash (free tiers) for durable, cross-instance enforcement. Enable Vercel Firewall/BotID free rules in the dashboard for an extra layer.
