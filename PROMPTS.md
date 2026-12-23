# Prompts
Intake prompt in app/api/intake/route.ts: extract JSON lines matching schema, mark inferred fields. Schema: lib/schema.ts (Zod). Why: structured output + validation, user reviews before maths. Failures: no key/cap/timeout/invalid JSON -> deterministic local parser (lib/parse.ts) with guessed fields marked, manual form always available.
