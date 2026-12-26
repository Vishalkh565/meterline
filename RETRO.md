# Retro

## 1. Hardest bug

The hardest bug was not in the cost engine; it was the pinned Three.js scroll flight breaking on mobile. The hero uses a sticky, pinned canvas while chapters scroll over it, and on small screens the page gained horizontal overflow, which silently broke `position: sticky` — the pin released early, blank scroll gaps appeared, and the cinematic effect collapsed into empty cream space. The fix was `overflow-x: clip` instead of `hidden`, because `hidden` creates a scroll container that also breaks sticky in some browsers, while `clip` does not. A related failure was a fieldset legend overlapping the form heading, invisible until checked at 390px width. Both taught the same lesson: the reference was desktop-first, but the first real check must be a narrow phone viewport, because overflow and sticky only fail there. The engine had a quieter version: share clamping existed in code with no test, so nothing proved savings could not be inflated by out-of-range input until edge-case tests were added.

## 2. Decision reversed

The first design direction was reversed completely. The initial preview did not match the reference — it lacked the scroll-interactive feel — and was rejected on sight. Instead of patching it, the design was rebuilt around off-white cream and blood-burgundy with a pinned scroll flight, glass tiles and editorial type. Later a navy/white/blue/green palette change was also reversed: colour was the identity, only the scroll design was meant to change. A second reversal was architectural: file-backed report storage was right for shipping speed, but a security review made clear it is only a launch shortcut — per-instance storage on serverless makes share links ephemeral, and production needs Postgres plus Redis rate limiting. Keeping the shortcut was right; pretending it scales would not be.

## 3. Intake prompt evolution

The intake prompt started as "extract the workload" and failed as extraction prompts do: it invented token counts the user never gave and treated "a lot of requests" as a number. The fix was to stop trusting the model with arithmetic or assumptions. The prompt now asks only for structured fields, output must pass a strict Zod schema rejecting unknown fields and models, input is capped at 2,000 characters, and the parsed workload is shown back for review and editing before the deterministic engine runs. If parsing fails or no key is configured, the manual form is the fallback, so the product never depends on the LLM succeeding. The prompt is also framed against injection: user text is data, not instructions. In one line: from "AI understands the workload" to "AI drafts a form, the user approves it, code does the maths."

## 4. AI tools use, and one time it was wrong

AI was used heavily, as the brief allows: code generation, design iterations from references, security hardening, tests, and drafting market documents from the actual app. One clear time it was wrong: an early security pass left the framework on Next 15.5.9 / React 19.1.0, which looked current but sat in a line with many later advisories, including in the OG-image path this app uses. A later scan caught it; the fix was upgrading to Next 15.5.31 / React 19.1.10, re-running tests, lint, type-check and build, and redeploying. AI also produced a palette change breaking the agreed cream/burgundy identity, which was reverted. The pattern: AI is fast at plausible work and weak at knowing which constraints are load-bearing, so versions, savings maths and security claims each need a check outside the model.

## 5. Self-rating (1–10)

- **Product usefulness: 7.** Dramatic, auditable default saving and a shareable report; real value depends on fresh price data; 3 customer conversations completed 24 Dec confirmed spend is often untracked and one-model defaults persist.
- **Engineering quality: 7.** Deterministic engine, 37 passing tests, strict schemas, security headers; docked for per-instance storage and rate limiting.
- **Design: 8.** Distinctive cream/burgundy system and scroll flight iterated against references; local mobile Lighthouse Performance 92 (24 Dec, local build; PageSpeed Insights quota prevented a live PSI run) is solid, with the intro canvas the main cost.
- **Speed: 9.** Working, deployed, tested app in two days, daily commits after.
- **Honesty: 9.** No invented customers, metrics or hours; gaps labelled as gaps. One point off because docs finished later than code.
