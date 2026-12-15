# Skillora project status

**Phase 1 complete · December 14, 2026.** Stop here until Phase 2 is explicitly authorized. Nothing has been deployed.

## Run locally

Use Node 22.13+ and npm. Run `npm ci` on a fresh checkout, then `npm run dev`. Open [localhost:3000](http://localhost:3000). No credentials are required.

## Implemented

- Next.js App Router, React, strict TypeScript, Tailwind, scoped CSS, Lucide and locally served Inter. Global tokens live in `app/globals.css`. The original Skillora mark is in `app/icon.svg`.
- `AppShell` provides search (⌘/Ctrl+K), breadcrumb navigation, compact and expanded sidebar, mobile navigation, categories and settings. Theme and sidebar cookies are presentation preferences only.
- `/` serves featured slides, category filters, course collections and featured instructors. Shared components include `Featured`, `CategoryRail` and `CourseCard`.
- `/explore` has URL-based search, filters, sorting and incremental results. `lib/discovery.ts` handles parsing and matching. Discovery routes share a loading skeleton.
- `/courses/[slug]` shows course details, instructor, sample price and ratings, curriculum, share links, previews when available and related courses.
- `/learn/cinematic-travel-photography` shows the learning layout. The native player and curriculum switch between two original silent 20-second examples using `?lesson=1` or `?lesson=2`. Locked lessons cannot be selected. Notes provide text alternatives. Discussion is marked unavailable. Suggested courses use compact cards.
- Empty, missing-page, player error and route error states. Demo pages request no indexing.

## Data and limits

- Server-side catalog access is isolated in `lib/catalog.ts`. The 13 fictional courses, profiles, metrics and prices in `lib/demo` are enabled by default only in development. Use `SKILLORA_DEMO=false` for an empty catalog. Production defaults to empty. Only an explicit `SKILLORA_DEMO=true` enables a local production-mode demo. See `.env.example`.
- All artwork and sample clips in `public/demo` are public development assets. Never place paid content there. There is no authentication, database, paid media, checkout, enrollment, saved learning progress or community activity.
- The supplied attachment contained only text. The UI follows the written visual direction. Screenshot fidelity could not be compared. Browser verification covered Chromium, not physical devices or Safari.

## Verification and next work

- `npm test` (8 tests), `npm run lint`, `npm run typecheck`, `npm run build`. Manual release checks include a default production run and an explicit demo run, Chrome interactions, 44 route/width combinations from 320 to 1920 px and 15 axe-core scans.
- Phase 2 requires Supabase configuration, migrations, RLS, authentication and verified role/profile access, then replacing fixtures with a database-backed catalog. Cloudflare Stream and Stripe Connect test mode belong to later phases. No external services are configured.
