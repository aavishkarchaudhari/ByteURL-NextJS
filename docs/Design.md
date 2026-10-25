# DESIGN.md: ByteURL Landing Page and App Visual System

Adapted from the "Selene" AI SaaS landing page reference. Same look, same components, same motion; content rewritten for ByteURL.

## 0. Rules for whoever builds this (read first)

- **Honest content only.** The landing page may claim only features that are shipped. Anything from a later backend phase is hidden or shown with a "Coming soon" badge until it ships. No invented testimonials, customer logos, user counts, or performance numbers.
- **Performance numbers** (for example redirect latency) appear only after they are measured with k6 and recorded in the backend docs. Until then, the tile is hidden.
- **Plan limits and prices** are never hard-coded in components. Read them from one config object (later, from the plans API) so the page never disagrees with billing.
- Mock data inside dashboard illustrations is decorative. It must look plausible but is never presented as real customer data.

## 1. Overview

- Style: warm, editorial, premium SaaS. Cream background, serif display headings, soft shadows, rounded cards, subtle blur and glassmorphism.
- Sections (top to bottom):
  1. Sticky navbar (logo left, links center, CTAs right)
  2. Hero (badge, H1, subtext, shorten bar and secondary CTA, dashboard mockup with gradient fade)
  3. Capability strip with a marquee of feature icons
  4. Feature tabs ("Analytics / Smart routing / Link safety / AI insights") with a mock dashboard card
  5. Stats row (facts with serif numbers and dividers)
  6. Feature carousel (cards with image, stat chip, title, description)
  7. Developer API block (dark code card)
  8. Promise block with quote and optional product video
  9. Pricing (3 cards: Free, Pro (featured, dark), Business)
  10. Trust grid (3 cards: privacy, safety, isolation)
  11. FAQ accordion (5 items)
  12. Engineering notes (2 blog cards, optional)
  13. Footer (link columns, copyright, theme toggle, creator credit)

## 2. Page content (section by section)

### 2.1 Navbar

- Logo wordmark: `byteurl` (lowercase).
- Center links: Product (with chevron and dropdown: Analytics, Smart routing, Link safety, API), Features, Pricing, Docs, FAQ.
- Right: secondary button "Log in", primary button "Get started" (with arrow icon).
- Links scroll to sections; Docs and Log in go to their routes.

### 2.2 Hero

