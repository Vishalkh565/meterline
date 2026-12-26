# Deploy (free only)
1. GitHub: create public empty repo `meterline` (github.com/new), then push this folder. CI runs free on public repos.
2. Vercel Hobby (free): vercel.com/new -> import meterline -> Deploy. No card.
3. Env in Vercel (all optional/free): NEXT_PUBLIC_SITE_URL=https://<project>.vercel.app, LLM_DAILY_CAP_USD=5. OPENAI_API_KEY only if you already have one (deterministic local parser handles intake without it). Email report: EMAIL_WEBHOOK_URL + EMAIL_WEBHOOK_SECRET point at the free Google Apps Script backend in apps-script/ (live-tested 24 Dec 2026); RESEND_API_KEY / RESEND_FROM or LEAD_WEBHOOK_URL are alternatives. Without any of them the UI says email is not configured and offers Download report / Copy summary instead of claiming an email was sent.
4. Lighthouse free: pagespeed.web.dev -> paste deployed URL -> mobile. Targets Perf>=85, A11y>=90, Best>=90.
5. Screenshots: open deployed URL, capture hero / dashboard / mobile into public/screenshots/, commit.
Note: share links are stateless (workload encoded in URL), so they survive serverless instances. Durable leads/rate limits would use Supabase/Neon + Upstash free tiers at scale.
