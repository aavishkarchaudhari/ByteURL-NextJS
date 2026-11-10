# Memory

## Current Status

- Phase: F0 (Project Setup) completed.
- Checkpoint L1 (Section/layout primitives, navbar, announcement bar, scroll progress, theme toggle, footer shell) completed and green.
- Next.js 16.4.3 App Router with Turbopack builds cleanly with zero errors or warnings.
- Design tokens from `DESIGN.md` (warm cream, olive, amber, sand, full shadow stacks, radius scale) fully integrated into `src/app/globals.css`.
- Google fonts (Spectral, Inter, Plus Jakarta Sans, Manrope, Geist Mono) configured via `next/font/google` with variable mappings.
- Reusable `Section` and `SectionHeader` layout primitives created.
- Sticky `Navbar` with glass blur-on-scroll, desktop dropdown, accessible mobile sheet with keyboard focus trap, and Esc dismiss.
- Announcement bar driven by `siteConfig.announcement` with dismiss functionality and 44px touch target.
- Thin `ScrollProgress` indicator with amber accent bar.
- `ThemeToggle` 3-mode component (light, dark, system) utilizing `useSyncExternalStore` for hydration-safe rendering.
- `Footer` shell driven by `src/config/site.js` with creator credit, rotated -12deg avatar (`public/avatar.png`), theme toggle, and static year configuration.
- `BackToTop` button with keyboard accessibility and 44px touch target.
- **Checkpoint A1 (API Foundation, No UI) completed and green.** Build and lint pass with zero errors and zero warnings.
- **Checkpoint A2 (Auth UI and Flows) completed and green.** Implemented /login, /signup with hero-url-card handoff, /forgot-password, /reset-password, safeRedirect utility, session guard redirect with safe query-string next parameter, and mock adapter magic inputs. Build and lint pass with zero errors and zero warnings.
- **Checkpoint W1 (App shell and workspace foundation, no UI) completed.**
- **Checkpoint K2 (Links list) completed and green.** Route contract `/app/links` restored. Responsive mobile cards (`LinksCards`) and desktop table (`LinksTable`) toggle via responsive CSS display classes. Shared `CopyButton` and `StatusBadge` extracted. `RowActions` provides permission-checked copy, destination launch, edit, archive/restore, and delete confirmation dialog with accessible focus management.
- **Checkpoint K4 (Edit link form and unsaved changes guard) completed and green.** Implemented `EditLinkForm` with react-hook-form and zod, destination URL (http/https only, max 2048) and optional title (max 120), read-only alias with "The alias cannot be changed after creation.", view-only mode for viewers, archive/restore control with confirm dialog for archive, delete alert-dialog naming alias in plain text with autofocus cancel, and unsaved changes guard (beforeunload and discard dialog for in-page navigation).
- **Checkpoint K5 (Bulk select and actions) completed and green.** Implemented `useBulkSelect` hook, table header checkbox with indeterminate state, row checkboxes on table and cards, sticky `SelectionBar` with polite aria-live count, bulk archive and bulk delete with counts and partial failure retention, and filter/query change auto-clear.
- **Phase 2 (Finish links) completed and green.** Search, filter (All, Active, Archived), sort, pagination, and clicks column with analytics tooltip verified.

## Key Decisions

