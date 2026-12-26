# Build log

Hours were not tracked with a timer, so no hour counts are claimed. Entries state what was actually built each day; nothing is backdated.

## 2026-12-22

Built: full Meterline MVP — Next.js + TypeScript, deterministic cost engine (6 providers × flagship/mid/small, five levers in fixed order), plain-English intake with Zod schema and manual fallback, multi-line form, top-3 options, lever chart, lead capture with abuse limits, public share reports with OG cards, submission docs. Design iterated from references: glassy dashboard, cream/burgundy theme, Three.js pinned scroll flight, marquee/grain/glass tiles, audit stamp, savings dial. Security hardening: CSP/HSTS, API guards, same-origin POST checks, body caps, SECURITY.md. Deployed free: https://meterline-umber.vercel.app. Learned: lever order prevents double-counted savings. Blocked: customer conversations, screenshots, public repo.

## 2026-12-23

Built: architectural editorial redesign committed; security scan of repo and live site (found outdated Next/React line, live site behind local security fix); four engine edge-case tests added, suite now 22 passing; GTM, unit economics and metrics expanded to brief length; README and retro completed; framework upgraded to Next 15.5.31 / React 19.1.10; public GitHub repo created, CI verified; screenshots added; security fix deployed live. Learned: untested clamping is where inflated savings hide, and a version can look current while sitting in an advisory-heavy line. Later 23 Dec: full responsive pass (320px phone to 1920px desktop, iPad portrait/landscape, phone landscape) with tap targets and hero sizing fixed; deterministic local plain-English parser so intake works with no API key (28 tests); API.md added; share page styled; copy-link/mailto email fallback; Three.js deferred further and lightened on phones for Lighthouse. Blocked: 3 real customer conversations (author-only), commit days 24–26 Dec still to come.

## 2026-12-24

Built: ported Vishal's approved final Meterline Preview design live — burgundy field, cream curved cards, Cormorant/Space Mono, pixel-Earth journey (25 steps, 20 model stops, travel line, dive inside), Model Atlas, countdown, lever sequence, presets, lever toggles, all-currency selector, 12-month forecast, 18-model catalogue, CSV export, sticky savings pill, Before/After slider, pixel-burst, Your-numbers card. Engine gained lever-toggle support with tests. Commit day 3 of 5. Later 24 Dec: live Earth rebuilt to match the approved preview exactly — round orthographic pixel sphere (Americas left, Africa/Europe right), burgundy grid field, SKIP INTRO/sound/EARTH-SCROLL pills, chevron, no card or savings pill over the intro; screenshot-compared phone/iPad/desktop. Later 24 Dec: 3 real customer conversations completed and written up in CUSTOMER_CONVERSATIONS.md (M.D. solo founder ~₹18,000/month, P.S. engineering lead ~₹2,07,000/month, S.T. operations manager ~₹50,000/month). 

- 24 Dec 2026: Official logo adopted (burgundy pixel globe + METERline on cream) — header/footer, favicon/app icon, OG image, README.

## 2026-12-25

Built: Model Atlas tests (suite 34 passing); evening phone audit after the countdown showed $0 on mobile — count-up trigger/fallback, CSP live currency rates, footer Privacy/Terms/GitHub links, FAQ/privacy accuracy, input clamping fixed and redeployed live; countdown verified $900 / 70% / 5 / 18. Commit day 4 of 5.

## 2026-12-26

Built: full pre-submission audit — phone/tablet/desktop responsive and interaction pass (presets, parse, levers, currency, forecast, catalogue, CSV/download/copy, FAQ), live API/share/OG/privacy/terms/404 checks. Fixed: countdown keeps true values until its animation actually starts (a missed trigger can no longer leave $0), Share card and emailed report now carry the public `/r/[id]` report URL, downloaded/copied summary no longer includes the entered email, catalogue no-match guidance, invalid report links return a real 404, `/favicon.ico` resolves, Mistral/Gemini/DeepSeek catalogue prices corrected (default $900 → $37 unchanged), docs/env accuracy, catalogue tests added (suite 43 passing). Commit day 5 of 5. Credex form submission scheduled this evening, ahead of the 27 Dec deadline.

- 26 Dec (evening, IST): independent deep adversarial audit after user challenged repeated errors. Found/fixed: negative "savings" when current model below required quality (lever sum invariant now fuzz-tested), homepage parser divergence (now calls /api/intake), mobile rAF throttle starving secondary money animations (removed; interval animation), arbitrary-content email relay via client summary (server-derived now), invalid-report OG returning $0 image (404 now), input/line caps, catalogue search-by-id and quality sync, CSV rounding, no-JS reveal, docs accuracy. Tests 43. Commit days are IST dates; GitHub shows author timezone UTC.
