# ByteURL Frontend

![Next.js 16.5](https://img.shields.io/badge/Next.js-16.5-black)
![React 19.3](https://img.shields.io/badge/React-19.3-61dafb)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind%20CSS-4-38bdf8)
![JavaScript](https://img.shields.io/badge/Language-JavaScript-f7df1e)

Production web application and thin redirect edge for **ByteURL**, built with Next.js 16 App Router (Turbopack, Cache Components, Partial Prefetching) and backed by the [ByteURL Spring Boot API](https://github.com/aavishkarchaudhari/ByteURL-Spring-Boot).

## What it does

- **Landing and SEO**: Public marketing landing page with hero shorten bar (`/` keyboard shortcut routing into `/signup?url=...`), Schema.org JSON-LD (`SoftwareApplication`, `FAQPage`), dynamic OpenGraph image (`src/app/opengraph-image.jsx`), `robots.js`, and `sitemap.js`.
- **Authentication and sessions**: `/login`, `/signup`, `/forgot-password`, and `/reset-password` wired to `/api/v1/auth/*` and `/api/v1/me` with single-flight JWT refresh (`src/lib/api/client.js`), `logout`, `logout-all`, and open-redirect validation (`src/lib/auth/safeRedirect.js`).
- **Link management**: Authenticated dashboard (`/app`, `/app/links`, `/app/links/[id]`) with link creation, editing, optional UTC expiration timestamps, enable/disable toggles, soft delete, bulk actions, debounced search, status filtering, sorting, pagination, and a 500-link per-account quota meter.
- **Privacy-first click analytics**: Per-link click totals, daily UTC history (up to 366 days), and recent visit breakdown on `/app/links/[id]`.
- **Frontend-domain short links**: Short URLs render on `https://byteurl.vercel.app/{code}` (or `NEXT_PUBLIC_SHORT_DOMAIN` / `http://localhost:3000/{code}` locally) via a thin `GET`/`HEAD` pass-through route (`src/app/[code]/route.js`), while the Spring Boot backend remains authoritative for validation, Redis caching, `404`/`410` evaluation, loop prevention, and click ingestion.

## Architecture

```mermaid
flowchart LR
  Visitor["Visitor Browser / Client"] -->|"GET/HEAD /{code}"| Proxy["Next.js Thin Proxy (src/app/[code]/route.js)"]
  Proxy -->|"Forward UA, Referer, X-Forwarded-For"| RedirectAPI["Spring Boot RedirectController"]
  RedirectAPI -->|"302 Location / 404 / 410"| Proxy
  Proxy -->|"302 Location or Styled HTML / Problem JSON"| Visitor

  User["Dashboard User"] -->|"App UI (/app/**, /login, /signup)"| NextApp["Next.js App Router"]
  NextApp -->|"Bearer JWT + /api/v1/*"| BackendAPI["Spring Boot REST API"]
```

### Short-link redirect flow

1. A visitor opens `https://byteurl.vercel.app/{code}`.
2. Static Next.js routes (`/`, `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/privacy`, `/terms`, `/app/**`) take precedence automatically.
3. Unmatched root segments hit `src/app/[code]/route.js`, which checks the code format (`/^[A-Za-z0-9_-]{3,32}$/`) and proxies `GET`/`HEAD` to `${NEXT_PUBLIC_API_BASE_URL}/{code}` with `redirect: "manual"` and `cache: "no-store"`.
4. Spring Boot resolves the code through L1 Caffeine / L2 Redis / PostgreSQL, queues a privacy-first click event, and returns `302 Location`, `404`, or `410`.
5. Next.js forwards `302` (`Cache-Control: no-store`) directly, or renders RFC 9457 `application/problem+json` for API clients and a styled ByteURL status page for browsers on `404`/`410`.

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.5.0 (App Router, Turbopack, `cacheComponents`, `partialPrefetching`) |
| UI & Styling | React 19.3.0, Tailwind CSS 4, shadcn/ui, Base UI, Lucide React |
| Forms & Validation | React Hook Form 7, Zod 4, `@hookform/resolvers` |
| Motion & Feedback | Motion 14, Sonner |
| Tooling | ESLint 9 (`eslint-config-next`), Prettier 3 + `prettier-plugin-tailwindcss` |

## Environment variables

Configured in `.env.example` and `.env.local`:

| Variable | Description | Example / Default |
|---|---|---|
| `NEXT_PUBLIC_API_MODE` | `"live"` for the Spring Boot backend, or `"mock"` for standalone demo mode | `live` |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the Spring Boot API | `http://localhost:8080` |
| `NEXT_PUBLIC_SITE_URL` | Canonical frontend URL used for metadata and default short links | `http://localhost:3000` |
| `NEXT_PUBLIC_SHORT_DOMAIN` | Optional custom short-link hostname; leave empty to use `NEXT_PUBLIC_SITE_URL` | _(empty)_ |

## Run locally

Prerequisites: **Node.js 22+** and **npm 11+**.

### 1. Start the backend (`ByteURL-Spring-Boot`)

```powershell
cd ..\ByteURL-Spring-Boot
docker compose up -d
$env:SPRING_PROFILES_ACTIVE = "local"
.\mvnw.cmd spring-boot:run
```

### 2. Start the frontend (`ByteURL-NextJS`)

```powershell
npm install
Copy-Item .env.example .env.local
```

Set `.env.local` for local development:

```env
NEXT_PUBLIC_API_MODE=live
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
NEXT_PUBLIC_SHORT_DOMAIN=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Then start the dev server:

```powershell
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Short links created locally resolve via `http://localhost:3000/{code}`.

<details>
<summary>Standalone mock mode (without running the backend)</summary>

Set `NEXT_PUBLIC_API_MODE=mock` in `.env.local` and run `npm run dev`. Mock adapters live in `src/lib/auth/mockAuthAdapter.js` and `src/lib/links/mockLinkAdapter.js`, display a demo banner, and support magic test inputs:

- **Auth (`example.test`)**: `fail-credentials@example.test` (401), `fail-validation@example.test` (422), `fail-ratelimit@example.test` (429), `fail-server@example.test` (500), `taken@example.test` (409 on signup), `expired-token` / `invalid-token` (400 on password reset).
- **Links**: `fail-conflict`, `fail-quota`, `fail-forbidden`, `fail-not-found`, `fail-ratelimit`, `fail-server`, `fail-validation`, or reserved alias `admin`.
- Mock links are stored in client memory only and do not redirect via `src/app/[code]/route.js`.

</details>

## Scripts

- `npm run dev`: Start the Next.js development server.
- `npm run build`: Run the production build.
- `npm run start`: Serve the production build.
- `npm run lint`: Run ESLint across the repository.
- `npm run format`: Format files with Prettier and sort Tailwind classes.

## Deployment (Vercel + Render)

- **Vercel**: Set `NEXT_PUBLIC_API_MODE=live`, `NEXT_PUBLIC_API_BASE_URL` to your Render API URL, `NEXT_PUBLIC_SITE_URL=https://byteurl.vercel.app`, and leave `NEXT_PUBLIC_SHORT_DOMAIN` empty (or set a custom short domain).
- **Render (`ByteURL-Spring-Boot`)**: Set `BYTEURL_CORS_ALLOWED_ORIGINS`, `BYTEURL_FRONTEND_BASE_URL`, and `BYTEURL_SHORT_BASE_URL` to `https://byteurl.vercel.app` so password-reset links, generated `shortUrl` values, CORS, and self-redirect loop protection stay aligned.

## License and author

All rights reserved. See [LICENSE](LICENSE) for details.
Built by **Aavishkar Chaudhari** ([GitHub](https://github.com/aavishkarchaudhari)).