1. **Framework & Language**: Next.js 16.4.3 App Router configured in pure JavaScript mode (JSX only, no TypeScript) as specified.
2. **Styling & Design Tokens**: Tailwind CSS 4.3.3 utilizing `@theme inline` variables in `src/app/globals.css`. Hex tokens from `DESIGN.md` mapped to CSS variables for both light (`#F5EFE6`) and dark (`#181816`) modes, including shadow stacks (`--shadow-card`, `--shadow-btn`, `--shadow-pro`, `--shadow-avatar`).
3. **Component System**: Initialized shadcn/ui via official CLI with JavaScript configuration (`tsx: false`). Installed baseline accessible components: `button`, `accordion`, and `tabs`.
4. **Utility Mapping**: Implemented `src/lib/cn.js` combining `clsx` and `tailwind-merge` to resolve classes cleanly, and aligned UI component imports to `@/lib/cn`.
5. **Configuration Architecture**: Created single source of truth in `src/config/site.js` containing brand parameters, domain mappings, backend API URL, API mode, centralized auth route constants (`siteConfig.routes`), proposed subscription plans (Free, Pro, Business), feature flags including an `auth` group, and navigation links.
6. **Query Parameter Handling**: `/signup` utilizes a client component (`SignupContent`) wrapped in a React `Suspense` boundary to read `?url=` without breaking static generation or SSR guarantees.
7. **Prerender Determinism**: Footer year is supplied statically via `siteConfig.brand.year` rather than dynamic date evaluation during prerender to ensure deterministic static page generation under Next.js 16 Partial Prerendering.
8. **Hydration-Safe Client State**: `ThemeToggle` utilizes `useSyncExternalStore` to avoid cascading render and effect-state lint errors while ensuring zero hydration mismatch.
9. **Auth Token Storage**: UNDECIDED. Never use localStorage, sessionStorage, or document.cookie for tokens or passwords per ByteURL rules. In-memory mock session state is used for development. Live token storage strategy is deferred until backend authentication specification is finalized.
10. **API Mode**: Controlled by `NEXT_PUBLIC_API_MODE`. Default is `"mock"` until backend auth ships. The Vercel deployment uses `mock`; `"live"` path stubs remain unimplemented. The mock adapter is loaded via dynamic `import()` so it works in production builds without backend requests.
11. **Toaster**: Sonner `<Toaster />` mounted once in root layout inside `ThemeProvider`, styled with DESIGN.md glass tokens. For non-form feedback only.
12. **Workspace service boundary**: Screens will call only `workspaceService`. Its mock adapter is selected only when `NEXT_PUBLIC_API_MODE=mock`; live workspace endpoints remain intentionally unimplemented.
13. **Session guard boundary**: `requireSession()` is the single temporary guard module. It redirects unauthenticated visitors to `/login?next=<encoded current path>` using `URLSearchParams` and `getSafeRedirect`. If the user is already logged in and opens `/login` or `/signup`, redirect to the app home is skipped on the server because token storage is undecided and session state is in-memory mock only, making an SSR check not cheap without cookies. Next.js 16.4.3 documentation recommends checks close to protected data or rendered pages.
14. **Workspace UI extension**: Existing warm cream, olive, amber, glass, radius, and shadow tokens will be reused. No new visual tokens were added in W1.
15. **Links feature flag**: `mockLinksFeatureOverride` enables `features.links` only when `NEXT_PUBLIC_API_MODE=mock`. Live mode remains disabled until Phase 3 ships.
16. **Links service boundary**: Future screens call only `linkService`, which owns the temporary page-number pagination contract and dynamically loads the mock adapter only in mock mode.
17. **Link permissions**: Owner and Admin can manage all links; Member can create and edit own links; Viewer can view only. These rules are assumed, to be replaced by the OpenAPI spec. The server is the real authority.
18. **Links route shell**: The app shell is mounted through the `(app)` route group with an `app` segment (`src/app/(app)/app/links`), cleanly serving the links list at `/app/links` as defined in `siteConfig.routes.links`.
19. **Developer platform removed from product and site**: Removed customer-facing developer navigation, landing-page copy, plan limits and extras, roadmap entries, FAQ copy, and related feature flags. No API-key or webhook customer routes or permission entries existed to remove.
20. **Links List and Permissions (K2)**: Added `links.archive` capability to the Member role in `src/config/permissions.js`. Installed `alert-dialog` for destructive delete confirmation with accessible focus management. Mobile cards (`LinksCards`) and table (`LinksTable`) toggle cleanly via responsive display classes.
21. **Light theme only, dark mode removed** (October 28, 2026): The site is now light theme only. Theme switching components and providers were eliminated. `next-themes` was uninstalled. `:root` has `color-scheme: light;`. Design dark surface tokens (`#181816` / `#242424` for Pro card and dark accents) are preserved as visual brand tokens rather than a mode. Skipped removing legacy dark utility classes from 8 shadcn UI files in `src/components/ui/` (`button.jsx`, `tabs.jsx`, `select.jsx`, `input.jsx`, `checkbox.jsx`, `badge.jsx`, `dropdown-menu.jsx`, `avatar.jsx`) because they exceeded the 20-class threshold (34 occurrences total).

