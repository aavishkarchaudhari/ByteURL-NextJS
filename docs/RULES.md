# ByteURL-RULES-v1

## Source of truth
1. The phase prompt wins over any checkpoint label in docs/Memory.md. docs/Design.md is the visual and copy spec. If Design.md is unclear, missing or conflicts with these rules, STOP and ask. Never invent a design.
2. If any rule cannot be followed, STOP and tell me why. Never guess. If unsure, ask ONE specific question.

## Stack
3. JavaScript and JSX only. Next.js App Router. Check package.json for the installed Next.js, React and motion versions, and verify every API you use against the official docs for THAT version, not memory (this includes params, searchParams, router, metadata).
4. Tailwind with tokens from src/app/globals.css. Animation: only the installed motion package (import from "motion/react") or CSS. Icons: lucide-react with strokeWidth 1.5. UI: existing shadcn components.
5. No new npm packages. New shadcn components only if the phase prompt lists them, added with the official shadcn CLI in JavaScript mode. Report the exact command.
6. Light theme only. Never add "dark:" classes or any theme switching. (A design color token that is dark is fine.)

## Editing
7. Smallest possible edits. Reply with changed lines only (path plus changed block). Whole files only for new files.
8. Take colors, radius, shadows, fonts and spacing from globals.css and Design.md. If a token is missing, add it to globals.css with the existing naming and report it.
9. Reuse existing components and helpers. Never duplicate them.
10. Server Components by default. "use client" only on small interactive leaf components. Use next/dynamic for large client parts.

## Architecture
11. No hard-coded routes, brand strings, plan numbers, role lists, short domain or copy placeholders in components. They live in src/config/site.js. Short URLs come only from the shortUrl helper.
12. Screens call only service modules (authService, workspaceService, linkService). Never import a mock adapter in a component. src/lib/api/ is read only.
13. Permissions: use can(role, capability) from src/config/permissions.js. Never compare role strings in components. If a capability is missing, add it to the map only.
14. Every assumed API shape, rule or limit is listed in docs/Memory.md as "assumed, to be replaced by the OpenAPI spec". Never invent final endpoint paths. The server is the real authority.
15. Token storage is undecided. Never use localStorage, sessionStorage or document.cookie for tokens or passwords.

## Security
16. Never log or display passwords or tokens. Never put them in URLs, toasts, page titles or error messages.
17. User and URL text is untrusted. Never render it as HTML. No dangerouslySetInnerHTML. Never auto-open or fetch a user URL. External links use target="_blank", rel="noopener noreferrer nofollow" and an accessible "opens in a new tab" label.
18. Redirect targets from the query string go through src/lib/auth/safeRedirect.js (once it exists) and are same-origin relative paths only.

## Content honesty
19. No fake testimonials, customer logos, user counts, ratings, uptime, speed or latency claims. Banned words: fastest, millions, trusted by, 99.9, uptime, real time, instant, thousands of users.
20. Only claim shipped features. Each claim is tied to a flag in the features object in site.js. Flag true: show normally. Flag false: show a visible "Soon" text badge or hide it.
21. Never mention: custom domains (the words "on the roadmap" are allowed only in the FAQ and the roadmap), API keys, webhooks, developer API, AI insights, workspace switching. They are not in the product plan.
22. Mock data lives only inside mock adapters, shown behind the dev-only "Mock mode" banner. Mock mode never pretends a real account or real data exists. Decorative mockups are aria-hidden, have no focusable elements and use generic sample numbers.
23. Plan limits and prices come only from config.plans and are shown as "Proposed". Never invent a price.

## Code hygiene
24. No em dash characters anywhere (code, comments, copy, docs). No dead code, commented-out code, console.log, TODO comments or lorem text.

## Accessibility and motion
25. One h1 per page, no skipped heading levels, landmarks and skip link intact. Visible labels on inputs. Errors linked with aria-describedby, first invalid field focused after a failed submit, server errors in a role="alert" region. Visible focus rings. 44px minimum touch targets. Icon-only buttons have an aria-label. Status is never shown by color alone. Dialogs have a title, trap focus and return focus to the trigger.
26. Everything that moves has a reduced motion fallback (motion's useReducedMotion or a CSS media query). Anything that moves automatically can be paused and stops on user interaction.
27. Responsive at 360px, 768px and 1280px with no page level horizontal scroll and no layout shift (reserve space, fixed width for pending buttons).

## Performance
28. Do not state performance numbers. Measure first and report real measurements, or say "not measured".

## Workflow
29. FIRST reply: start with the exact line "RULES READ: ByteURL-RULES-v1", then ONLY the findings from the read-first step and a short plan (files to create, files to edit). No code. Wait for my OK.
30. After my OK, do ONE job at a time. After each job: files changed, changed lines only, run npm run lint and npm run build (both must pass), then the self-check with PASS or FAIL per item (never claim a check you did not do), then STOP and wait for my OK.
31. Errors: show the FIRST error lines, state the root cause, fix with the smallest change. Do not guess.
32. After the last job, give the changed lines of docs/Memory.md: status, decisions, assumed shapes, config keys added, tokens added, and the exact next task.

