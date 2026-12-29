# Testing

## Unit tests (Vitest)

```bash
npm test
```

70 tests covering:

* **Circuit solver**: Ohm's law, dividers, LED and diode operating points against hand calculations, zener regulation, BJT saturation, capacitor charging against the analytic RC curve, shorted-source and singular-matrix detection.
* **Breadboard**: strip/rail connectivity, netlist generation, presets, import validation.
* **Games**: every Circuit Rescue fault converges and is distinguishable from every other fault by the available probes; resistance puzzles are always solvable within 1%; logic puzzles reproduce non-constant tables; colour-code questions decode to the right answer; daily challenge is deterministic.
* **Roshanpur**: every mission starts broken, can be solved, and stays solvable with new numbers; the on-screen sums agree with the solver; faults return on schedule; progress from two devices merges.
* **Resistor maths**, **mentor request validation, rate limiting and prompt grounding**, **site search**.
* **Hardware updates**: every entry has a valid date, an https source and working component links.
* **Services and workshops**: working links, valid session dates, and enquiry links only when contact details are set.

## Browser tests (Playwright)

```bash
npm run build
npx playwright install chromium   # or: export CHROME_PATH=/path/to/chrome
npm run test:e2e
```

Runs on a desktop and a mobile viewport: every main page renders with no runtime errors, 404 handling, the live hero circuit, search, the Virtual Lab example, a full Logic Gate Challenge game, Circuit Rescue probing, and mentor configuration and validation.

## Database

The migration was checked by applying it to PostgreSQL 16 with a stub `auth` schema and verifying that a player can insert only their own game sessions, that progress is invisible to other users, and that the leaderboard view aggregates correctly.
