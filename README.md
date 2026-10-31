# ByteURL Frontend

Frontend web application for ByteURL, a link management and URL shortener platform.

## Setup

### Prerequisites

- Node.js LTS (v26+ supported)
- npm (v11+)

### Installation

Clone or navigate to the repository and install dependencies:

```powershell
npm install
```

Copy the environment variable example file:

```powershell
Copy-Item .env.example .env.local
```

### Development

Start the local development server:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## NPM Scripts

- `npm run dev`: Starts the Next.js development server.
- `npm run build`: Compiles the application for production.
- `npm run start`: Runs the built production server.
- `npm run lint`: Runs ESLint to check for code issues.
- `npm run format`: Runs Prettier with Tailwind class sorting across files.

## Environment Variables

Defined in `.env.example`:

- `NEXT_PUBLIC_API_BASE_URL`: Base URL for the ByteURL backend service (default: `http://localhost:8080`).
- `NEXT_PUBLIC_SHORT_DOMAIN`: Short domain hostname for generated links.
- `NEXT_PUBLIC_API_MODE`: Backend mode. `mock` (default) runs all auth through a local mock adapter -- no backend needed. `live` is reserved for when the backend auth endpoints ship.

## Auth Screens and Mock Mode

When `NEXT_PUBLIC_API_MODE=mock`, all four authentication screens operate locally without a backend service:

1. **Log In (`/login`)**: Supports email and password authentication, password visibility toggling, a link to password reset, and redirection to safe relative `next` destinations.
2. **Sign Up (`/signup`)**: Name, email, password with live strength feedback, terms acceptance, and the `?url=` hero handoff card.
3. **Forgot Password (`/forgot-password`)**: Accepts email and always displays an identical neutral confirmation message to prevent account enumeration.
4. **Reset Password (`/reset-password`)**: Validates the security token from the query string without exposing it in the page or logs, allowing password reset with matching confirmation.

### Magic Test Inputs

Use the following magic email addresses and token values on auth screens to test specific outcomes:

| Email / Token                   | Outcome                                            |
| ------------------------------- | -------------------------------------------------- |
| `fail-credentials@example.test` | 401 Invalid credentials                            |
| `fail-validation@example.test`  | 422 Validation error with a field error on `email` |
| `fail-ratelimit@example.test`   | 429 Rate limited                                   |
| `fail-server@example.test`      | 500 Internal server error                          |
| `taken@example.test`            | 409 Email already registered (signup only)         |
| `expired-token`                 | 400 Reset token expired (reset password token)     |
| `invalid-token`                 | 400 Reset token invalid (reset password token)     |
| Any other email / token         | Success                                            |

A dev-only banner is displayed on auth pages when mock mode is active. No real account is ever created in mock mode.

### Safe Redirect Rules

Redirection after authentication is validated by `src/lib/auth/safeRedirect.js`:

- Destination must start with a single `/`.
- Cannot start with `//` or `/\\`.
- Cannot contain a backslash `\`.
- Cannot contain a colon `:` before the first `/` after decoding.
- Must remain a same-origin relative path after URI decoding.
- Unsafe or empty values safely default to `/app`.

### Testing the Full Auth Funnel

1. **Hero Handoff**: On the landing page, enter `https://example.test/product-page` into the shorten bar and click "Shorten link".
2. **Signup Card**: Verify navigation to `/signup?url=https%3A%2F%2Fexample.test%2Fproduct-page` and observe the card titled "Your link will be ready after signup" with the plain-text destination.
3. **Account Creation**: Fill in name, email, valid password, and accept terms. Click "Create account".
4. **Links Destination**: Verify navigation to `/app/links?create=1&url=https%3A%2F%2Fexample.test%2Fproduct-page`.
5. **Invalid URL Test**: Visit `/signup?url=javascript:alert(1)`. Verify the handoff card does not render.
6. **Guard Test**: In logged-out state, navigate to `/app/links` and verify redirection to `/login?next=%2Fapp%2Flinks`. Log in with valid credentials and verify return navigation to `/app/links`.

## Workspace Mock Mode

Workspace screens use a local, in-memory adapter only when `NEXT_PUBLIC_API_MODE=mock`. Use one of these values in a workspace name, slug, member email, invitation email, or invite token to exercise its error state: `fail-validation`, `fail-forbidden`, `fail-conflict`, `fail-ratelimit`, or `fail-server`. Restarting the development server resets its state.

## Link Mock Mode

Link screens use a local, in-memory adapter only when `NEXT_PUBLIC_API_MODE=mock`. Its sample destinations use the reserved `example.test` domain and are never displayed outside mock mode. Use `fail-conflict`, `fail-validation`, `fail-forbidden`, `fail-not-found`, `fail-ratelimit`, `fail-quota`, or `fail-server` in the appropriate input to simulate errors. A reserved alias such as `admin` also simulates validation. Restarting the development server resets the mock links.

