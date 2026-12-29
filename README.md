# OHMSETU · Learn. Simulate. Build.

**OHMSETU** (OHM + SETU, "bridge") is an interactive electronics learning, simulation and innovation platform. It takes learners from "what is a resistor?" to building real, working circuits.

*Where curiosity becomes creation. Made in India. Built for the world.*

## What's in the MVP

| Area | Route | What works |
| --- | --- | --- |
| Homepage | `/` | 12 sections, including a live solver-driven LED circuit and interactive component discovery |
| Component Universe | `/components` | 25 detailed profiles (symbol, package and pins, construction, working principle, datasheet-sourced specs with attribution, formulas, applications, mistakes, example circuits), 21 interactive labs, search, category/level filters, saved parts, side-by-side compare |
| Learn | `/learn` | Beginner path: 7 interactive lessons with experiments and quizzes; three further paths listed as planned |
| Virtual Lab | `/lab` | Breadboard with resistors, LEDs, diodes, zeners, capacitors, push buttons and NPN transistors; MNA circuit solver; DC supply, multimeter, oscilloscope (RC transients); save locally or to the cloud, export/import JSON, SPICE netlist, share links; 8 example circuits |
| Play | `/play` | 5 games: Circuit Rescue (solver-based fault finding), Resistance Challenge, Logic Gate Challenge, Color Code Sprint, Symbol Memory Match; the story game Roshanpur (`/play/roshanpur`, 2 of 5 districts); difficulty levels, XP, levels, achievements, streaks, daily challenge, personal bests and a Supabase leaderboard |
| Project Studio | `/projects` | 5 guided projects with BOM and INR price ranges, connections, design maths, steps, code, troubleshooting |
| Kits | `/kits` | One parts kit per learning path with full contents, uses and a copyable parts list. Not on sale yet: no prices are shown until a real offer is added in `src/data/kits.ts` |
| AI Mentor | `/mentor` | Built but switched off ("Coming soon") to avoid API cost. Claude-powered chat with Explain, Project generator and Debug modes; enable with `NEXT_PUBLIC_AI_MENTOR_ENABLED=true` + `ANTHROPIC_API_KEY` |
| Knowledge Hub | `/knowledge` | 7 design calculators, colour-code and preferred-value tables, SI prefixes, safety guide, glossary |
| Hardware updates | `/updates` | Dated, sourced news on boards, MCUs and sensors (edited in `src/data/updates.ts`) |
| Account | `/login`, `/dashboard`, `/settings` | Supabase email auth (or guest mode), progress, notifications, achievements, saved parts and circuits, data export/import, plan info |
| Search | `/search` | Components, lessons, projects, games and glossary |
| Community | `/community` | Honest status page: what works today (shared circuits, leaderboards) and what is planned |

See [docs/FEATURES.md](docs/FEATURES.md) for the full checklist, including what is intentionally not built yet.

### Honesty rules built into the product

* Every interactive result carries a badge: **Simulated** (MNA solver), **Calculated** (closed-form formula) or **Illustration** (animation only).
* Specs come from named manufacturer datasheets; nothing is invented. Typical values are labelled as typical.
* AI-generated designs are labelled as unvalidated drafts.
* Unfinished features are labelled as planned, never faked.

## Tech stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Three.js · Supabase (Postgres, Auth, RLS) · Anthropic Claude API · Vitest · Playwright. Designed for Vercel.

## Getting started

```bash
npm install
cp .env.example .env.local   # optional: fill in Supabase and Anthropic keys
npm run dev                  # http://localhost:3000
```

The app works fully without any keys: progress is kept in the browser (guest mode), the leaderboard shows personal bests, and the AI Mentor explains that it is not configured.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Unit tests (Vitest): solver, breadboard netlists, games, resistor maths, mentor validation, search |
| `npm run test:e2e` | Browser tests (Playwright, desktop and mobile). Run `npx playwright install chromium` once, or set `CHROME_PATH` to an installed Chrome |

## Documentation

* [Architecture](docs/ARCHITECTURE.md)
* [Database schema](docs/DATABASE.md)
* [Deployment (Vercel + Supabase)](docs/DEPLOYMENT.md)
* [Testing](docs/TESTING.md)
* [Feature checklist](docs/FEATURES.md)