### Removed Product Items

- Developer landing-page section and navigation links.
- Customer API access and rate-limit plan fields.
- Webhook plan extras, roadmap entries, and marketing copy.
- Customer developer feature flags and the developer app-sidebar item.
- The API-access FAQ item and developer-related documentation copy.

## Links Assumptions (to be replaced by the OpenAPI spec)

- Every link record, list result, pagination shape, mutation payload, status value, quota error, and error code in `src/lib/links/mockLinkAdapter.js` is assumed, to be replaced by the OpenAPI spec.
- Mock list pagination is page-number based and returns `{ items, page, pageSize, totalCount, totalPages }`. This is assumed, to be replaced by the OpenAPI spec.
- Link validation assumes an HTTP(S) destination maximum of 2,048 characters, aliases of 3 to 32 characters (letters, digits, hyphen, underscore; cannot start or end with a hyphen or underscore; case-insensitive reserved alias check), and optional titles of at most 120 characters. These rules are assumed, to be replaced by the OpenAPI spec.
- `buildShortUrl()` assumes an HTTPS display URL from `NEXT_PUBLIC_SHORT_DOMAIN`. The backend owns redirects; the frontend never performs or simulates them.
- Mock quota uses the configured Free plan active-link limit because a workspace plan field is not yet defined. This is assumed, to be replaced by the OpenAPI spec and plans API.
- The alias cannot be changed after creation. This rule is assumed, to be replaced by the OpenAPI spec.
- Bulk archive and bulk delete operations return per-item outcome results `[{ id, success, error }]` to support partial failure tracking. This shape is assumed, to be replaced by the OpenAPI spec.
- Link status query filter accepts `all`, `active`, and `archived` values. This is assumed, to be replaced by the OpenAPI spec.

## Workspace Assumptions (to be replaced by the OpenAPI spec)

- Every workspace, member, invitation, and mutation shape in `src/lib/workspaces/mockWorkspaceAdapter.js` is assumed, to be replaced by the OpenAPI spec.
- Workspace slugs are currently generated client-side in mock mode. Whether the backend owns slugs is assumed, to be replaced by the OpenAPI spec; workspace settings will treat the slug as read-only.
- The mock session DTO is `{ user: { id, name, email } }`; it is assumed, to be replaced by the OpenAPI spec and token-storage decision.
- The temporary session guard returns `null` for a missing session. Its final server redirect mechanism is assumed, to be replaced by the token-storage decision.

## W1 Component Installation (Verified October 27, 2026)

- Installed approved shadcn/ui primitives with `shadcn` 4.22.1 in JavaScript mode: avatar, badge, checkbox, dialog, dropdown-menu, input, label, select, separator, sheet, skeleton, table, and tooltip.
- The current CLI tried to add the unapproved `cn` package. It was removed, and the generated primitives use the existing `@/lib/cn` helper instead.

## API Foundation (src/lib/api/)

- `client.js`: Minimal fetch wrapper. `API_CREDENTIALS_POLICY = "omit"` (placeholder). `DEFAULT_TIMEOUT_MS = 15000`. AbortController per request.
- `problem.js`: Exports `ApiError` (status, title, detail, code, correlationId, fieldErrors) and `NetworkError`. Parses `application/problem+json` and `application/json` error bodies. Falls back gracefully to a generic `ApiError` when body is not JSON.
- `errorMessages.js`: Maps stable `code` values to friendly copy. **All codes are ASSUMED placeholders until the backend publishes its OpenAPI spec.** Unknown codes show the correlation ID for support.

