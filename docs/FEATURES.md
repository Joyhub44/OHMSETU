# Feature checklist

Legend: ✅ working · 🟡 partial (limits stated) · ⏳ planned, not built (labelled as such in the app)

## Platform
- ✅ Responsive app shell, navigation (13 sections, some under "More" on desktop), mobile menu, skip link, 404 page
- ✅ Global search (components, lessons, projects, kits, services, workshops, games, glossary, hardware updates)
- ✅ Guest mode with local progress; Supabase email sign-up/sign-in; local→cloud progress merge and sync
- ✅ Dashboard: profile, level, XP, streak, notifications (daily challenge, streak, next lesson), achievements, saved components, saved circuits, activity
- ✅ Settings: display name, sign out, progress export/import/reset, language selector (English; Hindi ⏳), plan & subscription (Free beta; paid plans ⏳ and clearly stated)
- 🟡 Notifications are generated from your progress in the browser; the `notifications` table for server-sent notifications exists but nothing writes to it yet

## Component Universe
- ✅ 25 profiles across 8 categories with datasheet attribution
- ✅ 21 interactive labs (simulated, calculated or illustrative, always badged); 3D resistor (Three.js)
- ✅ Search, category and level filters, saved parts, compare up to 3
- ⏳ Database-backed content editing (tables exist; content currently ships as typed data)

## Learning
- ✅ Beginner path: 7 lessons with experiments, key points, formulas and quizzes; XP once per lesson
- ⏳ Intermediate, Advanced and Professional paths (topics listed)

## Virtual Lab
- ✅ Breadboard placement and wiring; resistor, LED (5 colours), 1N4148, 5.1 V zener, capacitor, push button, NPN (2N2222A)
- ✅ MNA solver, DC supply, multimeter (V/A), oscilloscope for RC transients, overload warnings
- ✅ Save (browser and cloud), load, export/import JSON, SPICE netlist, share link, 8 examples
- 🟡 No inductors, MOSFETs, op-amps or ICs on the breadboard yet; AC analysis and microcontroller simulation ⏳

## OHMSETU Play
- ✅ Roshanpur, a story game: town map, Home Street (5 repairs), Market Lane (3 repairs), notebook, faults that return after 1, 3, 7 and 21 days, progress saved with the learner’s account
- ⏳ Roshanpur: Market Lane blackout, School Road, Clock Tower and Smart Farm
- ✅ 5 games, 3 difficulties each, scoring, XP, personal bests, achievements, streaks
- ✅ Daily challenge (same seeded puzzle for everyone, +50 XP once per day)
- ✅ Global leaderboard when Supabase is configured (scores are client-reported and labelled unverified)

## Project Studio
- ✅ 5 projects with BOM and INR price ranges, connections, design maths, steps, code, troubleshooting, improvements, links to the lab
- 🟡 AI project generator (mentor "Project generator" mode; built, switched off with the mentor)

## Kits
- ✅ One kit per learning path (4), with contents, purpose of each part, what else is needed, matching projects, a picture and a copyable parts list
- ⏳ Buying: no kit is on sale yet, so no price or buy button is shown. To sell one, add `offer: { seller, priceInr, url }` to it in `src/data/kits.ts`; the link can be a payment page or a partner's product page

## Services and workshops
- ✅ `/services`: six services and the problem-to-solution journey (`src/data/services.ts`)
- ✅ `/workshops`: upcoming school and college workshops (`src/data/workshops.ts`)
- ⏳ Workshop dates: none are confirmed, so the page says "Dates to be announced". Add a confirmed `{ date, place }` to `sessions`
- ✅ Enquiries by email: buttons on services and workshops, and the address in the footer (`src/data/contact.ts`; a `whatsapp` number there makes the buttons use WhatsApp instead)

## AI Mentor (built, switched off: shown as "Coming soon" to avoid API cost)
- Turn on: set `NEXT_PUBLIC_AI_MENTOR_ENABLED=true` and `ANTHROPIC_API_KEY` in Vercel, then redeploy
- ✅ Streaming chat with Claude (Explain, Project generator, Debug helper), grounded in component/lesson/project context
- ✅ Server-only API key, input validation, per-instance rate limit, refusal fallback, safe Markdown rendering, "not configured" mode
- 🟡 Conversation history is stored only in the browser

## Knowledge Hub
- ✅ 7 calculators (Ohm's law/power, LED resistor, divider, RC, NE555 astable, LM317, reactance), colour-code and E12/E24 tables, SI prefixes, safety guide, glossary

## Hardware updates
- ✅ `/updates`: dated, sourced news on boards, MCUs and sensors, with category filters and an "upcoming only" filter
- 🟡 Entries are added by hand in `src/data/updates.ts`; there is no automatic feed

## Community
- ✅ Tarangg YouTube channel linked from the footer, homepage and updates page
- ✅ Circuit share links, leaderboards
- ⏳ Profiles, showcases, discussions, clubs, challenges (schema ready)

## Engineering
- ✅ Supabase migration with RLS on every table (verified on PostgreSQL 16)
- ✅ 144 unit tests, 92 Playwright checks (desktop + mobile), lint, typecheck, production build
- ✅ Vercel-ready; `.env.example`; no secrets in the frontend