- Eyebrow badge: `FAST · SAFE · SMART LINKS`
- H1: **Short links. Sharper insight.**
- Subtext: "ByteURL turns long URLs into fast, trackable links with smart routing, built-in safety checks, and an API your team will actually enjoy."
- Shorten bar (glass pill, max-width 560px, centered): input placeholder "Paste a long URL here", with the primary button "Shorten link" inside the pill on the right. On submit, go to `/signup?url=<encoded url>`. Validate that the value looks like an http or https URL before navigating.
- Below the bar: secondary button "See how it works" (scrolls to Feature tabs).
- Microcopy under the buttons (12px, #5E5E5E): "Free plan available. No credit card required." (Confirm this is true at launch.)
- Visual: the dashboard mockup (see Components > Mock dashboard panel), perspective-tilted, fading into the page with the bottom gradient mask. Content: "Overview" header; three stat blocks (Total clicks, Unique visitors, Active links); a line chart of clicks over 7 days; a countries bar list; a recent-links report with tags (Active, Scanning, Flagged).
- Headline words reveal one by one (staggered, blur to sharp).

### 2.3 Capability strip (marquee)

- Small centered label (eyebrow style): `EVERYTHING IN ONE LINK PLATFORM`
- Marquee items (icon plus label, 44px icons): Custom aliases, QR codes, Click analytics, Smart routing, Password links, Link expiry, UTM builder, Bulk CSV, Webhooks, REST API, Link safety, Team workspaces.
- Only show items for shipped features.

### 2.4 Feature tabs

- Eyebrow: `PLATFORM`. H2: **One link. Every insight.**
- Four tabs, auto-advancing every 6 seconds with the progress bar; clicking a tab selects it and pauses auto-advance.

| Tab           | Title                                  | Text                                                                                                         | Mock card content                                                                          |
| ------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Analytics     | Know who clicked, and from where       | Clicks, unique visitors, countries, devices and referrers, updated within seconds.                           | Line chart, country and device bars, date-range chip                                       |
| Smart routing | Send every visitor to the right place  | Route by device, country, time, or split traffic for A/B tests, all from one short link.                     | Rule list: "iOS → App Store", "India → /in", "Otherwise → /global", plus a 60/40 split bar |
| Link safety   | Keep every link clean and alive        | Destinations are scanned before going live and re-checked on a schedule. Broken or unsafe links are flagged. | Report rows with tags: Safe (green), Scanning (amber), Flagged (red)                       |
| AI insights   | Understand your links in plain English | A weekly summary of what changed and why it matters, plus alerts when traffic spikes or drops. Pro plan.     | Summary card in serif text and an anomaly alert pill                                       |

### 2.5 Stats row

Four items separated by vertical dividers, with serif numerals. Every value must be true by design or measured.

| Value           | Label                                                               |
| --------------- | ------------------------------------------------------------------- |
| 3.5T+           | Unique short codes (7-character Base62)                             |
| 0               | Raw IP addresses stored                                             |
| 4               | Smart routing rule types                                            |
| `{measured}` ms | p95 redirect latency. **Hidden until a recorded k6 result exists.** |

### 2.6 Feature carousel

- H2: **Everything a link needs.** Body: "From a first short link to a team-wide link program."
- Six cards. Each has an image area, a glass overlay with a stat chip, a title, and a description.

| Card | Stat chip           | Title                       | Description                                                                              |
| ---- | ------------------- | --------------------------- | ---------------------------------------------------------------------------------------- |
| 1    | PNG and SVG         | Custom aliases and QR codes | Pick a memorable alias and download a scannable QR code in one click.                    |
| 2    | Date or click limit | Password and expiring links | Protect sensitive links and let campaigns end on their own.                              |
| 3    | Import and export   | Bulk CSV                    | Create hundreds of links at once and export them whenever you need.                      |
| 4    | Tag once            | UTM and campaigns           | Group links into campaigns and build UTM parameters without typos.                       |
| 5    | HMAC-signed         | Webhooks                    | Get notified when links are created, clicked or expire, with signed, retried deliveries. |
| 6    | 4 roles             | Workspaces and roles        | Invite your team and control who can view, edit or manage.                               |

- Image area: a cropped product UI illustration on a warm gradient (olive to amber). No stock photography.
- Controls: two 32px round buttons (previous, next) below the track.

### 2.7 Developer API block

- Eyebrow: `FOR DEVELOPERS`. H2: **An API that gets out of your way.**
- Text: "Create links, read analytics and receive webhooks from your own code. Every endpoint is documented in OpenAPI."
- Button: primary "Read the API docs".
- Visual: dark code card (radius 20px, #242424) with three small tabs: cURL, Response, Webhook. Illustrative content (must match the final OpenAPI spec before launch):

```bash
curl -X POST https://{api-domain}/api/v1/links \
  -H "Authorization: Bearer <api_key>" \
  -H "Content-Type: application/json" \
  -d '{"url": "https://example.com/spring-sale?utm_source=newsletter", "alias": "spring"}'
```

```json
{
  "code": "spring",
  "shortUrl": "https://{short-domain}/spring",
  "status": "ACTIVE"
}
```

### 2.8 Promise block (replaces the testimonial)

- Large quote mark (Spectral 88px, olive).
- Quote (Spectral 52px, 300): "A short link should never make anyone wait."
- Body: "ByteURL answers redirects from cache first and records clicks in the background, so analytics never slow a visitor down."
- Attribution row: small ByteURL mark, name "The ByteURL promise".
- Media: 16:9 card with a product walkthrough video or looping screen capture, with the 52px play button. **If no video exists yet, show a static dashboard image with no play button, or hide the media and center the text.**

### 2.9 Pricing

- Eyebrow: `PRICING`. H2: **Simple plans that scale with you.**
- Cards (limits from the architecture proposal; confirm in the billing phase and read them from config):

|                          | Free                      | Pro (featured)                       | Business                          |
| ------------------------ | ------------------------- | ------------------------------------ | --------------------------------- |
| Price                    | `{currency}0`             | `{price TBD}` per month              | `{price TBD}` per month           |
| Caption                  | Forever free              | Billed monthly                       | Billed monthly                    |
| Active links             | 50                        | 1,000                                | 10,000                            |
| Tracked clicks per month | 5,000                     | 100,000                              | 1,000,000                         |
| Analytics history        | 30 days                   | 12 months                            | 36 months                         |
| Team members             | 1                         | 5                                    | 25                                |
| API rate limit           | 60 / min                  | 300 / min                            | 1,000 / min                       |
| Extras                   | Core features             | Smart routing, webhooks, AI insights | Everything in Pro, plus audit log |
| CTA                      | Start free (primary dark) | Choose Pro (secondary sand)          | Choose Business (primary dark)    |

### 2.10 Trust grid (replaces the team grid)

- H2: **Built with privacy and safety first.**
- Three cards in the team-grid layout, each with a 76px icon pill, title (Inter 24px 600) and text (Plus Jakarta Sans 16px):
  1. **No raw IPs stored.** Visitors are counted with a salted, daily-rotating hash, never their IP address.
  2. **Every link scanned.** Destinations are checked before going live and re-checked on a schedule.
  3. **Strict workspace isolation.** Each workspace's data is separated and covered by automated isolation tests.
- Show each claim only after its backend phase has shipped.

### 2.11 FAQ (5 items)

1. **What is ByteURL?** A link platform that shortens URLs and adds analytics, smart routing, safety checks and an API.
2. **Is there a free plan?** Yes. The Free plan includes 50 active links and 5,000 tracked clicks per month.
3. **Do you store my visitors' IP addresses?** No. Visitor identity is a salted hash that rotates daily, and raw IPs are never stored.
4. **Can I use my own domain?** Not yet. Custom domains are on the roadmap.
5. **What happens when a link expires or is flagged?** It stops redirecting immediately, and its owner is notified.

### 2.12 Engineering notes (optional)

- Eyebrow: `ENGINEERING`. Two blog cards with an amber "Engineering" tag, placeholder titles:
  - "How ByteURL generates collision-free short codes"
  - "Keeping redirects fast with a three-level cache"
- Hide the whole section until real posts exist.

### 2.13 Footer

- Columns: **Product** (Features, Pricing, Docs), **Developers** (API reference, Webhooks), **Legal** (Privacy, Terms), **Connect** (GitHub, LinkedIn, X).
- Bottom bar: "© {year} ByteURL. All rights reserved."
- Theme toggle (light and dark).
- Creator credit: avatar (32px, rotated -12deg) plus "Built by {creatorName}" linking to the creator's portfolio.

## 3. Color Tokens

### Light theme (primary)

| Token             | Hex                  | Usage                                                                |
| ----------------- | -------------------- | -------------------------------------------------------------------- |
| background        | #F5EFE6              | Page background, navbar                                              |
| text-primary      | #242424              | Headings, body emphasis                                              |
| text-secondary    | #5E5E5E              | Body paragraphs, descriptions                                        |
| text-muted        | #858585              | Captions, meta (large or non-essential text only, see Accessibility) |
| accent-olive      | #5A5E33              | Links, nav text, icons, footer headings                              |
| accent-olive-deep | #3F4224              | Featured pricing gradient start                                      |
| accent-amber      | #D1762C              | Eyebrow badges, pill labels, section tags, progress fills            |
| amber-tint        | #D1762C14            | Badge background (8% alpha)                                          |
| surface-sand      | #E6DED5              | Secondary buttons, pricing cards, pills                              |
| surface-sand-2    | #E3DAD1              | Dividers, borders                                                    |
| border-soft       | #D9C9B2              | Vertical dividers in stats                                           |
| border-tab        | #E3DAD1              | Tab borders                                                          |
| glass-fill        | #F5EFE699            | Glass cards (60% alpha)                                              |
| glass-fill-light  | #F5EFE629            | Stat tiles (16%)                                                     |
| glass-border      | #F5EFE666            | Glass card borders (40%)                                             |
| success           | #47963B              | "Safe" and "Completed" tag text                                      |
| success-tint      | #47963B14            | Success tag background                                               |
| success-alt       | #568A4E              | Positive metric deltas                                               |
| danger            | #D9423D              | "Flagged" tag, negative deltas                                       |
| danger-tint       | #D9423D14            | Danger tag background                                                |
| shadow-ink        | #242424 at 15 to 20% | Button shadows                                                       |
| CTA-dark          | #242424              | Primary button background                                            |

### Text variants for small text on light backgrounds (added for accessibility)

| Token             | Hex     | Use instead of                          | Approx. contrast on #F5EFE6 |
| ----------------- | ------- | --------------------------------------- | --------------------------- |
| accent-amber-text | #9A4F18 | accent-amber for 12px labels and badges | about 5.2:1                 |
| success-text      | #2F6B26 | success for tag text                    | about 5.6:1                 |
| danger-text       | #B3302B | danger for tag text                     | about 5.3:1                 |
| text-muted-strong | #6A6A6A | text-muted for any text under 18px      | about 4.7:1                 |

Keep the original hex values for fills, icons, borders and large text.

### Dark theme components (featured pricing card, dashboard mockup, code card)

| Token               | Hex       | Usage                                                    |
| ------------------- | --------- | -------------------------------------------------------- |
| dark-surface        | #242424   | Hero mockup, primary button, dashboard blocks, code card |
| dark-gradient-start | #3F4224   | Pro card gradient start                                  |
| dark-gradient-end   | #5A5E33   | Pro card gradient end                                    |
| dark-text           | #F5EFE6   | Text on dark surfaces                                    |
| dark-text-2         | #E6DED5   | Secondary text on dark                                   |
| dark-glass          | #24242433 | Backdrop overlay (20%)                                   |

### Dark page theme (for the footer theme toggle; derived, not in the original, verify contrast when built)

| Token          | Hex       | Usage                                                |
| -------------- | --------- | ---------------------------------------------------- |
| background     | #181816   | Page background                                      |
| surface        | #242424   | Cards                                                |
| surface-2      | #2E2D29   | Secondary buttons, FAQ cards, pricing standard cards |
| text-primary   | #F5EFE6   | Headings                                             |
| text-secondary | #CFC7BB   | Body                                                 |
| text-muted     | #9A9389   | Captions                                             |
| accent-olive   | #B8BD8A   | Links, icons                                         |
| accent-amber   | #E08A3F   | Badges, progress                                     |
| border         | #F5EFE61F | Dividers and borders (12% alpha)                     |

### Utility

- Link color: #5A5E33 (accent-olive), underline on hover. (The source used the default #09F; do not use it.)
- Modal overlay: #000 at 80%.

## 4. Typography

### Font families

| Role                         | Family            | Fallback   | Weights                          |
| ---------------------------- | ----------------- | ---------- | -------------------------------- |
| Display / H1 / H2 / H4       | Spectral          | serif      | 300 (light), 400, italic 300/400 |
| Subheads (H5, H6 alt, Stats) | Inter             | sans-serif | 400, 500, 600, 700, 900          |
| Body / labels / nav          | Plus Jakarta Sans | sans-serif | 400, 500, 600, 700               |
| Logo / small caps labels     | Manrope           | sans-serif | 400, 700                         |
| Card stats (alt, optional)   | Satoshi           | sans-serif | 500                              |
| Mono/UI accent               | Geist             | sans-serif | 500, 700                         |

Load all except Satoshi through `next/font` (self-hosted, `display: swap`), importing only the weights listed. Satoshi comes from Fontshare and is optional: if skipped, use Plus Jakarta Sans 500 for the "alt" stat style.

### Type scale (desktop)

| Style                 | Family            | Size | Weight  | Line height  | Letter spacing    |
| --------------------- | ----------------- | ---- | ------- | ------------ | ----------------- |
| H1 Hero               | Spectral          | 88px | 300     | 1em          | -0.05em           |
| H2 Section            | Spectral          | 68px | 300     | 1.1em        | -0.05em           |
| H3 Feature stat       | Spectral          | 64px | 300     | 1.1em        | -0.05em           |
| H4 Subsection         | Spectral          | 52px | 300     | 1.2em        | -0.05em           |
| H5 Card title (Inter) | Inter             | 36px | 300     | 1.2em        | -0.05em           |
| H6 Card heading       | Spectral          | 28px | 300     | 1.2em        | -0.05em           |
| Stat numerals         | Spectral          | 56px | 300     | 1em          | -0.03em           |
| Stat numerals (alt)   | Satoshi           | 44px | 500     | 1em          | -0.03em           |
| Body large            | Plus Jakarta Sans | 18px | 400     | 1.8em        | -0.01em           |
| Body                  | Plus Jakarta Sans | 16px | 400/600 | 1.3 to 1.8em | -0.01em           |
| Card body             | Plus Jakarta Sans | 14px | 500     | 1.8em        | -0.02em           |
| Small body            | Plus Jakarta Sans | 12px | 500     | 1.6em        | -0.02em           |
| Eyebrow label         | Plus Jakarta Sans | 12px | 600     | 1.5em        | 0.07em, UPPERCASE |
| Button                | Plus Jakarta Sans | 16px | 500     | 1.3em        | normal            |
| Nav links             | Plus Jakarta Sans | 16px | 400     | 1.2em        | normal            |
| Logo wordmark         | Spectral          | 28px | 500     | normal       | -0.08em           |
| Tiny meta             | Plus Jakarta Sans | 10px | 600     | 1.5em        | 0.07em, UPPERCASE |

### Tablet breakpoint (810px to 1199px)

- H1: 76px. H2: 58px. H3: 64px. H4: 52px. H6: 20px. Logo wordmark: 28px.

### Mobile breakpoint (max 809px)

- H1: 56px. H2: 48px. H6: 18px. Stat numerals: 36px.

## 5. Spacing and Layout

- Container max-width: 1200px (desktop), 730px (tablet), 350px content width (mobile).
- Section horizontal padding: 60px (desktop), 40px (tablet), 20px (mobile).
- Section vertical padding: 80px top and bottom (desktop), 60px (tablet), 40px (mobile). Hero top padding: 180px.
- Stack gap scale: 4, 6, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44, 48, 56, 68, 72, 80, 96px.
- Grid gaps: feature cards 24px, pricing 20px, trust grid 68px x 80px, stats 64px.

## 6. Radius, Border, Shadow

- Radius scale: 6px (small avatars), 8px (tags), 10px (video), 12px (buttons, cards), 16px (panels), 20px (big panels, hero mockup), 40px (pill), 60px (avatar circles), 76px (icon pills).
- Border width: 1px standard. Glass borders use 1px at 40% alpha.
- Shadows (cards): `0 0.78px 0.55px -0.29px rgba(0,0,0,0.04), 0 1.92px 1.34px -0.57px rgba(0,0,0,0.04), 0 3.64px 2.55px -0.86px rgba(0,0,0,0.04), 0 6.35px 4.45px -1.14px rgba(0,0,0,0.04), 0 11.05px 7.74px -1.43px rgba(0,0,0,0.05), 0 20.24px 14.17px -1.71px rgba(0,0,0,0.05), 0 40px 28px -2px rgba(0,0,0,0.06)`
- Shadows (primary button): first and last layers are from the source (`0 0.84px 0.84px -0.31px rgba(36,36,36,0.15)` and `0 50px 50px -2.5px rgba(36,36,36,0.15)`). The five middle layers below are reconstructed to follow the same escalating pattern:
  `0 0.84px 0.84px -0.31px rgba(36,36,36,0.15), 0 2px 2px -0.62px rgba(36,36,36,0.15), 0 3.8px 3.8px -0.94px rgba(36,36,36,0.15), 0 6.6px 6.6px -1.25px rgba(36,36,36,0.15), 0 11.5px 11.5px -1.56px rgba(36,36,36,0.15), 0 21px 21px -1.88px rgba(36,36,36,0.15), 0 50px 50px -2.5px rgba(36,36,36,0.15)`
- Shadows (featured pricing, warm olive glow): source endpoints `0 1.18px 1.18px -0.41px rgba(69,72,39,0.19)` to `0 70px 70px -3.25px rgba(69,72,39,0.11)`. Reconstructed middle layers:
  `0 1.18px 1.18px -0.41px rgba(69,72,39,0.19), 0 2.8px 2.8px -0.8px rgba(69,72,39,0.17), 0 5.3px 5.3px -1.2px rgba(69,72,39,0.16), 0 9.2px 9.2px -1.6px rgba(69,72,39,0.14), 0 16px 16px -2px rgba(69,72,39,0.13), 0 29px 29px -2.5px rgba(69,72,39,0.12), 0 70px 70px -3.25px rgba(69,72,39,0.11)`
- Shadows (avatar): very soft, 0.03 to 0.09 alpha.
- Store all shadows as CSS variables (`--shadow-card`, `--shadow-btn`, `--shadow-pro`, `--shadow-avatar`).

## 7. Backgrounds and Effects

- Hero and sections: solid #F5EFE6 with optional gradient overlay mask (transparent at top, solid at 55%, fading at bottom).
- Hero visual: dashboard mockup (or full-bleed image) masked with top and bottom linear gradients.
- Glass panels: `backdrop-filter: blur(6px)` with 60% cream fill and 40% cream border.
- Dashboard frame: `backdrop-filter: blur(52px)` overlay with 10% cream tint at the bottom panel.
- Pricing Pro card: `linear-gradient(159deg, #3F4224 0%, #5A5E33 100%)`.
- Pricing standard cards: `linear-gradient(159deg, #E6DED5 0%, #E6DED5 100%)` (flat).
- Media mask (promise block video): `linear-gradient(0deg, rgba(0,0,0,0.7), rgba(0,0,0,0.7))` with `add` composite.
- Hero dashboard perspective: `transform: perspective(1200px) translateY(-90px) rotateX(16deg)`.
- Provide a solid fallback for browsers or modes without `backdrop-filter`.

## 8. Components

### Navbar

- Height: about 80px, padding 20px 60px 40px (desktop). Sticky; add a soft shadow and 60% cream fill with blur after the user scrolls.
- Logo: "byteurl" in Spectral 28px, weight 500, color #5A5E33, letter-spacing -0.08em.
- Links: Plus Jakarta Sans 16px, color #242424, with a small chevron on "Product". Hover underline.
- Center links: absolutely centered, gap 24px.
- "Log in" secondary: background #E6DED5, radius 12px. "Get started" primary: see Buttons.
- Mobile: hamburger menu, 40x40 button, background rgba(209,118,44,0.08), radius 12px; opens a full-width sheet with the same links and both buttons.

### Buttons

- Primary: background #242424, text #F5EFE6, radius 12px, padding 12px 16px 14px, Plus Jakarta Sans 16px 500, heavy layered shadow. Includes trailing arrow icon (chevron right, 1.5px stroke).
- Secondary: background #E6DED5, text #242424, same radius and padding, no shadow.
- Ghost/nav link: transparent, text #5A5E33 or #242424, underline on hover.
- Icon button: 36 to 40px square, radius 12px.
- States: hover lifts the shadow and moves the button up 1px; active returns; disabled at 50% opacity; loading shows a small spinner and keeps the width.

### Shorten bar (new, hero)

- Glass pill: `glass-fill`, `glass-border`, blur 6px, radius 40px, padding 6px, max-width 560px, `--shadow-card`.
- Input: transparent, Plus Jakarta Sans 16px, text #242424, placeholder #5E5E5E, padding 12px 20px.
- Inside button: primary, radius 12px (or 40px to match the pill).
- Error state: 1px border in danger, helper text under the bar in danger-text 12px.
- Mobile: input and button stack inside a 16px-radius glass card.

### Badge / Eyebrow pill

- Background: rgba(209,118,44,0.08), text #D1762C (use accent-amber-text #9A4F18 for 12px text), radius 8px, padding 8px 12px, Plus Jakarta Sans 12px 600, uppercase, letter-spacing 0.07em.
- Status variants: green (success text on 8% tint) for Safe, amber for Scanning, red (danger text on 8% tint) for Flagged. Use the text variants from the accessibility table.
- "Coming soon" variant: sand background, text-secondary.

### Feature tabs

- Row of tabs with 1px right border (#E3DAD1), top border 1px. Active tab has a progress bar (6px tall, rounded, #D1762C fill on 8% track).
- Inactive labels at 50% opacity.
- Behavior: auto-advance every 6s; pause on hover and focus; selecting a tab resets its progress. The mock card cross-fades (and rises 10px) when the tab changes.
- Mobile: tabs become a horizontally scrollable row above the card.

### Stat block

- Background: rgba(245,239,230,0.24), radius 16px, padding 16px.
- Label: Plus Jakarta Sans 14px 500, #5E5E5E.
- Value: Plus Jakarta Sans 24px 500, #242424, letter-spacing -0.02em.
- Delta: 12px 500, #568A4E (up) or #D9423D (down).

### Stats row (section 5)

- Serif numerals (Spectral 56px 300), label beneath in 14px #5E5E5E, vertical divider (`border-soft`) between items, 64px gap. On mobile, 2x2 grid and numerals at 36px.

### Mock dashboard panel

- Outer: radius 20px, background rgba(245,239,230,0.4), padding 12px.
- Inner left panel: 16px radius, rgba(245,239,230,0.1), 16px padding.
- Charts: inline SVG line and bar charts, grid lines #E3DAD1, data in cream #F5EFE6 or rgba(245,239,230,0.4) on dark blocks.
- Report rows: label (short code, for example `/spring`) left, tag right.
- The mockup is decorative: mark it `aria-hidden` and ensure no real data is used.

### Feature cards (carousel)

- Image: 344px wide, 1:1.33 aspect, radius 20px.
- Overlay card: glass panel 16px radius, 16px padding, rgba(245,239,230,0.4), blur 6px, containing the stat chip.
- Title: Spectral 28px 300 (H6) or Inter 18px, letter-spacing -0.05em.
- Body: Plus Jakarta Sans 16px 400, #5E5E5E, line-height 1.8.
- Carousel controls: 32px round buttons, background #5A5E33, arrow icon in cream.
- Behavior: horizontal scroll-snap track; arrows scroll by one card; keyboard focusable; drag or swipe on touch.

### Code card (new, developer block)

- Radius 20px, background #242424, padding 20px, `--shadow-card`.
- Tab row (cURL, Response, Webhook): Plus Jakarta Sans 12px 600 uppercase; active tab has a 2px #D1762C underline.
- Code: Geist (or system monospace) 14px, line-height 1.7, text #F5EFE6; strings in #D1762C, keys in #E6DED5, comments in rgba(245,239,230,0.5).
- Copy button: top right, 36px icon button, shows a check for 1.5s after copying.
- Content scrolls inside the card (`overflow-x: auto`), never the page.

### Promise block

- Quote mark: Spectral 88px in olive.
- Quote text: Spectral 52px 300, #242424, line-height 1.2em.
- Body: Plus Jakarta Sans 18px 400, #5E5E5E.
- Attribution avatar: 52px circle with shadow. Name in Plus Jakarta Sans 16px 500, caption 14px in #5E5E5E.
- Media card: 16:9 area, radius 20px, shadow layers, play icon button 52px in cream with dark glyph.

### Pricing card

- Radius 20px, padding 28px, gap 32px.
- Tier label: Plus Jakarta Sans 12px 600 uppercase, #D1762C (accent-amber-text on light cards).
- Price: Spectral 52px 300, #242424 (standard) or #F5EFE6 (featured).
- Billing caption: 12px, #5E5E5E.
- Points list: Plus Jakarta Sans 14px 500, bullet dash or dot, #5E5E5E (cream on the featured card).
- CTA: Primary (dark) on standard cards; secondary (sand) on featured.
- Featured card has a "Most popular" amber pill on top and the olive glow shadow. Mobile: cards stack, featured first.

### Trust card (replaces the team card)

- Icon pill: 76px radius, 56px square, background rgba(209,118,44,0.08), 24px icon in #5A5E33.
- Title: Inter 24px 600 (H5 style), #242424.
- Text: Plus Jakarta Sans 16px 500, #5E5E5E.
- No photos and no social icons.

### FAQ accordion

- Card: background #E6DED5, radius 12px or 16px, padding 16px 20px.
- Question: Plus Jakarta Sans 14px 500 (H6 style), with a #5A5E33 plus icon.
- Plus icon: 2px strokes #5A5E33; rotates 45 degrees when open.
- Answer: Plus Jakarta Sans 16px 400, #5E5E5E, line-height 1.8; height animates open and closed.
- One item open at a time (first closed by default).

### Blog card

- Cover: 16px radius, 1.9:1 aspect.
- Tag: amber pill (see badge).
- Title: Inter 18px 600, #242424.
- Meta row: date and author with 33px avatar, 12px #5E5E5E.

### Footer

- Background: #F5EFE6, padding 80px 60px 40px.
- Columns: Product, Developers, Legal, Connect. Heading 12px 600 #5E5E5E. Links 12px 500 #5A5E33 (or #242424).
- Bottom bar: copyright 12px centered, #5E5E5E. Creator avatar 32px rotated -12deg.
- Theme toggle: 40 x 22 pill, #E6DED5 background, 18px cream knob with shadow. Stores the choice, respects the system setting on first visit.

## 9. Iconography

- Style: 24px viewBox with 1.5px stroke, rounded caps and joins. Use Lucide icons with `strokeWidth={1.5}`.
- Brand icons (GitHub, LinkedIn, X) as inline SVG.
- Colors: #242424 (default), #5A5E33 (accent), #D1762C (amber), #D9423D (alert), #47963B (success).
- Common icons: arrow-right, chevron-down, plus, play, menu, copy, check, link, qr-code, shield-check, globe, bar-chart.

## 10. Motion

- Entrance animations: spring (damping 50, stiffness 200, mass 1) with 0.6 to 0.8s delays, translateY ±10px, opacity 0.001 to 1.
- Hero words: staggered reveal with blur 10px to 0, translateY 10px.
- Marquee: continuous linear scroll for the capability strip; pause on hover.
- Carousel: horizontal slide with perspective.
- Hover: underline on links, button shadow change, card lift via transform.
- Dashboard mockup: gentle rise into place when the hero loads.
- Library: Motion (the `motion` package, formerly Framer Motion) for springs and staggers; CSS keyframes for the marquee.
- Reduced motion: when `prefers-reduced-motion` is set, disable the marquee scroll (show a static wrapped row), stagger, blur and tab auto-advance.

## 11. Breakpoints

| Name    | Range           | Container width            |
| ------- | --------------- | -------------------------- |
| Desktop | 1200px and up   | 1200px                     |
| Tablet  | 810px to 1199px | 810px frame, 730px content |
| Mobile  | 809px and below | 390px frame, 350px content |

## 12. Accessibility

- Maintain 4.5:1 contrast for body text. #5E5E5E on #F5EFE6 is about 5.7:1 (passes).
- Small amber, green, red and muted-gray text on cream fall below 4.5:1 in the original tokens, so use the text variants from the color tokens section for any text under 18px.
- Dark featured card uses cream text on the olive gradient (passes for large text; check the 14px list text).
- Focus: visible outline on every interactive element (2px #5A5E33, 2px offset; on dark surfaces use #F5EFE6).
- Semantics: nav landmarks; tabs use `role="tablist"`, `tab`, `tabpanel`; the accordion uses buttons with `aria-expanded`; carousel arrows have labels; the marquee and mock dashboards are `aria-hidden`; code card copy button has an accessible name.
- Forms: the shorten bar input has a label (visually hidden) and error text linked with `aria-describedby`.
- Respect `prefers-reduced-motion` (see Motion).

## 13. Implementation tips (Next.js, byteurl-frontend)

- Use the App Router. Build with plain JavaScript or JSX; TypeScript is optional.
- Define every color, radius, spacing and shadow token as a CSS custom property on `:root`, with the dark page theme overriding them under `[data-theme="dark"]`.
- Build with CSS Grid for the card rows and Flexbox for nav and button rows.
- Use `next/font` for all web fonts with `display: swap`.
- Marquee: CSS keyframes (duplicate the item list once and translate -50%). Carousel: `scroll-snap-type: x mandatory`. Tabs and accordion: small client components.
- Charts: inline SVG using the palette above (no heavy chart library needed for the mockups).
- Images: use `next/image`; ship the product illustrations as SVG or optimized WebP.
- Keep marketing sections as server components where possible; only tabs, carousel, accordion, theme toggle and shorten bar need client code.
- Config: put brand name, short domain, API domain, plan data and the creator name in one config module.
- Replace any placeholder `{...}` value in this document before launch.

## 14. App (post-login) screens reuse the same system

- Same tokens, fonts and components. Dashboard shell: left sidebar on #F5EFE6 with sand active item; top bar with workspace switcher.
- Link list: a card with sand dividers; columns short code, destination, clicks, status tag, actions.
- Forms: 12px radius inputs on cream with a 1px sand border; focus ring as in Accessibility; primary and secondary buttons as defined.
- Tables, stat blocks and charts use the Stat block and Mock dashboard panel styles at full size.
- Modals: overlay #000 at 80%, panel radius 20px.
- Toasts: glass panel, 12px radius, status tag colors.
- Empty states: serif H6 title, one sentence, one primary button.

## 15. Adaptation log (what changed from the Selene source)

- Rebranded to ByteURL and rewrote all copy for a URL shortener.
- Removed: second integrations ticker (replaced by the developer API block), testimonial video block (replaced by the promise block), team grid (replaced by the trust grid), "AI SaaS" wording.
- Reworked: stats row to verified facts only; pricing to ByteURL plans; blog to optional engineering notes.
- Added: shorten bar, code card, trust card, dark page theme tokens, accessible text colors, state definitions, app-screen guidance, honesty rules, reconstructed full shadow stacks.
- Fixed from the source: malformed `success-alt` hex, default Framer link color, Framer-specific icon and library references.
