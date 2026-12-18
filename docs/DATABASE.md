# Database schema

The schema lives in [`supabase/migrations/20261218000000_init.sql`](../supabase/migrations/20261218000000_init.sql), followed by [`20261218100000_security_hardening.sql`](../supabase/migrations/20261218100000_security_hardening.sql), which moves the SECURITY DEFINER helpers (`has_role`, `handle_new_user`, the leaderboard reader) into a `private` schema that the API does not expose. It was verified by applying it to PostgreSQL 16 with a stub `auth` schema and exercising the RLS policies.

## Tables

| Group | Tables | Notes |
| --- | --- | --- |
| Users & roles | `profiles`, `user_roles` | A trigger creates a profile and the `learner` role on sign-up. `private.has_role()` helper for policies. Roles: learner, educator, moderator, admin |
| Components | `component_categories`, `components`, `component_specs`, `datasheets` | For moving content from `src/data` into the database later; published rows are public, educators/admins edit |
| Learning | `learning_paths`, `lessons`, `quizzes`, `user_progress`, `achievements`, `user_achievements` | `user_progress.state` holds the client progress snapshot (used today) |
| Games | `game_sessions`, view `game_leaderboard` | Players insert only their own rows; score capped by a CHECK constraint; the view exposes only display name and best score |
| Projects | `projects`, `bom_items` | Author-owned, published rows public |
| Virtual Lab | `circuit_designs`, `circuit_components`, `circuit_connections`, `simulation_sessions`, `simulation_results` | Owner-only, `is_public` designs readable by anyone; design JSON size-capped |
| Library & community | `saved_content`, `community_posts`, `comments`, `notifications` | Community tables are ready for Phase 5; moderators can hide content |

## Security model

* RLS is enabled on every table. The browser uses only the anon key; there is no service-role key in the app.
* Private data (progress, saved items, notifications, simulations, circuits) is readable and writable only by its owner (`auth.uid()`).
* Leaderboard scores are client-reported; the CHECK constraint bounds them, and the UI labels them as unverified.

## Applying

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

or paste the SQL file into the Supabase SQL editor.
