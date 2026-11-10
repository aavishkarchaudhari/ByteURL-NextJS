# Backend Swap Guide

This document outlines how to transition ByteURL-NextJS from development mock mode to a production backend.

## 1. Overview of Architecture

ByteURL-NextJS uses an adapter pattern for all data access:
- `src/lib/auth/authService.js` routes calls to `mockAuthAdapter.js` or `liveAuthAdapter.js`.
- `src/lib/workspaces/workspaceService.js` routes calls to `mockWorkspaceAdapter.js` or `liveWorkspaceAdapter.js`.
- `src/lib/links/linkService.js` routes calls to `mockLinksAdapter.js` or `liveLinksAdapter.js`.

UI screens never call mock adapters directly. They interact exclusively with service modules.

## 2. Configuration Switch

To switch to the live backend, configure your environment variables:

```bash
# In .env.local
NEXT_PUBLIC_API_MODE=live
NEXT_PUBLIC_API_BASE_URL=https://api.byteurl.dev
NEXT_PUBLIC_SITE_URL=https://byteurl.dev
NEXT_PUBLIC_SHORT_DOMAIN=byte.ly
```

When `NEXT_PUBLIC_API_MODE=live`:
1. The mock mode banner disappears.
2. The mock adapters are bypassed.
3. Live adapters issue `fetch` requests to `NEXT_PUBLIC_API_BASE_URL`.

## 3. Expected Live API Endpoints

All endpoints expect and return JSON with standard HTTP status codes.

### Authentication Endpoints

| Method | Path | Request Body | Success Response |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | `{ email, password }` | `{ user, workspace }` |
| `POST` | `/api/v1/auth/signup` | `{ name, email, password }` | `{ user, workspace }` |
| `POST` | `/api/v1/auth/forgot-password` | `{ email }` | `{ success: true, message }` |
| `POST` | `/api/v1/auth/reset-password` | `{ token, password }` | `{ success: true, message }` |
| `GET` | `/api/v1/auth/session` | None (reads cookie) | `{ user, workspace }` or `401` |
| `POST` | `/api/v1/auth/logout` | None | `{ success: true }` |
| `PATCH` | `/api/v1/auth/profile` | `{ name }` | `{ user }` |
| `PATCH` | `/api/v1/auth/password` | `{ currentPassword, newPassword }` | `{ success: true }` |

### Workspace & Team Endpoints

| Method | Path | Request Body | Success Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/workspaces` | None | `[ { id, name, slug, role } ]` |
| `GET` | `/api/v1/workspaces/:id` | None | `{ id, name, slug, role, plan, linksUsed, linksLimit }` |
| `PATCH` | `/api/v1/workspaces/:id` | `{ name, slug }` | `{ id, name, slug }` |
| `GET` | `/api/v1/workspaces/:id/members` | None | `[ { id, name, email, role, joinedAt } ]` |
| `POST` | `/api/v1/workspaces/:id/invitations` | `{ email, role }` | `{ id, email, role, token, expiresAt }` |
| `PATCH` | `/api/v1/workspaces/:id/members/:memberId/role` | `{ role }` | `{ id, role }` |
| `DELETE` | `/api/v1/workspaces/:id/members/:memberId` | None | `{ success: true }` |
| `GET` | `/api/v1/invitations/:token` | None | `{ id, workspaceName, inviterName, role, email, status }` |
| `POST` | `/api/v1/invitations/:token/accept` | None | `{ success: true, workspaceId }` |
| `POST` | `/api/v1/invitations/:token/decline` | None | `{ success: true }` |

### Link Management Endpoints

| Method | Path | Request Body | Success Response |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/workspaces/:id/links` | Query params: `search, status, sort, page` | `{ links: [...], total, page, pageSize }` |
| `POST` | `/api/v1/workspaces/:id/links` | `{ destinationUrl, customAlias, title, tags }` | `{ id, shortUrl, alias, destinationUrl, ... }` |
| `GET` | `/api/v1/workspaces/:id/links/:linkId` | None | `{ id, shortUrl, destinationUrl, clicks, ... }` |
| `PATCH` | `/api/v1/workspaces/:id/links/:linkId` | `{ destinationUrl, title, status }` | `{ id, ...updatedLink }` |
| `POST` | `/api/v1/workspaces/:id/links/bulk-archive` | `{ linkIds: [...] }` | `{ count, archivedIds }` |
| `POST` | `/api/v1/workspaces/:id/links/bulk-delete` | `{ linkIds: [...] }` | `{ count, deletedIds }` |
| `GET` | `/api/v1/workspaces/:id/links/check-alias` | Query param: `alias` | `{ available: boolean, reason?: string }` |

## 4. Token Storage and Session Handling

Security rules for authentication tokens:
1. Tokens must never be stored in browser `localStorage`, `sessionStorage`, or accessed via client-side JavaScript.
2. The recommended strategy is `HttpOnly`, `Secure`, `SameSite=Lax` cookies set by the backend on `/api/v1/auth/login` and `/api/v1/auth/signup`.
3. If an `Authorization: Bearer <token>` header strategy is required, store the short-lived token in an in-memory variable inside `liveAuthAdapter.js` and use an `HttpOnly` refresh token cookie to rotate it.
4. Next.js App Router Server Components read session state via the cookie forwarded during server-side fetch requests.

## 5. Error Contract and Correlation IDs

When an error occurs, the live API must return a structured JSON response matching this schema:

```json
{
  "error": {
    "code": "ALIAS_ALREADY_TAKEN",
    "message": "The custom alias 'launch' is already in use.",
    "correlationId": "req_8f12a0d9b4c7",
    "details": {
      "field": "alias"
    }
  }
}
```

Frontend error handling behavior:
- `error.message`: Displayed in accessible alert boxes and form field feedback.
- `error.correlationId`: Rendered as "Reference ID: req_..." so users can quote it to customer support without leaking sensitive request details.
- `error.code`: Used by service adapters to map errors to specific form fields (e.g., highlighting the alias input on `ALIAS_ALREADY_TAKEN`).

