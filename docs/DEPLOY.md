# Vercel deployment

## Project settings

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Root directory | Repository root |
| Install command | Vercel default (`npm install`) |
| Build command | Vercel default (`next build`) |
| Node.js version | 26.x |
| Production branch | `main` |

## Environment variables

Set these for the Production environment:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_MODE` | `mock` |
| `NEXT_PUBLIC_API_BASE_URL` | Empty |
| `NEXT_PUBLIC_SHORT_DOMAIN` | Empty |
| `NEXT_PUBLIC_SITE_URL` | `https://byteurl.vercel.app` |

`NEXT_PUBLIC_` variables are inlined at build time. Redeploy after changing
one of these values.

The demo uses local mock adapters. It does not create real accounts, call a
backend, or redirect short links. Add a custom domain later in Vercel under
Project Settings, Domains, then update `NEXT_PUBLIC_SITE_URL` and redeploy.

Preview deployments are kept out of search by `robots.txt`; only production
allows the landing page to be crawled.

## Post-deploy smoke test

1. Open `/`, `/login`, `/signup`, `/forgot-password`, and `/reset-password`.
2. Confirm the demo banner appears and no backend request leaves the browser.
3. Sign up with a test email, open `/app/links`, and create a mock link.
4. Open `/robots.txt`, `/sitemap.xml`, and `/opengraph-image`.
5. Confirm `/app` redirects to login when logged out.