## Auth Foundation (src/lib/auth/)

- `authService.js`: Single public gateway. Methods: `login`, `signup`, `requestPasswordReset`, `resetPassword`, `logout`. Live paths are stubbed with a clear error message.
- `mockAuthAdapter.js`: Selectable outcomes via magic test emails on the `example.test` TLD (RFC 2606 reserved). Documented in `README.md`. Passwords are never logged.

## Assumed API Shapes (to be replaced by the OpenAPI spec)

The following shapes are guessed/assumed and MUST be replaced when the backend publishes its OpenAPI spec:

- **Login endpoint**: `POST /api/v1/auth/login` with `{ email, password }` body returning `{ accessToken }`.
- **Signup endpoint**: `POST /api/v1/auth/signup` with `{ name, email, password }` body returning `{ userId }`.
- **Forgot password endpoint**: `POST /api/v1/auth/forgot-password` with `{ email }` body returning 204.
- **Reset password endpoint**: `POST /api/v1/auth/reset-password` with `{ token, newPassword }` body returning 204.
- **Password rules**: Password minimum 8 characters with strength rules (zod schema) are assumed, to be replaced by the OpenAPI spec.
- **Error codes**: All codes in `errorMessages.js` are assumed until the backend error code registry is published.

## Installed Versions (Verified on October 28, 2026)

### Production Dependencies

- `next`: 16.4.3
- `react`: 19.3.0
- `react-dom`: 19.3.0
- `tailwindcss`: 4.3.3
- `motion`: 14.6.0
- `lucide-react`: 1.61.0
- `clsx`: 2.1.1
- `cn`: 0.5.0
- `tailwind-merge`: 3.7.0
- `class-variance-authority`: 0.7.1
- `@base-ui/react`: 1.9.0 (installed by shadcn base)
- `tw-animate-css`: 1.4.0 (installed by shadcn base)
- `shadcn`: 4.22.1
- `react-hook-form`: 7.91.0 (added A1, October 27 2026)
- `zod`: 4.6.7 (added A1, October 27 2026)
- `@hookform/resolvers`: 6.0.1 (added A1, October 27 2026)
- `sonner`: 2.0.8 (added A1, October 27 2026)

### Development Dependencies

- `eslint`: 9.39.5
- `eslint-config-next`: 16.4.3
- `prettier`: 3.9.10
- `prettier-plugin-tailwindcss`: 0.8.1
- `@tailwindcss/turbopack`: 4.3.3

## Next Task

## Known Issues

- `NEXT_PUBLIC_API_MODE=live` intentionally has no implemented workspace or links adapter. All live endpoint paths and payloads remain assumed, to be replaced by the OpenAPI spec.

## Checkpoint L2: Hero, Shorten Bar, Dashboard Mockup, Capability Marquee (Completed October 29, 2026)

- **Status**: Completed (JOB A: shorten bar and validateUrl helper; JOB B: hero section and dashboard mockup; JOB C: capability marquee and landing page assembly).
- **Shorten Bar Flow**:
  - `validateUrl(input)`: Validates length (up to 2048 characters), requires `http://` or `https://` protocol, rejects empty or invalid links.
  - Form routes valid URLs to `/signup?url=<encoded>` using `new URLSearchParams()`.
  - Feature-detected clipboard paste via `useSyncExternalStore` (zero SSR/hydration mismatch).
  - Keyboard shortcut: `/` key focuses the input when not focused on an interactive form control.
  - Reassurance text: "Free account required to save and manage links."
