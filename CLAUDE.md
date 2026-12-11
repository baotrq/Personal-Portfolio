# CLAUDE.md — Bao Portfolio

Personal portfolio site for Bảo Trương, a Robotics & Mechatronics engineer at RMIT Vietnam. A React app (home, /projects, case-study pages) with a dark editorial aesthetic, WebGL smoke background and scroll-driven animations, plus a separate hand-built website for each app in `public/<name>/`, each with its own design. Hosted on Cloudflare Pages.

## Stack

- **Framework:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS v3 with custom config (`tailwind.config.ts`)
- **Animations:** Framer Motion (scroll-triggered `whileInView`, spring transitions)
- **UI primitives:** shadcn/ui pattern (`@radix-ui/react-slot`, `cva`, `clsx`, `tailwind-merge`)
- **Icons:** Lucide React
- **WebGL:** Custom WebGL2 renderer in `spooky-smoke-animation.tsx` — no external GL library

## Project Structure

```
src/
  App.tsx                          # Root: smoke bg (fixed), routes, ScrollManager (hash + route scroll)
  index.css                        # Tailwind layers, custom utilities, scrollbar, grain overlay
  data/
    projects.ts                    # Every project: copy, stats, tags, media, links, `site` (single source of truth)
  pages/
    AllProjects.tsx                # /projects — filterable grid (Hardware / Mobile / Web / Apps)
    ProjectPage.tsx                # /projects/:slug — case-study page; apps redirect to their own site
  components/
    Nav.tsx                        # Fixed floating pill nav, active-section dot, mobile menu
    Footer.tsx                     # Minimal footer strip
    Cursor.tsx                     # Custom cursor (dot + ring)
    ProgressBar.tsx                # Scroll progress bar
    Marquee.tsx                    # Horizontal marquee strip between Hero and About
    ui/
      animated-hero.tsx            # Hero section with cycling animated word
      spooky-smoke-animation.tsx   # WebGL2 smoke shader — renderer class + React component
      button.tsx                   # shadcn Button primitive
      ProjectCard.tsx              # Project card (lg / md / sm), links to /projects/:slug
      ProjectMedia.tsx             # Image / looping video / gradient+monogram fallback
    project/SectionLabel.tsx       # Mono label + rule used on project pages
    ExternalRedirect.tsx           # Leaves the React app for an app site
    sections/
      About.tsx                    # 01 — bio, role card, education card, off-the-clock card
      Work.tsx                     # 02 — featured project cards (projects with `featured: true`)
      Skills.tsx                   # 03 — grouped toolkit + "What I Do" cards
      Contact.tsx                  # 04 — channel links + mailto contact form
public/                            # Copied to dist/ as is
  nhacnheo/ tube/ dex/ roll/ loopwidget/ onbooth/   # The app sites: plain HTML + inline CSS, each its own design and fonts
  _shared/site.js                  # Opt-in helpers for the app sites: lang, device, release, inapp (see its header)
  _redirects                       # Cloudflare redirects: old URLs and short names → app sites
functions/                         # Cloudflare Pages Functions
  go/[app]/[platform].ts           # /go/<app>/<platform>: count the download (Analytics Engine), redirect to the file
  api/release/[app].ts             # /api/release/<app>: version + file sizes for the app sites
shared/downloads.ts                # Every downloadable file by app and platform (read by the functions)
scripts/downloads.mjs              # `npm run downloads`: download counts from Analytics Engine
wrangler.toml                      # Pages project name, Analytics Engine binding
```

## Key Patterns

**Smoke background:** `SmokeBackground` is mounted once in `App.tsx` as `fixed inset-0 z-0`. It has two uniforms driving the smoke drift: time-based (`T * 0.015`) and scroll-based (`u_scroll * 0.00018`). Update scroll by calling `renderer.updateScroll(scrollY)` — already wired via a passive scroll listener inside the component.

**Section layout:** All sections use `relative py-28 md:py-36 px-6` with a `max-w-6xl mx-auto` inner container. No section has an opaque background — they sit transparently over the fixed smoke.

**Section labels:** Each section opens with a mono uppercase label + horizontal rule: `"01 — About"`, `"02 — Work"`, etc.

