# Skillora project status

**Phase 2 finalized · December 14, 2026.** Phase 3 has not started.

## Vercel deployment

**Manually verified by the project owner on December 15, 2026**

- The Vercel deployment works at [skillora.cc](https://skillora.cc). Spaceship manages DNS.
- Resend verified the custom domain. Supabase SMTP sends from `noreply@skillora.cc`. The Supabase Site URL and Redirect URLs were updated.
- Existing accounts can log in on the custom domain. New users receive signup verification emails.

`npm run build` passed on Node 24.19.0. Set `SUPABASE_URL` (HTTPS) and `SUPABASE_PUBLISHABLE_KEY`. Leave `SKILLORA_DEMO` unset or set it to `false`. Production cookies require HTTPS. Root metadata already sets `noindex, nofollow`.

## Local setup

Use Node 22.13+ and npm. Run `npm ci` on a fresh checkout, then `npm run dev` and open [localhost:3000](http://localhost:3000).

- With no Supabase settings, development shows the 13-course sample catalog with disabled account forms. Production defaults to an empty catalog. `SKILLORA_DEMO=false` disables samples, and `true` explicitly opts into a local demo build. Never enable it for a public deployment.
- For local Supabase, use Docker and the Supabase CLI. Run `supabase start` from the repository, then `supabase status` for the API URL, publishable key and email inbox. Copy `.env.example` to `.env.local`, set `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` and restart Next.js. Use the sb_publishable_ key, never a secret or service-role key. Partial or invalid settings disable access and never load samples.
- For a new hosted test project, apply both files in `supabase/migrations` in order. Set Auth URLs for the app, enable email confirmations and configure SMTP. Use the subjects from `supabase/config.toml` and the HTML from `supabase/templates`. Review the settings below before changing a hosted project.
- Migrations seed categories only. A new database has no courses. Catalog rows require an instructor role and a separate public instructor profile. Optional cover and avatar paths are relative to a public `course-assets` bucket. Omit them to use local fallbacks. Never store private media in this bucket or `public/demo`.

## Architecture and routes

- Next.js App Router, React, strict TypeScript, Tailwind, scoped CSS, Lucide, local Inter. Tokens in `app/globals.css`, mark in `app/icon.svg`. `AppShell` handles theme, navigation, search and account links.
- `/`, `/explore`, `/courses/[slug]` share `lib/catalog.ts`, `Featured`, `CategoryRail` and `CourseCard`. The anonymous Supabase client reads published curriculum metadata under RLS. Empty and unavailable states are distinct. Ratings and activity-based sorts are demo-only.
- `/signup`, `/verify-email`, `/login`, `/forgot-password` and `/reset-password` share `AuthForm` and validated server actions. Recovery uses a request-only session. `proxy.ts` refreshes HTTP-only cookies. `lib/auth/session.ts` rechecks identity with Auth and reads roles from PostgreSQL.
- `/account` requires verified identity. Users can edit their own display name and log out. Triggers provision and backfill profiles and student membership. Instructor and admin roles require trusted database assignment. No application role can change memberships or write catalog entries.
- `/learn/cinematic-travel-photography` remains an isolated demo with two public clips, curriculum, suggestions and sharing. Database courses expose no playback credentials. No enrollment, payment, saved progress or discussions.

## Hosted authentication

**Previously verified by the project owner on December 14.** Hosted Supabase is connected, both migrations applied, environment variables and Auth URLs configured, email sign-in and confirmation enabled, and Resend SMTP and both branded emails configured. Existing-account login, the student role, profile editing, recovery email delivery, recovery code verification and rejection of the current password all worked.

**Read-only configuration checks on December 14.** Signup and email confirmation are enabled. Both dark/orange HTML templates and subjects match the hosted copies exactly. No hosted settings or data changed during validation. The limits below were inspected, without triggering throttling or waiting for expiry.

| Setting | Hosted on December 14 | Local Supabase |
| --- | --- | --- |
| Email code length / expiry | 8 digits / 60 minutes | 8 digits / 15 minutes |
| Minimum interval between sends | 60 seconds | 60 seconds |
| Minimum password length | 6, no required character classes | 10 |
| Auth emails per hour | 30 | 20 |
| Sign-ins and signups per IP / 5 minutes | 30 | 30 |
| Token verifications per IP / 5 minutes | 30 | 30 |

**Before public launch.** Skillora requires 10–128 characters for new passwords. Direct Auth requests can bypass that minimum. Align the hosted minimum and review the longer code lifetime. CAPTCHA and leaked-password detection are off. Review abuse protection and rate limits because server actions can share an outbound IP.

### Pending manual checks on hosted Supabase

- [ ] For a new signup, enter the emailed 8-digit code and confirm the student account opens.
- [ ] Request a recovery code, set a different password of 10–128 characters, then verify the old password fails and the new one works. Request a fresh code after a rejected password.

## Local validation and limits

- Passed `npm test` (16 tests), `npm run lint`, `npm run typecheck` and `npm run build`. Supabase CLI 3.6.0 validated `auth.email.enabled` without warnings. Top-level `auth.enable_signup` remains enabled.
- Migrations, backfill and `supabase/tests/phase2.sql` passed in embedded PostgreSQL with simulated Auth. To repeat on an isolated migrated test database, run `psql "$TEST_DATABASE_URL" -v ON_ERROR_STOP=1 -f supabase/tests/phase2.sql` as postgres.
- Chrome passed signup, invalid codes, resend, profile access, sign-out, password rejection and retry, old/new login, outages, catalog isolation, accessibility and responsive layouts using local Auth and REST test doubles. No live email was sent by these tests.
- Discovery filters the published catalog in memory. Instructor Studio, course creation, uploads, moderation, Cloudflare Stream and Stripe Connect remain deferred.