- **Dashboard Mockup**:
  - Pure decorative SVG/HTML panel with `aria-hidden="true"`, zero focusable elements.
  - Responsive 3D perspective tilt disabled on mobile and under `prefers-reduced-motion`.
  - Sample generic metrics and sparkline without fake user or external brand claims.
- **Capability Marquee**:
  - Infinite CSS keyframe animation (`@keyframes marquee`) with edge fade masks.
  - Pauses on hover and focus-within; includes accessible 44px toggle button with `aria-pressed`.
  - Static wrapped flex grid fallback under `prefers-reduced-motion` with pause button hidden.
  - Configured via `siteConfig.capabilityChips` with "Soon" tags on unshipped features.
- **Config Keys Added to `src/config/site.js`**:
  - Feature flags: `oneTimeLinks: false`, `tags: false`, `campaigns: false`.
  - Data: `capabilityChips` array (label, lucide icon, featureFlag).
- **Decisions Made**:
  - Used `useSyncExternalStore` for clipboard API detection to eliminate client/server hydration mismatches without `setState` in effects.
  - Strictly honest microcopy with zero speed, price, or user volume claims.

## Phase 2: Finish Links (K4, K5, and Search/Filter/Sort Verification) (Completed October 29, 2026)

- **Status**: Completed (JOB A: Edit link form and unsaved changes guard; JOB B: Bulk select and actions; JOB C: Search, filter, sort verification and cleanup).
- **Edit Link Form and Guard (K4)**:
  - `EditLinkForm`: react-hook-form with zod schema. Fields: destination URL (required, trimmed, URL constructor validation, http/https only, max 2048) and title (optional, max 120). Read-only alias text with "The alias cannot be changed after creation." Never blocks paste.
  - Save button: disabled when pristine or pending, fixed width, pending spinner. On success: toast "Link saved", refetch, reset form, announce through aria-live. Inline field errors, `role="alert"` for server errors with correlation ID. No optimistic UI.
  - Archive/restore control with confirmation dialog for archive. Delete button (only when allowed by `can(role, "links.delete")`) opens alert-dialog naming alias in plain text with autofocus Cancel; on confirm deletes link and redirects to `/app/links`.
  - View-only mode: when `can(role, "links.edit")` is false, renders plain text values with "You have view-only access."
  - Unsaved changes guard: `beforeunload` listener attached only while dirty. In-page navigation (Back link, Cancel, and Delete) triggers "Discard unsaved changes?" dialog with "Keep editing" (default focus) and "Discard". No router monkey-patching and no global link click interceptors.
- **Bulk Select (K5)**:
  - `useBulkSelect` hook manages selection state.
  - Desktop table: checkbox column with "select all on this page" header checkbox supporting indeterminate state (`Minus` icon and `aria-checked="mixed"`). Row checkboxes with accessible alias aria-label.
  - Mobile cards: matching accessible checkbox per card.
  - Sticky `SelectionBar`: polite `aria-live` count ("N selected"), "Archive selected", "Delete selected" (alert-dialog with count and irreversibility warning, autofocus Cancel), and "Clear selection". Permissions checked via `can()`.
  - Partial failure: returns per-ID outcomes; toasts counts (e.g. "3 archived, 1 failed"), failed IDs stay selected, server errors display correlation ID. Never fails silently. Escape does not clear selection. Selection auto-clears on filter/search/page changes.
- **Verification & Cleanup**:
  - Filter: added "All" option to status filter (`all`, `active`, `archived`). Debounced search (alias, destination, title), sort (Newest, Oldest, Alias A to Z), and pagination verified via URL query string. Invalid query values silently default.
  - Table clicks column: displays a dash with tooltip "Available with analytics" while `features.analytics` is false. Zero fake numbers added.
  - README updated with comprehensive mock test instructions.

## Phase 3: Landing Middle (Feature Tabs, Stats Row, Promise Block, Feature Carousel) (Completed October 29, 2026)

