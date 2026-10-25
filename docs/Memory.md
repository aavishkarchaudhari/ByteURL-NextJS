# Memory

## Current Status

- Phase: F0 (Project Setup) completed.
- Core foundation initialized using Next.js App Router and JavaScript (JSX).
- Design system tokens established as CSS variables in `src/app/globals.css`.
- Theming configured via `next-themes` with zero layout shift or flash.
- Accessibility primitives enabled including skip-to-content and reduced motion handling.
- Placeholder routes (`/`, `/login`, `/signup`) operational with query parameter testing support.

## Key Decisions

1. **Framework & Language**: Next.js 16.4.3 App Router configured in pure JavaScript mode (JSX only, no TypeScript) as specified.
2. **Styling & Design Tokens**: Tailwind CSS 4.3.3 utilizing `@theme inline` variables in `src/app/globals.css`. Semantic variable names (`background`, `foreground`, `muted`, `border`, `primary`, `accent`) provide drop-in slots for subsequent values from `DESIGN.md`.
3. **Component System**: Initialized shadcn/ui via official CLI with JavaScript configuration (`tsx: false`). Installed baseline accessible components: `button`, `accordion`, and `tabs`.
4. **Utility Mapping**: Implemented `src/lib/cn.js` combining `clsx` and `tailwind-merge` to resolve classes cleanly, and aligned UI component imports to `@/lib/cn`.
5. **Configuration Architecture**: Created single source of truth in `src/config/site.js` containing brand parameters, domain mappings, backend API URL, proposed subscription plans (Free, Pro, Business), feature flags with a comment-free `isFeatureEnabled` helper, and navigation links.
6. **Query Parameter Handling**: `/signup` utilizes a client component (`SignupContent`) wrapped in a React `Suspense` boundary to read `?url=` without breaking static generation or SSR guarantees.

## Installed Versions (Verified on October 25, 2026)

### Production Dependencies

- `next`: 16.4.3
- `react`: 19.3.0
- `react-dom`: 19.3.0
- `tailwindcss`: 4.3.3
- `motion`: 14.6.0
- `lucide-react`: 1.61.0
- `next-themes`: 0.4.6
- `clsx`: 2.1.1
- `tailwind-merge`: 3.7.0
- `class-variance-authority`: 0.7.1
- `@base-ui/react`: 1.9.0 (installed by shadcn base)
- `tw-animate-css`: 1.4.0 (installed by shadcn base)
- `shadcn`: 4.22.1

### Development Dependencies

- `eslint`: 9.39.5
- `eslint-config-next`: 16.4.3
- `prettier`: 3.9.10
- `prettier-plugin-tailwindcss`: 0.8.1
- `@tailwindcss/turbopack`: 4.3.3

## Next Task

- **Phase F1**: Design System Tokens Integration & Layout Shell
  - Replace placeholder CSS tokens in `globals.css` with exact values from `DESIGN.md` (Spectral, Inter, Plus Jakarta Sans fonts; warm editorial palette).
  - Implement Navbar and Footer components using `src/config/site.js` data.
  - Implement dark/light theme toggle.
