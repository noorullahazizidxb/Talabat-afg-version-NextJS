# Modernization plan — December 2026

Branch `modernize/2026-12`. Web runs on port 4500, API on port 4601 (`Talabat-Backend`, owned by its own session).

## Baseline (before changes)

- `npm test`: all 5 suites fail to parse (no Jest config for TS/JSX).
- `npm run lint`: no ESLint config (`next lint` would prompt).
- No typecheck script.
- Login, signup, Google, Facebook and Apple buttons are mocks that report success without a server call.
- API client does not unwrap the backend `{success,data}` envelope, so real restaurant data would crash the list.
- Cart "Checkout" links to `/checkout` (404). Checkout redirects to `/auth/login` (404). No way to add a delivery address.
- Cart `subtotal` getter is frozen after the first state update, so checkout totals are wrong.
- `PUT /api/theme-tokens` lets anyone overwrite a server file.
- `returnUrl` accepts external URLs (open redirect).
- Footer links to 10 pages that do not exist.

## Work

1. **Tooling**: Jest via `next/jest`, ESLint flat config, `typecheck` script, `.env.example`.
2. **API layer**: zod-validated env and responses, envelope unwrapping, cookie sessions (`credentials: 'include'`), single-flight refresh, typed `ApiError`.
3. **Auth**: real email sign-in/up, Google Identity Services button (hidden without `NEXT_PUBLIC_GOOGLE_CLIENT_ID`), account linking, sign-out, safe `returnUrl`. One auth form shared by the `/auth` page and the dialog.
4. **Ordering**: cart knows its restaurant and its fees; item add-ons; address form; cash-only checkout matching the server's price rules; order history on `/account`.
5. **States**: loading, empty, error-with-retry. Demo data only when no API is configured, and labelled as demo.
6. **Design**: one orange brand token set that meets WCAG AA with white text; one header on app pages.
7. **Cleanup**: one router (pages), remove router monkey-patches, mock stores and unused components; lock the theme write API.
8. **Verify**: typecheck, lint, tests, build, then browser checks at 320px and desktop, light and dark, against the real API.

## Decisions

- **Brand colour** is orange. The active theme preset was a teal "DevMinds" preset while the rest of the UI was hard-coded orange; the preset switches to the orange one.
- **Currency** stays AED with Dubai areas, matching the backend seed data.
- **Payments**: cash only, because the backend rejects anything else.
- **Placeholder sections** (grocery, flowers, medicine, donations, mart) say "coming soon" instead of looking functional. The unverified `FRESH20` promo claim is removed.
- **Legal/help links** with no page are removed, not filled with invented text.
- **Partner form** had no backend and claimed to submit; it now opens a pre-filled email.
- **Facebook/Apple** buttons are removed: no provider exists on the backend.
- **Dependencies**: `express`, `jotai`, `@heroicons/react`, `next-seo`, `react-aria`, `react-icons` and `react-hot-toast` had no importers and are removed (this clears the critical audit finding). `zod` is on 4.x, above the advisory range. Toasts were dropped: errors and success messages show inline, next to the action.
- **Not changed**: the logo file `public/images/logo.png` reads "Bitee", not talabat; `BrandMark` is blue in light mode by an earlier explicit choice; the `Dockerfile` still runs the dev server.
- **Checkout pricing**: the delivery step asks `POST /orders/quote` for the total and shows the server's figures; placing the order sends an `Idempotency-Key` that is reused on retry and dropped after success.
- **Ports**: dev server and default API URL now use 4500 and `http://localhost:4601/api/v1`.
- **Known, not changed**: `/theme-studio` (unlinked developer page) logs a React hydration warning (#418) in dark mode.

## Second pass (work order in `.agent-briefs/prompts/`)

Order: P0, P1, P2, P3. A test for every logic bug. Results per item are in the report.

- **P0** 1 production Docker image · 2 no ordering on an unconfirmed price · 3 confirm cancel/delete · 4 no real company contacts (decision by the orchestrator: treat as a clone, not an official talabat property).
- **P1** 1 cash confirmation · 2 live order status (polling every 20 s, no new dependency) · 3 order detail page · 4 paging and server-side filters · 5 promo code · 6 closed / no-cash restaurants · 7 delivery area · 8 filters in the URL · 9 home sign-in button · 10 checkout step in history · 11 form errors · 12 address edit/default, tab sync · 13 theme studio hydration.
- **P2** 1 logo · 2 home header · 3 small inconsistencies · 4 invented claims.
- **P3** 1 focus · 2 undo "Clear all" · 3 menu scroll-spy · 4 bundle weight, local font, dead code.

Backend facts that shape the work: order detail includes payment confirmations, the order list only `payment.status`; another user's order is 403 (shown as "not found"); restaurant `search` matches name and description, not cuisine names.