- **Status**: Completed (JOB A: Feature tabs; JOB B: Stats row and promise block; JOB C: Feature carousel and documentation).
- **Feature Tabs (L3 - Job A)**:
  - Six topics aligned with feature flags: Click analytics, QR codes and link controls, Smart routing, Link safety, Bulk CSV and UTM, Tags and campaigns.
  - Tabs show a "Soon" pill when the corresponding flag in `siteConfig.features` is `false`.
  - 6-second auto-advance with continuous CSS progress bar. Pauses on hover and focus-within. Stops permanently after any user-initiated tab selection.
  - Active only when visible in viewport (`IntersectionObserver`) and page is active (`document.visibilityState === "visible"`). Includes manual Pause/Resume tour button with `aria-pressed`.
  - Under `prefers-reduced-motion`: no auto-advance, no progress animation, instant tab switching without cross-fade.
  - Zero layout shift: preview panels share a stacked CSS grid (`col-start-1 row-start-1`). Previews are purely decorative (`aria-hidden="true"`, zero focusable elements).
- **Stats Row and Promise Block (L3 - Job B)**:
  - Stats computed strictly from config via `src/lib/stats/buildStats.js` and `siteConfig.statsRow`: Free plan active links limit (with "Proposed" badge), workspace roles count, and link controls count.
  - `measuredLatency` set to `undefined` in `siteConfig`. Stat is verified absent both in build and manual test.
  - Zero numbers hardcoded into component code.
  - `CountUp`: runs once via `IntersectionObserver`, reserves width using `tabular-nums` and `minWidth: ${ch}ch`, announces final value to screen readers immediately (`aria-label` and `sr-only`), and renders final value instantly on `prefers-reduced-motion`.
  - `PromiseBlock`: Spectral 88px olive quote mark, quote ("A short link should never make anyone wait."), calm body copy, three calm commitment cards (backend-first redirects, link safety verification, transparent error states), and attribution avatar ("The ByteURL promise"). Zero performance claims or latency numbers.
- **Feature Carousel (L3 - Job C)**:
  - Configured via `siteConfig.featureCarousel` (6 items with benefit-level descriptions, stat chips, and feature flags).
  - CSS scroll-snap track with native swipe and drag support.
  - Previous and Next buttons (44px min touch target, text `aria-label`, disabled at boundary ends).
  - Accessible carousel semantics: container `role="region"`, `aria-roledescription="carousel"`, keyboard focusable with Left and Right arrow navigation; slides `role="group"`, `aria-roledescription="slide"`, `aria-label="N of 6"`.
  - Off-screen slides marked `inert` using an `IntersectionObserver` to keep Tab order focused on visible content.
  - Reduced motion respects instant scroll jumps (`behavior: "auto"`).
- **Config Keys Added to `src/config/site.js`**:
  - `featureTabs`: Array of 6 tab items (id, label, icon, title, description, bullets, featureFlag, preview).
  - `linkControlsList`: Array of 4 link controls.
  - `measuredLatency`: `undefined` (top-level and in `features`).
  - `statsRow`: Array of stat definitions with `getValue` and conditional predicate.
  - `featureCarousel`: Array of 6 cards (id, title, description, icon, statChip, featureFlag, preview).

## Chunk 1: Finish Landing Page (Completed October 31, 2026)

- **Status**: Completed (JOB A: verify and fix existing landing sections; JOB B: pricing and trust grid; JOB C: FAQ, final CTA, and landing cleanup).
- **Config Keys Added to `src/config/site.js`**:
  - `plans.list[].features`: Array of per-plan features tied to feature flags.
  - `trustItems`: Array of 5 items with `id`, `icon`, `title`, `text`, and `status` (`"live"`, `"soon"`, `"hidden"`).
  - `faq`: Array of 6 required FAQ items with plain-text answers.
  - `finalCta`: Headline, description, and eyebrow for the final call to action band.
