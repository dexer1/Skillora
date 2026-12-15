# Skillora

- Read PROJECT_STATUS.md first. Work only in the requested phase. Never deploy, enable payments, or start another phase without explicit direction.
- Use App Router and strict TypeScript. Default to server components. Keep interactions in small client components, domain logic in lib, and shared UI in components. Use the catalog boundary rather than importing fixtures into UI.
- Use the shared Inter, graphite/orange tokens, Tailwind and scoped CSS. Preserve both themes, responsive layouts, semantics, keyboard focus and reduced motion. Hide unavailable actions or clearly mark previews.
- Never expose secrets or treat UI as authorization. Validate inputs server-side, require least privilege and RLS for real data, fail closed, and keep demo content explicitly separate. Use migrations for schema changes.
- Inspect targeted files, reuse existing code, batch related edits, avoid unnecessary dependencies, speculative features, repeated scans and verbose reports.
- Test changed behavior, empty/error states and relevant desktop/mobile flows. Run npm test, npm run lint, npm run typecheck and npm run build before finishing a phase. Update PROJECT_STATUS.md with results and limitations.
