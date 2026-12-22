# Bijuka UI Redesign — Changelog (`ui-redesign`)

## Routes Moved & Added
- **`/`** -> New 12-section marketing & trust landing page
- **`/copilot`** -> Existing verified Copilot UI (moved from `/`, supports `?q=` prefill deep-linking from landing hero)
- **`/opengraph-image`** -> Dynamic 1200×630 OG image for social previews
- Unchanged routes: `/eligibility`, `/weather`, `/cases`, `/eval`, `/auth`, `/account`, `/manifest.webmanifest`
- Unchanged APIs: all `/api/*` endpoints untouched.

## Design System & Typography
- Tokens defined in `src/app/globals.css` for **light cream (`#f6f8f4`)** and **dark near-black green (`#07130c`)** with deep forest green primary (`#166534` / `#22c55e`) and amber warning (`#b45309` / `#f59e0b`).
- Fonts loaded with `next/font/google` (`display: swap`): **Plus Jakarta Sans** (UI), **Fraunces** (display headings), **Noto Sans Devanagari** (Hindi & Marathi legibility), **Geist Mono** (metrics/code).
- Theme toggle persisted in `localStorage('bijuka_theme')` inside `AppProvider.tsx`.

## Owned UI / Motion Components (`src/components/ui/`)
- `BlurText` (React Bits BlurText-inspired CSS reveal-once)
- `SpotlightCard` (React Bits SpotlightCard-inspired hover glow card)
- `AuroraBackground` (React Bits Aurora-inspired green-tinted CSS mesh, gated on Save-Data / small screens / `prefers-reduced-motion`)
- `ScrollReveal` (IntersectionObserver reveal-once)
- `CountUp` (accessible count-up, instant under `prefers-reduced-motion`)

> **MotionSites MCP**: Not connected in this session; proceeded directly with React Bits–inspired owned components and static CSS gradient fallbacks.

## Landing Page Sections Built (`src/components/landing/`)
1. Sticky glass `Navbar` with language switcher (`EN`/`हिं`/`म`), theme toggle, Sign In, `Try Bijuka` CTA, mobile full-screen sheet menu.
2. `HeroSection`: `BlurText` headline, deep-link input with mic icon, Marathi phone mockup showing source chip & date, 3 trust chips.
3. Official Sources trust strip (wordmarks: PIB, RBI, ICAR, IMD, Scheme Portals).
4. Before Bijuka / With Bijuka split section.
5. Signature 4-step `PipelineSection` with PASS (green) and FAIL (amber) branches.
6. `InteractiveDemo` (5 tabs labelled **Sample answers**, KCC dual citation conflict, solar tractor abstain -> officer).
7. Feature Bento Grid (`SpotlightCard`).
8. Trust Lab teaser (fetches live `/api/eval` metrics with `live` badge; falls back to clearly labelled targets).
9. Who It's For (Farmers, CSC operators, KVK / agriculture officers).
10. Languages & Channels (PWA live; WhatsApp & IVR labelled **Coming soon**).
11. Accessible FAQ accordion.
12. Final CTA band + `Footer` with mandatory disclaimer and Team Ai_larpers credit.

## Items Needing Native Review / Future Work
- Newly added English marketing copy on landing sections should be localized into Hindi/Marathi and reviewed by a native speaker.
- Lighthouse mobile audit scores & screenshots at 360px / 768px / 1440px (light + dark) should be captured against the Vercel preview deployment of `ui-redesign`.