- **Tokens Added**: Zero new tokens needed; existing palette and tokens from `globals.css` fully covered all sections.
- **Trust Status Defaults and Ownership**:
  - Defaults: `backend-redirects` is `"live"`; `link-safety`, `workspaces`, and `error-reference` are `"soon"`; `privacy-ip` is `"hidden"`.
  - The repository owner flips statuses in `src/config/site.js` under `trustItems` once backend capabilities are confirmed. Hidden items are excluded from the DOM.
- **Decisions Made**:
  - Group-level status rule: When every item in a group is unshipped, a single text note ("These features are being built and will roll out in phases.") is displayed and per-item badges are omitted; when mixed, per-item "Soon" badges are shown. Inside an active tab panel, one "Coming soon" badge is maintained for unshipped features.
  - Dark Pro pricing card uses sand text and button to maintain >= 4.9:1 text contrast and 12.6:1 badge/CTA contrast.
  - Final CTA reuses `ShortenBar` with `enableShortcut={false}` and `idPrefix="final-cta-shorten"`.
  - JSON-LD script for FAQPage serialized with `\u003c` escaping.

## Chunk 2: App Side (Completed October 31, 2026)

- **Status**: Completed (JOB A: overview page, sidebar, permissions, and service gaps; JOB B: workspace settings, members, and invitations; JOB C: profile settings, invite page, and documentation).
- **Routes Implemented**:
  - `/app` (Overview page with welcome heading, getting started checklist, plan quota meter, and compact recent links without click counts)
  - `/app/settings/workspace` (Rename form with react-hook-form and zod, read-only slug and plan limits, danger zone with typed-name confirmation delete for Owners)
  - `/app/settings/members` (Accessible members table with role selects, self and last-owner protection, invite dialog with duplicate conflict handling, pending invitations list with resend and revoke actions, stacked cards below 768px)
  - `/app/settings/profile` (Display name form, read-only email, change password form with PasswordStrength meter and current-password verification)
  - `/invite/[token]` (Invitation landing page under auth layout, promise-param unwrapping, never prints raw token, full states for pending, accepted, declined, expired, revoked, not found, and retryable error)
- **Decisions Made**:
  - Workspaces feature override: `features.workspaces` assigned to `mockLinksFeatureOverride` in `siteConfig` so mock mode enables workspace testing without modifying live configuration defaults.
  - App home route: restored `siteConfig.routes.appHome = "/app"`. Verified auth redirects and guards route to `/app`.
  - Permissions matrix: added `workspace.view`, `workspace.rename`, `workspace.delete`, `members.view`, `members.invite`, `members.changeRole`, `members.remove`, `members.manageOwner`. Viewers and Members are strictly view-only.
- **Assumed Rules and Shapes (to be replaced by OpenAPI spec)**:
  - Workspace DTO: `{ id, name, slug, role, plan }` (assumed).
  - Member DTO: `{ id, name, email, role, joinedAt }` (assumed).
  - Invitation DTO: `{ id, workspaceId, workspaceName, email, role, status, createdAt }` (assumed).
  - Workspace slug is server-managed and read-only in UI (assumed).
  - Admin cannot change role or remove Owner (assumed).
  - Last remaining Owner cannot be demoted or removed (assumed).
  - Self role edit and self removal are disabled with visible text reasons (assumed).
  - Conflict error (409) returns fieldError on `email` for duplicate member or invitation (assumed).
  - Change password returns 401 with fieldError on `currentPassword` when current password is "wrong-password" (assumed).
- **Open Backend Questions**:
  - Delete workspace lifecycle: In live mode, does deleting a workspace soft-delete or cascade-delete all links? If the user belongs to multiple workspaces (multi-tenancy/switching is not yet shipped), which workspace becomes active?
  - Token storage: Strategy remains undecided. Isolated to `authService.js` placeholder methods.

## Chunk 3: Launch Polish (Completed October 31, 2026)