### Testing Link Detail States

1. **Not Found State (404)**: Navigate to `/app/links/fail-not-found`. Verify the "Link not found" message and the "Return to links" navigation button.
2. **Forbidden State (403)**: Navigate to `/app/links/fail-forbidden`. Verify the "Access restricted" card and navigation back to links.
3. **Server Error State (500)**: Navigate to `/app/links/fail-server`. Verify the error card with reference correlation ID (`mock-link-0004`) and the working "Retry" button.

### Testing the Edit Form and Unsaved Changes Guard

1. **Clean vs Dirty Save Button**: Navigate to an existing link detail view (e.g. `/app/links/mock-link-1`). The "Save changes" button is initially disabled. Type in destination or title to enable it.
2. **Successful Save**: Update the destination or title and click "Save changes". Verify the pending spinner, the toast "Link saved", the aria-live announcement, and that the button returns to disabled.
3. **Validation Errors**: Enter an invalid destination URL (such as `ftp://` or plain text) or exceed 2048 characters. Verify inline field error appears with `aria-describedby` linking.
4. **Server Errors**: Enter `fail-server` in the destination URL and save. Verify the `role="alert"` banner appears containing the error and correlation ID.
5. **View-Only Mode**: In Viewer role, verify input fields and save buttons are replaced by plain text definition lists with the message "You have view-only access."
6. **Unsaved Changes Guard**:
   - Make a change to the form so it is dirty.
   - Click "Back to links" or "Cancel": verify the "Discard unsaved changes?" dialog opens with "Keep editing" auto-focused and "Discard".
   - Select "Keep editing": verify you remain on the edit form with your edits intact.
   - Select "Discard": verify navigation proceeds to `/app/links`.
   - Reload the page while dirty: verify the browser native `beforeunload` warning prompt appears.
   - Clean state: when clean, "Back to links" navigates immediately without any prompt.
7. **Archive and Restore**:
   - For an active link, click "Archive link": confirm dialog appears. Confirming updates status to archived and displays toast "Link archived".
   - For an archived link, click "Restore link": restores status to active with toast "Link restored".
8. **Delete Link**: For users with delete permission, click "Delete link". Verify alert-dialog displays the link alias in plain text with Cancel auto-focused. On confirm, deletes the link, toasts, and redirects to `/app/links`.

### Testing Bulk Select and Bulk Actions

1. **Select All and Indeterminate**: Click the header checkbox on `/app/links` to select all links on the current page. Uncheck one link to verify the header checkbox enters the indeterminate state (displaying the minus icon and `aria-checked="mixed"`).
2. **Selection Bar**: When at least one link is selected, the sticky selection bar appears with the polite aria-live count (e.g. "2 links selected"). Clicking "Clear selection" deselects all rows.
3. **Bulk Archive**: Select multiple links and click "Archive selected". Verify status updates in place, toast displays count (e.g. "2 links archived"), and selection clears.
4. **Bulk Delete Confirmation**: Select multiple links and click "Delete selected". Verify an alert-dialog appears stating the exact count and that the action cannot be undone, with Cancel auto-focused. On confirm, deletes the selected links and clears selection.
5. **Partial Failure**: When a bulk action includes an item with an ID containing `fail-one` or `fail-item`, the adapter simulates a per-item failure. Verify the toast reports counts (e.g. "1 archived, 1 failed"), and the failed IDs stay selected.
6. **Filter Reset**: Select rows, then change status filter, search query, or sort. Verify selection is immediately cleared.
7. **Keyboard Support**: Navigate checkboxes and selection buttons with Tab, toggle with Space, activate buttons with Enter. Escape does not clear the selection.

## Landing Middle Content and Feature Flags

The landing page middle sections (Feature Tabs, Stats Row, Feature Carousel, and Promise Block) are data-driven from central configuration:

### Content Locations

- **Feature Tabs**:
  - Configuration: `src/config/site.js` (`siteConfig.featureTabs`)
  - Component: `src/components/sections/feature-tabs.jsx`
  - Previews: Decorative mock UI components embedded inside `feature-tabs.jsx`.
- **Stats Row**:
  - Configuration: `src/config/site.js` (`siteConfig.statsRow`, `siteConfig.plans`, `siteConfig.linkControlsList`, `siteConfig.measuredLatency`)
  - Computation: Pure helper in `src/lib/stats/buildStats.js`
  - Component: `src/components/sections/stats-row.jsx` and animated numerals in `src/components/sections/count-up.jsx`.
- **Feature Carousel**:
  - Configuration: `src/config/site.js` (`siteConfig.featureCarousel`)
  - Component: `src/components/sections/feature-carousel.jsx`
- **Promise Block**:
  - Component: `src/components/sections/promise-block.jsx`

### Toggling "Soon" States

