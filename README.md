# Bijuka — Verified, Multilingual Farmer Advisory & Scheme-Access Copilot

> **Team Ai_larpers (ID 257)** · **Problem Statement AG-07** · **TechFiesta'27 International Hackathon, SCTR's PICT, Pune**

Bijuka is a mobile-first, voice-capable Progressive Web App (PWA) for Indian farmers that answers questions about **schemes, crops, weather, and insurance** strictly from **curated, dated, official sources**. Eligibility is decided by **deterministic, versioned Policy-as-Code YAML rules** in Git — never by an LLM guess — and uncertain or conflicting cases are escalated to **KVK / CSC / helpline officers** with a structured **Case Packet**.

## Key Features

- **Multilingual Voice-First Copilot (`/`)** — English (`EN`), Hindi (`हिन्दी`), and Marathi (`मराठी`) toggle with Web Speech API tap-to-speak input & TTS readout (graceful text fallback).
- **4-Gate Verifier & Abstain-First Pipeline** — Every response checks:
  1. Claim backed by an official source passage
  2. Source freshness (flags stale bases such as PM-KISAN rev. `2020-03-29`)
  3. Cross-source agreement (**CON-001** conflict guard: displays both KCC INR 3L RBI/2025-26/193 & INR 5L PIB Backgrounder citations)
  4. Confidence threshold (abstains safely rather than inventing claims)
- **Policy-as-Code Eligibility Checker (`/eligibility`)** — Reads versioned YAML rule files (`rules/pm-kisan.yaml`, `rules/pmfby.yaml`, `rules/kcc.yaml`) with clause-to-source audit traces, `ELIGIBLE` / `NOT_ELIGIBLE` / `ASK_OFFICER` verdicts, and ordered document checklists.
- **Live Agromet Weather Advisory (`/weather`)** — Real-time weather data via [Open-Meteo API](https://open-meteo.com) for 10 Indian districts with timestamped irrigation, spray, and disease guidance.
- **Case Packet Escalation Inbox (`/cases`)** — Stores farmer escalations in Supabase PostgreSQL with Row-Level Security (RLS). Farmer accounts see their own packets; CSC/KVK Officer accounts view and update all packets.
- **Supabase Authentication (`/auth` & `/account`)** — Email/password sign-in and sign-up with role (`farmer` / `officer`), district, and preferred language stored in `public.profiles`.
- **Provable Trust Lab (`/eval`)** — Live execution of Bijuka's golden evaluation suite (`TEST-001` to `TEST-008`), verifying **0% invented eligibility rate** and citation precision.

## Architecture

```text
rules/
  pm-kisan.yaml       # Versioned Policy-as-Code rules (PM-KISAN)
  pmfby.yaml          # Versioned Policy-as-Code rules (PMFBY)
  kcc.yaml            # Versioned Policy-as-Code rules (KCC + CON-001 conflict note)
src/
  lib/
    kb.ts             # Curated dated KB + hybrid scoring + 4-gate verifier
    rules.ts          # YAML rules loader & deterministic evaluator
    weather.ts        # Live Open-Meteo API wrapper + agromet synthesizer
    eval.ts           # Golden-set test harness
    i18n.ts           # EN / HI / MR localization
    supabase/         # Browser & server SSR Supabase clients
  app/
    api/              # /ask, /rules, /eligibility, /weather, /cases, /eval
    auth/             # Supabase Auth page + callback route
    account/          # User profile & sign out
    eligibility/      # Policy-as-Code checker UI
    weather/          # Live district agromet UI
    cases/            # Case Packet inbox UI
    eval/             # Trust Lab UI
```

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and configure your Supabase project URL and keys:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## Disclaimer

Preliminary guidance only — not a final government decision. Always confirm scheme terms and submit applications on official government portals (`pmkisan.gov.in`, `pmfby.gov.in`, `rbi.org.in`).