- **Status**: Completed (JOB A: SEO files, error pages, and structured data; JOB B: visual polish and accessibility audit; JOB C: repo audit, backend swap documentation, and project cleanup).
- **SEO & Metadata**:
  - Configured `metadataBase`, canonical alternate, OpenGraph, and Twitter card in `src/app/layout.js`.
  - Created dynamic OpenGraph edge image at `src/app/opengraph-image.jsx` (1200x630) using brand palette (`#FAF9F5`, `#4A5D23`, `#C48326`).
  - Added dynamic XML sitemap at `src/app/sitemap.js` pointing to `${siteConfig.url}/`.
  - Added `src/app/robots.js` that disallows all preview routes and allows only the production landing page, while disallowing app and auth routes.
  - Added `robots: { index: false, follow: false }` to `src/app/(auth)/layout.js`, `src/app/(app)/layout.js`, and `src/app/(auth)/invite/[token]/page.js`.
- **Error Boundaries**:
  - Implemented `src/app/not-found.js` with single `<h1>`, friendly text, warm cream styling, and return home button.
  - Implemented `src/app/error.js` ("use client") taking `{ error, reset }`, with a retry button and return home button without exposing raw error details.
  - Implemented `src/app/global-error.js` ("use client") replacing root layout on fatal crashes, defining its own `<html>` and `<body>` with design tokens.
- **Structured Data**:
  - Created `SoftwareApplicationJsonLd` server component at `src/components/sections/software-application-json-ld.jsx`.
  - Escapes all `<` characters as `\u003c` via `dangerouslySetInnerHTML`.
  - Excludes any fake ratings, fake review numbers, or fake pricing.
- **Visual Polish & Containers**:
  - Unified all landing sections, `Navbar`, and `Footer` to `max-w-[1200px] mx-auto px-4 sm:px-6`.
  - Standardized section padding scale to consistent `py-16 sm:py-24` cadence.
  - Mounted `public/bg_image.png` using Next.js `next/image` (`fill`, `priority`, `sizes="100vw"`, `object-cover object-top`) with soft scrim overlay and bottom gradient fade.
  - Added mobile tabs edge fade mask `[mask-image:linear-gradient(to_right,black_calc(100%-36px),transparent)] md:[mask-image:none]`.
  - Enhanced shorten bar focus ring and button active states.
  - Applied scroll reveal (`Reveal` component with `useReducedMotion` fallback) across all landing sections.
- **Accessibility & Hygiene**:
  - Eliminated all occurrences of sub-12px text (`text-[10px]`, `text-[11px]`) across the entire repository. Minimum text size is `text-xs` (12px).
  - Verified 0 em dashes (U+2014 and U+2013) across all code, copy, and documentation.
  - Verified 0 `dark:` classes and 0 `next-themes` references.
  - Verified 0 `console.log` and 0 `TODO` comments.
  - Verified 0 banned words (`fastest`, `fast`, `instant`, `never wait`, `millions`, `trusted by`, `99.9`, `uptime`, `real time`, `thousands of users`).
  - Added `workspace.ownership` capability to `permissions.js` to eliminate all direct role string comparisons in components.
- **Documentation**:
  - Created `docs/BACKEND-SWAP.md` documenting the adapter pattern, endpoint contracts, cookie/header token handling, and correlation ID schema.
  - Updated `README.md` and `docs/Memory.md`.

## Next Task

- Deployment mode: demo (`NEXT_PUBLIC_API_MODE=mock`) on Vercel.
- Site URL is controlled by `NEXT_PUBLIC_SITE_URL`, with a fallback to Vercel's production URL system variable.
- Empty `NEXT_PUBLIC_SHORT_DOMAIN` displays the configured site host through `buildShortUrl`; mock links do not redirect.
- Mock adapters remain client-side service calls for interactive demo state; server-rendered pages still use the existing service boundary.
- Assumed shapes and limits remain to be replaced by the OpenAPI spec.
- Next task: connect the real backend using the OpenAPI spec.
