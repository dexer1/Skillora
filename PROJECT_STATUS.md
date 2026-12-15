# Skillora project status

**Phase 2 implemented · December 14, 2026.** Stop before Phase 3. No deployment, external database changes or live emails.

## Local setup

Use Node 22.13+ and npm. Run `npm ci` on a fresh checkout, then `npm run dev` and open [localhost:3000](http://localhost:3000).

- With no Supabase settings, development shows the 13-course sample catalog with disabled account forms. Production defaults to an empty catalog. `SKILLORA_DEMO=false` disables samples, and `true` explicitly opts into a local demo build. Never enable it for a public deployment.
- For local Supabase, use Docker and the Supabase CLI. Run `supabase start` from the repository, then `supabase status` for the API URL, publishable key and email inbox. Copy `.env.example` to `.env.local`, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` and restart Next.js. Use the sb_publishable_ key, never a secret or service-role key. Partial or invalid settings disable access and never load samples.
- For a hosted test project, apply both files in `supabase/migrations` in order. Set the Auth Site URL to the app origin, enable email confirmations, and install the confirmation and recovery templates from `supabase/templates` with one-time codes. Match `supabase/config.toml` for password length, expiry and rate limits. Configure SMTP for real delivery.
- Migrations seed categories only. A new database has no courses. Catalog rows require an instructor role and a separate public instructor profile. Optional cover and avatar paths are relative to a public `course-assets` bucket. Omit them to use local fallbacks. Never store private media in this bucket or `public/demo`.

## Architecture and routes

- Next.js App Router, React, strict TypeScript, Tailwind, scoped CSS, Lucide, local Inter. Tokens in `app/globals.css`, mark in `app/icon.svg`. `AppShell` handles theme, navigation, search and account links.
- `/`, `/explore`, `/courses/[slug]` share `lib/catalog.ts`, `Featured`, `CategoryRail` and `CourseCard`. The anonymous Supabase client reads published curriculum metadata under RLS. Empty and unavailable states are distinct. Ratings and activity-based sorts are demo-only.
- `/signup`, `/verify-email`, `/login`, `/forgot-password` and `/reset-password` share `AuthForm` and validated server actions. Recovery uses a request-only session. `proxy.ts` refreshes HTTP-only cookies. `lib/auth/session.ts` rechecks identity with Auth and reads roles from PostgreSQL.
- `/account` requires verified identity. Users can edit their own display name and log out. Triggers provision and backfill profiles and student membership. Instructor and admin roles require trusted database assignment. No application role can change memberships or write catalog entries.
- `/learn/cinematic-travel-photography` remains an isolated demo with two public clips, curriculum, suggestions and sharing. Database courses expose no playback credentials. No enrollment, payment, saved progress or discussions.

## Validation and limits

- Passed `npm test` (15 tests), `npm run lint`, `npm run typecheck`, `npm run build` and the transactional `supabase/tests/phase2.sql` suite in embedded PostgreSQL with a simulated Auth schema. To repeat the policy suite against an isolated migrated Supabase database, run `psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/phase2.sql` as postgres.
- Chrome checks covered account journeys, failed verification, recovery, sign-out, access controls, outages, catalog isolation, accessibility and responsive layouts. The browser used local Auth and REST test doubles with PostgreSQL-derived catalog data. Hosted Supabase and real email delivery remain unverified. Discovery still filters the published catalog in memory.
- Next, verify the configured test project and email delivery. Phase 3 requires explicit direction for Instructor Studio, course creation, uploads and moderation. Cloudflare Stream and Stripe Connect remain deferred.
