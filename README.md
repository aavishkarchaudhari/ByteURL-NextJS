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

### Run the frontend against the local backend

The frontend currently runs in `mock` mode by default. To exercise real API
requests, first start the backend dependencies and application in
`ByteURL-Spring-Boot`:

```powershell
docker compose up -d
$env:SPRING_PROFILES_ACTIVE = "local"
.\mvnw.cmd spring-boot:run
```

In a second terminal, configure the frontend for the local API:

```powershell
Copy-Item .env.example .env.local
```

Set `NEXT_PUBLIC_API_MODE=live` in `.env.local`, then run:

```powershell
npm run dev
```

The frontend API base URL defaults to `http://localhost:8080`, and live
requests include cookies so the backend can use an HttpOnly session. The
backend must expose the endpoint being exercised; its current foundation does
not yet provide the auth, workspace, or link controllers.

## NPM Scripts

- `npm run dev`: Starts the Next.js development server.
- `npm run build`: Compiles the application for production.
- `npm run start`: Runs the built production server.
- `npm run lint`: Runs ESLint to check for code issues.
- `npm run format`: Runs Prettier with Tailwind class sorting across files.

## Environment Variables

Defined in `.env.example`:

- `NEXT_PUBLIC_API_BASE_URL`: Reserved backend base URL; leave empty for the demo.
- `NEXT_PUBLIC_SHORT_DOMAIN`: Optional short-link hostname; leave empty to display the site host.
- `NEXT_PUBLIC_SITE_URL`: Canonical site URL (default: `https://byteurl.vercel.app`).
- `NEXT_PUBLIC_API_MODE`: Set to `mock` for the Vercel demo. The `live` mode remains unimplemented; see `docs/BACKEND-SWAP.md`.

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

A demo banner is displayed on auth and app pages when mock mode is active. No real account is ever created in mock mode.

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

## Workspace, Settings, and Invitations Mock Mode

When `NEXT_PUBLIC_API_MODE=mock`, workspace, member, profile, and invite screens operate locally with zero external API calls. Mock state resets whenever the development server is restarted.

### Unified Magic Test Inputs

The following table lists every magic test input across authentication, workspaces, links, profile, and invitation flows:

| Domain | Magic Input | Outcome / Simulated State |
| :--- | :--- | :--- |
| **Auth** | `fail-credentials@example.test` | 401 Invalid credentials (login) |
| **Auth** | `fail-validation@example.test` | 422 Validation error with field error on `email` |
| **Auth** | `fail-ratelimit@example.test` | 429 Rate limited |
| **Auth** | `fail-server@example.test` | 500 Internal server error |
| **Auth** | `taken@example.test` | 409 Email already taken (signup) |
| **Auth** | `invalid-token` | 400 Reset token invalid (password reset) |
| **Auth** | `expired-token` | 400 Reset token expired (password reset) |
| **Profile** | `fail-validation` | 422 Display name validation error |
| **Profile** | `fail-server` | 500 Server error on profile save |
| **Password** | `wrong-password` | 401 Returns "Current password is incorrect." on current password field |
| **Password** | `fail-server` | 500 Server error on password change |
| **Workspace** | `fail-validation` | 422 Validation error on workspace rename/create |
| **Workspace** | `fail-forbidden` | 403 Forbidden |
| **Workspace** | `fail-conflict` | 409 Conflict |
| **Workspace** | `fail-ratelimit` | 429 Rate limited |
| **Workspace** | `fail-server` | 500 Server error |
| **Members** | `mock.user@example.test` (or existing member) | 409 Conflict: email is already a workspace member |
| **Invitations**| `pending.teammate@example.test` (or existing invite) | 409 Conflict: invitation already exists |
| **Invitations**| `invite-expired` | Expired invitation landing state |
| **Invitations**| `invite-revoked` | Revoked invitation landing state |
| **Invitations**| `invite-accepted` | Already-accepted invitation landing state |
| **Invitations**| `invite-missing` | 404 Invitation not found landing state |
| **Links** | `fail-conflict` | 409 Alias already taken |
| **Links** | `fail-quota` | 409 Active links plan quota reached |
| **Links** | `fail-not-found` | 404 Link not found |
| **Links** | `admin` | 422 Reserved alias validation error |

