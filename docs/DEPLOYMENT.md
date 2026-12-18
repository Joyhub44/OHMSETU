# Deployment: Vercel + Supabase

## 1. Supabase

1. Create a project at supabase.com (choose the Mumbai region for Indian users).
2. Apply `supabase/migrations/20261218000000_init.sql` (CLI `supabase db push` or the SQL editor).
3. Authentication → URL configuration: set the Site URL to your production domain and add `https://<your-domain>/login` to the redirect URLs (used by the email confirmation link).
4. Copy the project URL and the **anon** public key from Project Settings → API. Do not use the service-role key in this app.

## 2. Anthropic (AI Mentor, optional)

Create an API key in the Anthropic Console. It is used only by the server route `/api/mentor`.

## 3. Vercel

1. Import the GitHub repository into Vercel (framework preset: Next.js).
2. Add environment variables (Production and Preview):
   * `NEXT_PUBLIC_SUPABASE_URL`
   * `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   * `ANTHROPIC_API_KEY` (server-only; never prefix it with `NEXT_PUBLIC_`) and `NEXT_PUBLIC_AI_MENTOR_ENABLED=true`, only when you want the paid AI Mentor on
3. Deploy. `npm run build` must pass; it prerenders 60+ pages.

## Notes

* The mentor's rate limiter is in memory per server instance. For strict limits across instances, back it with a shared store (e.g. Upstash Redis or a Supabase table).
* Without Supabase variables the site runs in guest mode; without the Anthropic key the mentor shows a "not configured" notice. Both are safe defaults.