Feature availability across the landing page is controlled by boolean flags in `src/config/site.js` under `siteConfig.features`:

```javascript
features: {
  analytics: false,
  smartRouting: false,
  linkSafety: false,
  qrCodes: false,
  passwordLinks: false,
  linkExpiry: false,
  utmBuilder: false,
  bulkCsv: false,
  workspaces: false,
  // ...
}
```

- When a feature flag is `false`:
  - Feature tabs and carousel cards render a neutral "Soon" badge.
- When a feature flag is set to `true`:
  - Feature tabs remove the "Soon" indicator.
  - Feature carousel cards display a "Ready" status badge.
- **Latency Stat**: `siteConfig.measuredLatency` defaults to `undefined`. When undefined, the latency stat card is excluded from the Stats row. Setting `measuredLatency` to a real numeric value (e.g., `12`) includes the p95 latency card with an "ms" suffix.

## Shorten Bar Hero Flow

The landing page hero includes a shorten bar that initiates the link creation flow:

1. **Input and Validation**: Enter a destination URL (must start with `http://` or `https://` and be 2048 characters or less). Pressing `/` outside form fields focuses the input.
2. **Submit and Handoff**: Submitting a valid URL navigates to `/signup?url=<encoded-url>`.
3. **Signup Handoff Card**: The signup screen reads the `url` query parameter and displays a confirmation card ("Your link will be ready after signup").
4. **Testing the Shorten Bar**:
   - Valid input: Paste `https://example.test/long-link` or click "Try example", then click "Shorten link". Verify navigation to `/signup?url=https%3A%2F%2Fexample.test%2Flong-link`.
   - Invalid input: Enter `example.test` or click submit with an empty field. Verify an inline error message appears, `aria-invalid="true"` is set, and focus remains on the input.
   - Clipboard paste: When browser clipboard permission is available, click the clipboard icon inside the input to paste instantly.

## Permission Helper

The role-to-capability map lives in `src/config/permissions.js`. It can be checked without a test framework:

```powershell
node -e "import('./src/config/permissions.js').then(({ can }) => console.log(can('Admin', 'members.invite'), can('Viewer', 'members.invite')))"
```

The command prints `true false`.

## Landing Page Configuration

Pricing, Trust, and FAQ content are configured in `src/config/site.js`:

### Pricing (`siteConfig.plans`)
- `status`: Plan pricing status (e.g. `"proposed"`).
- `list`: Array of subscription tiers (`free`, `pro`, `business`).
- To change plan limits or pricing, edit `activeLinks`, `trackedClicksPerMonth`, `analyticsHistoryLabel`, `teamMembers`, `price`, or `cadence`.
- Feature checklists are configured per plan under `features: [{ label, featureFlag }]`.

### Trust Grid (`siteConfig.trustItems`)
Trust grid items in `src/config/site.js` use one of three statuses:
- `live`: Shown normally with no badge.
- `soon`: Shown with a visible "Soon" badge.
- `hidden`: Excluded from the DOM entirely.

These statuses are flipped directly in `src/config/site.js` under `siteConfig.trustItems` once backend capabilities are confirmed.

### FAQ (`siteConfig.faq`)
- Contains an array of questions and plain-text answers.
- Both the visible FAQ accordion and the schema.org `FAQPage` JSON-LD are generated from this array.
- To update questions or answers, edit the `faq` array in `src/config/site.js`.

## Project Structure

```text
ByteURL-Next/
├── docs/
│   └── Memory.md             # Project status, architectural decisions, and version log
├── public/                   # Static assets
├── src/
│   ├── app/                  # Next.js App Router routes and root layout
│   │   ├── globals.css       # Tailwind CSS import, theme tokens, and motion styles
│   │   ├── layout.js         # Root layout with fonts, metadata, skip link, and ThemeProvider
│   │   ├── page.js           # Home page
│   │   ├── login/
│   │   │   └── page.js       # Login route placeholder
│   │   └── signup/
│   │       ├── page.js       # Signup route with Suspense boundary
│   │       └── signup-content.jsx # Client component reading ?url= query param
│   ├── components/
│   │   ├── layout/           # Shared layout components (navbar, footer)
│   │   ├── mockups/          # Interactive/static dashboard mockups
│   │   ├── sections/         # Landing page and route sections
│   │   ├── theme-provider.jsx# next-themes client wrapper
│   │   └── ui/               # shadcn/ui components (button, accordion, tabs)
│   ├── config/
│   │   └── site.js           # Central configuration module (brand, domains, plans, features)
│   ├── hooks/                # Custom React hooks
│   └── lib/
│       ├── cn.js             # Class name merging utility (clsx + tailwind-merge)
│       └── utils.js          # Utility re-exports
├── .env.example              # Sample environment variable template
├── .prettierrc               # Prettier configuration
└── package.json              # Project dependencies and scripts
```
