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

- `NEXT_PUBLIC_API_BASE_URL`: Base URL for the ByteURL backend API (default: `http://localhost:8080`).
- `NEXT_PUBLIC_SHORT_DOMAIN`: Short domain hostname for generated links.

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
│   │   ├── page.js           # Home page placeholder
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
│   │   └── site.js           # Central configuration module (brand, domains, api, plans, features)
│   ├── hooks/                # Custom React hooks
│   └── lib/
│       ├── cn.js             # Class name merging utility (clsx + tailwind-merge)
│       └── utils.js          # Utility re-exports
├── .env.example              # Sample environment variable template
├── .prettierrc               # Prettier configuration
└── package.json              # Project dependencies and scripts
```
