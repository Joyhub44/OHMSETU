# Architecture

```
src/
  app/                 Next.js routes (App Router)
    api/mentor/        Server route that streams Claude responses
  components/
    layout/            Navbar, footer, logo, toasts
    ui/                Design-system primitives (Container, Badge, ModeBadge, Button…)
    visuals/           Schematic symbols, package diagrams, plots, Three.js resistor
    labs/              Per-component interactive labs and lesson widgets
    lab/               Virtual Lab breadboard and workbench
    games/             OHMSETU Play game screens
    roshanpur/         Roshanpur story game screens (no Next.js imports)
    home/, mentor/     Homepage widgets, safe Markdown renderer
  data/                Typed content: components, lessons, projects, knowledge
  lib/
    sim/               Circuit solver and device models
    lab/               Breadboard → netlist, presets, storage, share links
    games/             Pure game logic (seeded RNG, puzzles, scoring)
    roshanpur/         Roshanpur missions, circuit engine (on the MNA solver) and town progress
    progress/          XP, levels, streaks, achievements (pure, testable)
    mentor/            Prompt building, request schema, rate limiter
    supabase/          Browser client (anon key only)
supabase/migrations/   SQL schema with row-level security
e2e/                   Playwright tests
```

## Circuit solver (`src/lib/sim/solver.ts`)

A Modified Nodal Analysis (MNA) DC/transient solver:

* Elements: resistor, independent voltage source, diode (Shockley model with series resistance and SPICE-style reverse breakdown for zeners and LEDs), capacitor (backward-Euler companion model for transients), switch, NPN BJT (Ebers–Moll transport model).
* Non-linear devices are solved with Newton–Raphson using SPICE `pnjlim` junction limiting, a small `gmin` to ground and source stepping as a fallback. A solution only counts as converged if no junction was limited in the final iteration.
* Device parameters (`src/lib/sim/models.ts`) are fitted to typical datasheet values (e.g. 1N4148, 1N4007, 2N2222A, BC547B, LEDs by colour) and documented next to each model.
* Limits: no inductors, MOSFETs or ICs in the general solver yet (their component labs use closed-form datasheet calculations and say so), iteration caps protect the browser.

The Virtual Lab turns the breadboard into a netlist with union-find over strips and rails (`src/lib/lab/breadboard.ts`), then calls the solver. Imported or shared circuits are validated defensively before use; nothing user-supplied is executed.

## State and persistence

`AppStateProvider` (`src/lib/app-state.tsx`) keeps a single `ProgressState`. It is saved to `localStorage` and, when a user is signed in, merged with and synced to `user_progress` in Supabase (debounced upsert). Game scores go to `game_sessions`; circuits to `circuit_designs`. Row-level security makes every row private to its owner except the aggregated public leaderboard view.

## AI Mentor

`POST /api/mentor` validates input with Zod (roles, length, count), applies an in-memory per-IP rate limit, builds a system prompt grounded in the OHMSETU profile of the component, lesson or project the learner came from, and streams the reply from `claude-opus-5-5` using the Anthropic TypeScript SDK with server-side refusal fallbacks enabled. The API key is read only on the server. The client renders replies with a small Markdown renderer that builds React elements (no raw HTML), and only allows relative or `https://` links.

## Rendering

Content pages are statically prerendered (component, lesson and project pages via `generateStaticParams`). Pages that read search parameters render that part inside `<Suspense>` so the shell stays static (Partial Prerendering). Browser-only data (localStorage, the learner's local date for the daily challenge) is read after mount to avoid hydration mismatches.

## Design system

- Tokens live in `src/app/globals.css`: one ink (navy), one interaction colour (`cyan-ohm`), saffron only for the main action on a navy `.slab`. Other hues carry meaning: emerald = correct, warn/danger = caution, and the four kit levels.
- Shared pieces: `.card` for things you operate, `.filter-btn`, `.link`, `.btn-primary`, and `PageHeader`, `SectionTitle`, `ButtonLink` in `components/ui/primitives.tsx`. Prefer ruled lists to grids of cards.
- Avoid gradients, glows, coloured words in headings, uppercase labels above headings and decorative badges.
- Type: Anek Latin for headings, IBM Plex Sans and Mono for the rest. Both families have Devanagari versions for the Hindi edition.
- `src/lib/nav.ts` is the single site map used by the top bar, phone menu and footer. Add new pages there.
