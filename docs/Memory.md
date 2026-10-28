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
- **Checkpoint W1 (App shell and workspace foundation, no UI) completed.**
- **Checkpoint K2 (Links list) completed and green.** Route contract `/app/links` restored. Responsive mobile cards (`LinksCards`) and desktop table (`LinksTable`) toggle via responsive CSS display classes. Shared `CopyButton` and `StatusBadge` extracted. `RowActions` provides permission-checked copy, destination launch, edit, archive/restore, and delete confirmation dialog with accessible focus management.
- **Checkpoints K3, K4, and K5 are not started.**

## Key Decisions

1. **Framework & Language**: Next.js 16.4.3 App Router configured in pure JavaScript mode (JSX only, no TypeScript) as specified.
2. **Styling & Design Tokens**: Tailwind CSS 4.3.3 utilizing `@theme inline` variables in `src/app/globals.css`. Hex tokens from `DESIGN.md` mapped to CSS variables for both light (`#F5EFE6`) and dark (`#181816`) modes, including shadow stacks (`--shadow-card`, `--shadow-btn`, `--shadow-pro`, `--shadow-avatar`).
3. **Component System**: Initialized shadcn/ui via official CLI with JavaScript configuration (`tsx: false`). Installed baseline accessible components: `button`, `accordion`, and `tabs`.
4. **Utility Mapping**: Implemented `src/lib/cn.js` combining `clsx` and `tailwind-merge` to resolve classes cleanly, and aligned UI component imports to `@/lib/cn`.
5. **Configuration Architecture**: Created single source of truth in `src/config/site.js` containing brand parameters, domain mappings, backend API URL, API mode, centralized auth route constants (`siteConfig.routes`), proposed subscription plans (Free, Pro, Business), feature flags including an `auth` group, and navigation links.
6. **Query Parameter Handling**: `/signup` utilizes a client component (`SignupContent`) wrapped in a React `Suspense` boundary to read `?url=` without breaking static generation or SSR guarantees.
7. **Prerender Determinism**: Footer year is supplied statically via `siteConfig.brand.year` rather than dynamic date evaluation during prerender to ensure deterministic static page generation under Next.js 16 Partial Prerendering.
8. **Hydration-Safe Client State**: `ThemeToggle` utilizes `useSyncExternalStore` to avoid cascading render and effect-state lint errors while ensuring zero hydration mismatch.
9. **Auth Token Storage**: DEFERRED. `authService.js` has no-op `storeTokens`/`clearTokens` stubs. The `API_CREDENTIALS_POLICY` constant in `client.js` is set to `"omit"` pending the storage decision.
10. **API Mode**: Controlled by `NEXT_PUBLIC_API_MODE`. Default is `"mock"` until backend auth ships. `"live"` path stubs throw a clear error. The mock adapter is loaded via dynamic `import()` so it is conditionally tree-shakable in production.
11. **Toaster**: Sonner `<Toaster />` mounted once in root layout inside `ThemeProvider`, styled with DESIGN.md glass tokens. For non-form feedback only.
12. **Workspace service boundary**: Screens will call only `workspaceService`. Its mock adapter is selected only when `NEXT_PUBLIC_API_MODE=mock`; live workspace endpoints remain intentionally unimplemented.
13. **Session guard boundary**: `requireSession()` is the single temporary guard module. It delegates to `authService.getSession()` and can be replaced with a server-session check when token storage is decided. Next.js 16.4.3 documentation recommends checks close to protected data or rendered pages; Proxy is optional and not a complete authorization solution.
14. **Workspace UI extension**: Existing warm cream, olive, amber, glass, radius, and shadow tokens will be reused. No new visual tokens were added in W1.
15. **Links feature flag**: `mockLinksFeatureOverride` enables `features.links` only when `NEXT_PUBLIC_API_MODE=mock`. Live mode remains disabled until Phase 3 ships.
16. **Links service boundary**: Future screens call only `linkService`, which owns the temporary page-number pagination contract and dynamically loads the mock adapter only in mock mode.
17. **Link permissions**: Owner and Admin can manage all links; Member can create and edit own links; Viewer can view only. These rules are assumed, to be replaced by the OpenAPI spec. The server is the real authority.
18. **Links route shell**: The app shell is mounted through the `(app)` route group with an `app` segment (`src/app/(app)/app/links`), cleanly serving the links list at `/app/links` as defined in `siteConfig.routes.links`.
19. **Developer platform removed from product and site**: Removed customer-facing developer navigation, landing-page copy, plan limits and extras, roadmap entries, FAQ copy, and related feature flags. No API-key or webhook customer routes or permission entries existed to remove.
20. **Links List and Permissions (K2)**: Added `links.archive` capability to the Member role in `src/config/permissions.js`. Installed `alert-dialog` for destructive delete confirmation with accessible focus management. Mobile cards (`LinksCards`) and table (`LinksTable`) toggle cleanly via responsive display classes.
21. **Light theme only, dark mode removed** (October 28, 2026): The site is now light theme only. Theme switching components and providers were eliminated. `next-themes` was uninstalled. `:root` has `color-scheme: light;`. Design dark surface tokens (`#181816` / `#242424` for Pro card and dark accents) are preserved as visual brand tokens rather than a mode. Skipped removing `dark:` utility classes from 8 shadcn UI files in `src/components/ui/` (`button.jsx`, `tabs.jsx`, `select.jsx`, `input.jsx`, `checkbox.jsx`, `badge.jsx`, `dropdown-menu.jsx`, `avatar.jsx`) because they exceeded the 20-class threshold (34 occurrences total).

### Removed Product Items

- Developer landing-page section and navigation links.
- Customer API access and rate-limit plan fields.
- Webhook plan extras, roadmap entries, and marketing copy.
- Customer developer feature flags and the developer app-sidebar item.
- The API-access FAQ item and developer-related documentation copy.

## Links Assumptions (to be replaced by the OpenAPI spec)

- Every link record, list result, pagination shape, mutation payload, status value, quota error, and error code in `src/lib/links/mockLinkAdapter.js` is assumed, to be replaced by the OpenAPI spec.
- Mock list pagination is page-number based and returns `{ items, page, pageSize, totalCount, totalPages }`. This is assumed, to be replaced by the OpenAPI spec.
- Link validation assumes an HTTP(S) destination maximum of 2,048 characters, aliases of 3 to 64 lowercase alphanumeric and hyphen characters, optional titles of at most 120 characters, and up to 10 tags of 32 characters. These rules are assumed, to be replaced by the OpenAPI spec.
- `buildShortUrl()` assumes an HTTPS display URL from `NEXT_PUBLIC_SHORT_DOMAIN`. The backend owns redirects; the frontend never performs or simulates them.
- Mock quota uses the configured Free plan active-link limit because a workspace plan field is not yet defined. This is assumed, to be replaced by the OpenAPI spec and plans API.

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

## Next Task

- **Checkpoint K3 (Create Link Dialog)**: Implement the create link dialog/sheet with long URL validation, custom alias availability check, tags input, and quota validation.
