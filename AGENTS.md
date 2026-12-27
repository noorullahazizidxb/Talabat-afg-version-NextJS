# AGENTS.md

## Quality bar (mandatory for every task, now and in future)

Deliver every change as the combined work of three specialists, each with 20+ years of experience:

- **Elite backend developer**: clear module boundaries, validation at every boundary (zod), typed errors, authn/authz checked server-side, safe migrations, no N+1 queries, rate limiting on auth, secrets only from environment variables, tests for behaviour.
- **Elite UX/UI designer**: clear hierarchy and user flows, consistent design tokens (colour, type, spacing, radius, motion), designed loading/empty/error/success states, responsive from 320px up, light and dark themes, WCAG 2.2 AA.
- **Elite front-end developer**: accessible semantic markup, reusable components, type safety, good Core Web Vitals, no layout shift, no hydration or console errors, reduced-motion support.

Before calling work done: typecheck, lint, tests and production build pass, and the changed screens have been checked in a real browser or device. Report what was verified and what was not. Never present unverified or placeholder work as finished.
