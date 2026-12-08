# FreshFarma — Direct Farm-to-Society Autonomous Harvest Network

> **Theme Alignment:** *Build Beyond AI: Engineer Secure, Intelligent and Autonomous Applications*

FreshFarma connects local producer collectives directly with urban housing societies (**0% middleman commission**), pairing real-time SSE batch synchronization and integer-paise financial accounting with autonomous freshness markdown pricing, a PII-shielded Gemini advisory pipeline, and deterministic offline fallbacks.

---

## Key Engineering & Security Pillars

1. **Zero-Leakage Security Architecture**
   - **Server-Side AI & Credential Hygiene:** `GEMINI_API_KEY` and `FARMER_AUTH_SECRET` are strictly read server-side via `process.env` and never bundled into client assets.
   - **Client & Server PII Firewall (`src/utils/piiSanitizer.ts`):** Intercepts resident delivery instructions, quality reports, reviews, and AI prompts locally in memory *before* network transmission—masking Indian phone numbers (`[PHONE_N]`), UPI VPAs (`[UPI_N]`), emails (`[EMAIL_N]`), and Aadhaar/UTR digits (`[AADHAAR_N]`), stripping `<[^>]*>` HTML tags, and displaying an accessible live `<PrivacyShieldBadge>` (`aria-live="polite"`).
   - **Scrypt + HMAC Authentication & Rate Limiting (`server/auth.ts`):** Constant-time `crypto.scrypt` + `crypto.timingSafeEqual` verification for the Farmer Admin Terminal, signed Bearer tokens, short-lived single-use SSE stream tickets (`/api/auth/sse-ticket`), and strict HTTP security headers in `vercel.json` (CSP, `nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`).
   - **Static Security Hygiene:** Zero dynamic `new RegExp(variable)`, zero variable `path.join`, zero `dangerouslySetInnerHTML`, zero `eval()`, zero `Math.random()` ID generators (`crypto.randomUUID` / `crypto.getRandomValues` used exclusively).

2. **Intelligent & Autonomous Capabilities (with Offline Fallback)**
   - **Autonomous Freshness Pricing (`calculateDynamicFreshnessPricePaise`):** Automatically detects short shelf-life inventory (`<= 2 days` Urgent Zero-Waste `-20%`, `<= 4 days` Evening Clear `-10%`) to prevent post-harvest spoilage.
   - **1-Click Autonomous Smart Basket (`buildAutonomousSmartBasket`):** Solves a greedy budget-constrained basket optimized for urgent harvest freshness and rupee savings without needing external API calls.
   - **Resilient AI Advisory (`src/utils/localFallback.ts`):** Uses Gemini (`gemini-2.5-flash`) with an 8s `AbortController` timeout, strict schema validation (`validateAiAdviceResponse`), and deterministic `generateLocalAiAdvice` fallback when offline or unconfigured.

3. **Computational Precision & Efficiency**
   - **Integer-Paise Accounting (`src/utils/pricing.ts`):** All cart subtotals, bulk tier discounts, society pool savings, and farmer payouts operate strictly in integer paise (`Math.round(inr * 100)`) to eliminate IEEE-754 drift.
   - **$O(1)$ Lookups & Memoization:** Uses `Map`/`Set` indexes for catalog & cart matching, `250ms` debounced search (`useDebounce`), and POSIX atomic JSON persistence with write-queue batching.

4. **WCAG 2.1 AA Accessibility**
   - Semantic HTML5 landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`), `<label htmlFor>` pairings, `Escape` key dismissal on modals/drawers, `aria-live="polite"` status banners, and `focus-visible:ring-2` keyboard focus rings.

---

## System & Security Architecture

```mermaid
flowchart LR
  User["Housing Society Resident / Farmer Admin"] --> UI["React + Vite SPA (WCAG 2.1 AA)"]
  UI -->|"Local Memory Pre-Flight"| PII["PII Firewall & HTML Stripper\n[PHONE_N] [UPI_N] [EMAIL_N] [AADHAAR_N]"]
  UI -->|"Integer-Paise Engine"| Pricing["pricing.ts + localFallback.ts\nZero Float Drift / Smart Basket"]
  PII -->|"HTTPS JSON + Bearer Token"| API["Express API (server.ts)"]
  API -->|"Input & Schema Validation"| Validators["server/validators.ts + server/auth.ts\nScrypt PIN & HMAC Tokens"]
  Validators -->|"Serialized Mutex + POSIX Atomic Write"| DB["data/freshfarma-db.json"]
  Validators -->|"Sanitized Prompt Only"| Gemini["Google Gemini API\n(Server-Side GEMINI_API_KEY)"]
  API -->|"Authenticated SSE Stream (sse-ticket)"| UI
```

```text
+-------------------------------------------------------------------------+
| Browser (Client Memory)                                                 |
|  [UI Forms / AI Queries] -> [piiSanitizer.ts] -> [PrivacyShieldBadge]   |
|  [Cart / Checkout / Batch] -> [pricing.ts (Integer Paise)]              |
+------------------------------------+------------------------------------+
                                     | TLS + CSP + Bearer / SSE Ticket
+------------------------------------v------------------------------------+
| Express Server (server.ts + server/*)                                   |
|  [Rate Limiter + Auth (scrypt/HMAC)] -> [validators.ts]                 |
|     +--> [Gemini Proxy (/api/ai/advice)] (process.env.GEMINI_API_KEY)   |
|     +--> [Mutex + Atomic JSON DB (data/freshfarma-db.json)]             |
|     +--> [SSE Live Broadcaster (/api/events)]                           |
+-------------------------------------------------------------------------+
```

---

## Local Setup & Commands

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` (never commit `.env`):
   ```bash
   cp .env.example .env
   ```
   Optional variables:
   - `GEMINI_API_KEY` — enables live Gemini culinary/storage/demand advice (falls back cleanly to `localFallback.ts` when omitted).
   - `FARMER_AUTH_SECRET` — HMAC signing secret for Farmer Admin tokens.
   - `NODE_ENV` — `development` or `production`.
3. **Run development server (Express + Vite on port 3000):**
   ```bash
   npm run dev
   ```
4. **Run automated offline test suite (Vitest):**
   ```bash
   npm test
   ```
5. **Type-check & build production bundle:**
   ```bash
   npm run lint
   npm run build
   ```
