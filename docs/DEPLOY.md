# Vercel deployment

## Project settings

| Setting | Value |
| --- | --- |
| Framework preset | Next.js |
| Root directory | Repository root |
| Install command | Vercel default (`npm install`) |
| Build command | Vercel default (`next build`) |
| Node.js version | 22.x or higher |
| Production branch | `main` |

## Environment variables

Set these for the Production environment in Vercel:

| Variable | Value |
| --- | --- |
| `NEXT_PUBLIC_API_MODE` | `live` |
| `NEXT_PUBLIC_API_BASE_URL` | Your Render API URL (e.g. `https://byteurl-api.onrender.com`) |
| `NEXT_PUBLIC_SHORT_DOMAIN` | Optional custom short-link domain; leave empty to use backend `shortUrl` |
| `NEXT_PUBLIC_SITE_URL` | Your Vercel frontend URL (e.g. `https://byteurl.vercel.app`) |

On the Spring Boot backend (Render), make sure `BYTEURL_CORS_ALLOWED_ORIGINS` includes the exact Vercel origin (`https://byteurl.vercel.app`) without a trailing slash, and `BYTEURL_FRONTEND_BASE_URL` matches `NEXT_PUBLIC_SITE_URL` so password-reset emails link back to the frontend.

`NEXT_PUBLIC_` variables are inlined at build time. Redeploy after changing any of these values.

## Post-deploy smoke test

1. Open `/`, `/login`, `/signup`, `/forgot-password`, `/privacy`, and `/terms`.
2. Register a new account and confirm immediate redirect into `/app/links`.
3. Create a short link with an optional title/expiration, copy the short URL, open it, and verify the 302 redirect and updated click analytics on `/app/links/[id]`.
4. Test disabling, re-enabling, editing, and deleting a link.
5. Open `/app/settings/profile`, test `/forgot-password`, and confirm Sign out / Sign out of all devices revokes active sessions.
6. Confirm logged-out access to `/app` redirects cleanly to `/login?next=%2Fapp`.
