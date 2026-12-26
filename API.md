# API

All endpoints are same-origin browser APIs. Cross-origin or headerless
POSTs are rejected (403), bodies must be JSON under the size caps, and
every payload is validated with strict Zod schemas (unknown fields
rejected). Per-IP rate limits apply per endpoint.

## POST /api/intake

Plain-English workload extraction. Rate limit 10/min, body cap 8 KB,
text max 2,000 characters.

Request: `{ "text": "Support bot on Claude Sonnet, 100k chats/month, 1500 input tokens, long system prompt, 30% can wait overnight" }`

Response 200: `{ "lines": [WorkloadLine], "inferred": ["requests"], "source": "local" }`

With `OPENAI_API_KEY` set, an LLM extracts into the same schema
(15 s timeout, daily spend cap `LLM_DAILY_CAP_USD`, default $5).
Without a key, when the cap is hit, or if the LLM call fails, a
deterministic local parser (`lib/parse.ts`, no key, no network)
extracts model, volume, tokens, shares, task type and quality, and
marks every guessed field in `inferred`. The user reviews and edits
all fields before any maths runs. No AI ever does arithmetic.

Errors: 400 invalid text, 403 cross-origin, 429 rate limited.

## POST /api/reports

Creates a public shareable report. Rate limit 20/min, body cap 32 KB,
1–10 workload lines.

Request: `{ "lines": [WorkloadLine] }`

Response 200: `{ "id": "<token>", "url": "/r/<token>" }`

The token is the workload itself, base64url-encoded and
schema-validated on read, so share links work across serverless
instances with no database. Email and company are never included.
`GET /r/[id]` renders current vs optimised spend and annual savings;
`GET /r/[id]/opengraph-image` renders the OG/Twitter card.

## POST /api/leads

Lead capture after results. Rate limit 10/min, body cap 8 KB, honeypot
field must be empty.

Request: `{ "email": "...", "company": "...", "role": "...", "spendBand": "...", "reportId": "<token>", "website": "" }`

Response 200: `{ "ok": true, "stored": false, "emailed": false }`

Live email route: `EMAIL_WEBHOOK_URL` + `EMAIL_WEBHOOK_SECRET` post to the
free Google Apps Script backend in `apps-script/` (redirects followed,
because Apps Script redirects to its result page); the visitor gets the
report email with the public `/r/[id]` link and the owner gets a copy.
Alternatives: `LEAD_WEBHOOK_URL` (public HTTPS, redirects not followed)
for lead storage, or `RESEND_API_KEY` / `RESEND_FROM` for email. With none
configured the UI says email is not configured and offers Download report /
Copy summary — no fake "email sent" claim.

## WorkloadLine

`{ modelId, requests, inputTokens, outputTokens, taskType, quality, prefixShare, waitShare, easyShare }`
— modelId from the 18-model catalogue (6 providers × flagship/mid/small),
taskType one of chat/classification/summarisation/code/rag/agentic,
quality one of flagship/mid/small, shares 0–1. See `lib/schema.ts`.
