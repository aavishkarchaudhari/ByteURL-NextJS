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

## Auth Mock Mode

When `NEXT_PUBLIC_API_MODE=mock`, auth forms are wired to a local mock adapter. Use the following magic email addresses to trigger specific outcomes on any auth form:

| Email                           | Outcome                                            |
| ------------------------------- | -------------------------------------------------- |
| `fail-credentials@example.test` | 401 Invalid credentials                            |
| `fail-validation@example.test`  | 422 Validation error with a field error on `email` |
| `fail-ratelimit@example.test`   | 429 Rate limited                                   |
| `fail-server@example.test`      | 500 Internal server error                          |
| Any other email                 | Success                                            |

A dev-only banner is displayed on auth pages when mock mode is active. No real account is ever created in mock mode.

## Workspace Mock Mode

Workspace screens use a local, in-memory adapter only when `NEXT_PUBLIC_API_MODE=mock`. Use one of these values in a workspace name, slug, member email, invitation email, or invite token to exercise its error state: `fail-validation`, `fail-forbidden`, `fail-conflict`, `fail-ratelimit`, or `fail-server`. Restarting the development server resets its state.

## Link Mock Mode

Link screens use a local, in-memory adapter only when `NEXT_PUBLIC_API_MODE=mock`. Its sample destinations use the reserved `example.test` domain and are never displayed outside mock mode. Use `fail-conflict`, `fail-validation`, `fail-forbidden`, `fail-not-found`, `fail-ratelimit`, or `fail-server` in the appropriate input to simulate errors. A reserved alias such as `admin` also simulates validation. Restarting the development server resets the mock links.

## Permission Helper

The role-to-capability map lives in `src/config/permissions.js`. It can be checked without a test framework:

```powershell
node -e "import('./src/config/permissions.js').then(({ can }) => console.log(can('Admin', 'members.invite'), can('Viewer', 'members.invite')))"
```

The command prints `true false`.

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