### Testing the App Overview (`/app`)

1. **Unauthenticated Guard**: Visit `/app` while logged out. Verify automatic redirection to `/login?next=%2Fapp`. Log in to return to `/app`.
2. **Display Name**: Verify header displays "Welcome back, [Name]" using the session user name in plain text.
3. **Getting Started Checklist**:
   - "Create your first link": Shows "Done" with a check icon when at least one link exists in the workspace; otherwise renders a "Start" link to `/app/links?create=1`.
   - "Invite a teammate": Links to `/app/settings/members`.
   - "Review workspace settings": Links to `/app/settings/workspace`.
4. **Usage Card**: Displays used links against proposed plan quota (e.g. "2 of 50 links") with progress bar and accessible `aria-label`.
5. **Recent Links**: Displays up to 5 newest links with short link, copy button, and status badge. Zero click numbers or fake counts are displayed.
6. **Card Resilience**: Each overview card loads and handles errors independently with loading skeletons and inline retry buttons.

### Testing Workspace Settings (`/app/settings/workspace`)

1. **Rename Form**:
   - The "Save changes" button is disabled until the name is edited (`isDirty`).
   - Saving updates the workspace name, displays a success toast, makes an `aria-live` announcement, and immediately updates the AppShell workspace display.
   - Enter `fail-validation` to verify inline validation handling.
2. **Read-Only Rows**: Verify workspace slug is displayed with the note "The slug is managed by the server." Verify plan name and plan limits from `config.plans`.
3. **Danger Zone & Workspace Deletion**:
   - Visible only when the user has `workspace.delete` permission (Owner role).
   - Click "Delete workspace" to open the confirmation alert dialog.
   - Verify the Cancel button has initial autofocus.
   - The destructive "Delete workspace" button remains disabled until the exact workspace name is typed into the confirmation field.
   - On deletion: displays toast, logs out via `authService.logout()`, and redirects to `/login`.
4. **View-Only Access**: Viewers and Members see read-only plain text and the notice "You have view-only access." The Danger Zone is completely hidden.

### Testing Members and Invitations (`/app/settings/members`)

1. **Members Table**:
   - Displays name, email, role badge, and joined date formatted with `Intl.DateTimeFormat`.
   - The logged-in user's row displays a "You" badge.
   - On viewports below 768px, the table transforms into responsive stacked cards.
2. **Role Changes**:
   - Per-row role select is visible only when permitted and the target is not an Owner or self.
   - Changing a role triggers an optimistic update with a row spinner, success toast, and `aria-live` announcement.
   - If an error occurs, the select reverts with an error toast.
3. **Protection Rules**:
   - **Self-Protection**: A user cannot edit their own role ("Cannot edit own role") or remove themselves ("You cannot remove yourself.").
   - **Owner Protection**: Admins cannot demote or remove Owners ("Admins cannot remove workspace owners.").
   - **Last Owner Rule**: When only one Owner remains, removal is disabled with the visible notice "Workspaces must have at least one owner."
4. **Member Removal**:
   - Clicking remove opens an alert dialog naming the member in plain text. Cancel has default autofocus.
   - Confirming removes the member and displays a success toast.
5. **Inviting Teammates**:
   - Click "Invite member" to open the dialog.
   - Enter an already-registered or already-invited email (e.g. `mock.user@example.test` or `pending.teammate@example.test`). Verify an inline 409 Conflict error appears on the email field and focus moves to it.
   - Enter a new valid email and submit. Verify dialog closes, toast appears, and the pending list refreshes.
6. **Pending Invitations**:
   - Shows sent date, role, and "Pending" status badge.
   - Click "Resend" to test the row spinner and success toast.
   - Click "Revoke" to open the confirmation alert dialog (Cancel auto-focused) and remove the invitation.

### Testing Profile Settings (`/app/settings/profile`)