**Animations:** Use `initial / whileInView / viewport={{ once: true, margin: "-80px" }}` for scroll reveals. Entry easing is always `[0.4, 0, 0.2, 1]`. Hover lifts are `y: -3` to `y: -6`.

**Glass cards:** Use the `.glass` utility class (`rgba(255,255,255,0.03)` bg, `rgba(255,255,255,0.07)` border, `backdrop-blur(12px)`). On hover: `hover:border-accent/30 hover:-translate-y-1`.

**Projects:** Add or edit projects only in `src/data/projects.ts`. Media lives in `public/media/` and is referenced via the `asset()` helper (respects the `/Personal-Portfolio/` base). Keep images ≤ ~250 KB JPGs; turn GIF footage into short muted H.264 MP4s (`.gitignore` allows `public/media/*.mp4`). Facts and numbers come from the showcase repos on github.com/baotrq — keep them in sync.

**App sites:** Apps (Nhạc Nhẽo, Tu Bé, DeX Layouts, Roll, Loop Widget, ONBOOTH) have their own site in `public/<name>/`, outside React: no smoke, no Tailwind, their own fonts and look, bilingual with `[data-l="vi|en"]`. A project's `site` field makes its cards link there. Keep the smoky theme out of them, and the app sites' styles out of the React app. Nhạc Nhẽo's design comes from its original site (`SimpMusic/scripts/download-site`); `nhacnheo.pages.dev` must stay up, since it hosts the files and the Android app checks it for updates.

**Downloads:** Site pages link only to `/go/<app>/<platform>`. To add or move a file, edit `shared/downloads.ts`. GitHub files are found without GitHub's API (Cloudflare's shared IPs hit its rate limit): the latest tag comes from github.com's `/releases/latest` redirect and each file name is built from the version, so a new release needs no change here unless a file name changes pattern. Version and size text comes from `/api/release/<app>` via `site.js` (`data-version`, `data-size`); the pages must still work if it fails.

**URLs:** The site is served from `/`. Absolute URLs in HTML (og:url, og:image) are written as `__SITE__` and filled from `SITE_URL` at build time (`vite.config.ts`); set it when the domain changes. Case-study projects get a prerendered `dist/projects/<slug>/index.html` with their own preview tags.

**Tags:** Use the `.tag` utility class for mono pill tags.

**Gradient text:** Use the `.gt` utility class for the accent gradient spans in headings.

**Watermark text:** Use the `.wm` utility class for large outlined background text (used in Hero and Contact).

**Fonts:**
- Sans: `Space Grotesk` — body, UI, labels
- Serif: `Playfair Display` — headings, `.wm` watermarks
- Mono: `DM Mono` — labels, tags, stats

## Tailwind Custom Tokens

| Token | Value |
|-------|-------|
| `accent` / `accent-DEFAULT` | `#E84B2A` |
| `accent-mid` | `#F26845` |
| `accent-lit` | `#F4906B` |
| `dark` | `#0A0A0A` |
| `surface` | `#111111` |
| `surf-2` | `#181818` |

## Rules

- Never add `bg-surface` or any opaque background to section elements — sections must stay transparent so the smoke shows through.
- Never add a second `SmokeBackground` instance. The one in `App.tsx` is the single source.
- Keep all section `z-index` above `z-0` so they render over the smoke canvas.
- The grain overlay lives in `index.css` as `body::after` with `position: fixed` — do not duplicate it.
- Framer Motion spring configs: `stiffness: 55, damping: 14` for the Hero word cycle. Use `[0.4, 0, 0.2, 1]` cubic-bezier for all other transitions.
- The contact form has no backend: it opens a pre-filled `mailto:`. Do not connect a real backend without the user asking.
- `Nav` is centered by a full-width flex wrapper — don't use `-translate-x-1/2` on a `motion.*` element (framer-motion's transform overrides it).
- `@/` path alias resolves to `src/` (configured in `tsconfig.json` and `vite.config.ts`).

## Dev Commands

```bash
npm run dev          # Vite dev server (app sites work; /go and /api need preview:cf)
npm run build        # tsc + vite build (SITE_URL=https://… to set the domain)
npm run preview:cf   # build, then run dist/ + functions locally with wrangler (port 8788)
npm run deploy       # build, then upload to Cloudflare Pages (the live site)
npm run downloads    # download counts; needs CF_ACCOUNT_ID and CF_API_TOKEN
```