1. **Display Name**: Edit display name (2 to 80 characters). Save button is disabled until edited. On submit, displays pending spinner and toast "Profile updated successfully."
2. **Email Address**: Read-only plain text that cannot be edited.
3. **Change Password**:
   - Enter `wrong-password` in the current password field: verify inline field error "Current password is incorrect." appears and focus shifts to the field.
   - Enter new password and watch the `PasswordStrength` checklist update as you type.
   - Confirm password validation requires matching passwords.
   - Paste is fully supported and never blocked on any password input.

### Testing Invitation Landing Pages (`/invite/[token]`)

1. **Logged-Out Redirection**: Visit `/invite/test-token` while logged out. Verify redirection to `/login?next=%2Finvite%2Ftest-token`. Log in and verify return to the invitation page.
2. **Security Check**: Verify the raw token string is never rendered in the page text or DOM.
3. **Active Invitation**: Visit `/invite/valid-token`. View the workspace name and role in plain text.
   - Click "Accept invitation": displays "Invitation accepted" state with link to `/app`.
   - Click "Decline": opens confirmation dialog (Cancel auto-focused); on confirm, displays neutral "Invitation declined" state.
4. **Special Token States**:
   - `/invite/invite-expired`: Displays "Invitation expired" state with guidance to request a new invite.
   - `/invite/invite-revoked`: Displays "Invitation revoked" state.
   - `/invite/invite-accepted`: Displays "Invitation accepted" state with link to `/app`.
   - `/invite/invite-missing`: Displays 404 "Invitation not found" state.
   - `/invite/fail-server`: Displays error alert with correlation ID and "Retry" button.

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
   - Clipboard paste: When browser clipboard permission is available, click the clipboard icon inside the input to paste directly.

## Permission Helper

The role-to-capability map lives in `src/config/permissions.js`. It can be checked without a test framework:

```powershell
node -e "import('./src/config/permissions.js').then(({ can }) => process.stdout.write(can('Admin', 'members.invite') + ' ' + can('Viewer', 'members.invite') + '\n'))"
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
│   ├── BACKEND-SWAP.md       # Guide for swapping mock adapters with live API
│   ├── Design.md             # Visual specification and design tokens
│   ├── Memory.md             # Architecture decisions and progress log
│   └── RULES.md              # Engineering rules and constraints
├── public/                   # Static assets (bg_image.png, favicon, etc.)
├── src/
│   ├── app/                  # Next.js App Router routes, layouts, and SEO files
│   │   ├── (app)/            # Authenticated app shell and views (/app, /app/links, settings)
│   │   ├── (auth)/           # Authentication flows and invitation landing (/login, /signup, etc.)
│   │   ├── error.js          # Route error boundary
│   │   ├── global-error.js   # Root layout error boundary
│   │   ├── globals.css       # Tailwind CSS theme tokens and animations
│   │   ├── layout.js         # Root layout with fonts, metadata, skip link
│   │   ├── not-found.js      # 404 page
│   │   ├── opengraph-image.jsx # Dynamic OpenGraph social card
│   │   ├── page.js           # Public landing page
│   │   ├── robots.js         # Robots crawling rules
│   │   └── sitemap.js        # Dynamic XML sitemap
│   ├── components/           # UI components organized by domain
│   │   ├── app/              # App dashboard views and checklists
│   │   ├── auth/             # Authentication forms and invitation components
│   │   ├── layout/           # Shared layout (navbar, footer, reveal)
│   │   ├── links/            # Link management, table, cards, dialogs
│   │   ├── members/          # Workspace member list and invitation modal
│   │   ├── mockups/          # Decorative dashboard mockup
│   │   ├── profile/          # User profile and password forms
│   │   ├── sections/         # Landing page sections and JSON-LD components
│   │   ├── ui/               # shadcn/ui primitive components
│   │   └── workspaces/       # Workspace settings forms
│   ├── config/
│   │   ├── permissions.js    # Role-based capability map
│   │   └── site.js           # Central configuration module
│   └── lib/                  # Services, adapters, and utilities
│       ├── auth/             # AuthService and mock adapter
│       ├── links/            # LinkService and mock adapter
│       ├── workspaces/       # WorkspaceService and mock adapter
│       └── cn.js             # Tailwind class merging utility
├── .env.example              # Environment variable template
├── .prettierrc               # Prettier configuration
└── package.json              # Project dependencies and scripts
```
