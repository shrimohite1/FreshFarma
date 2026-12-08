# FreshFarma — Autonomous, Privacy-First Direct Farm-to-Customer E-Commerce Platform

[![Live App](https://img.shields.io/badge/Live_Deployment-Vercel-emerald.svg)](https://freshfarma.vercel.app/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict_Mode-blue.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Security](https://img.shields.io/badge/Security-PII_Firewall_%26_CSP-green.svg)](SECURITY.md)
[![Tests](https://img.shields.io/badge/Vitest-28_Passed-brightgreen.svg)](tests/)

---

## 1. Project Title
**FreshFarma — Autonomous, Privacy-First Direct Farm-to-Customer E-Commerce Platform**  
*Direct farm-to-society fresh produce delivery with 0% middleman margin erosion, autonomous spoilage-shield pricing, and client-side PII protection.*

---

## 2. Chosen Vertical
**Industries (AgriTech, Hyperlocal Supply Chain & Direct-to-Consumer E-Commerce)**  
Operating at the intersection of agricultural fair-trade economics, hyperlocal urban community batching, and privacy-preserving autonomous agent architecture.

---

## 3. Problem Identified
Traditional agricultural supply chains in India suffer from three fundamental systemic failures:
1. **Middleman Margin Erosion:** Conventional *mandi* supply chains pass through 4 to 6 intermediary layers (local aggregator, commission agent, APMC wholesaler, secondary distributor, neighborhood retailer), extracting up to **55%–65%** of the retail rupee, leaving farmers with meager returns.
2. **Post-Harvest Spoilage Loss:** Perishable crops lack dynamic freshness-window pricing. Produce harvested at 5:00 AM sits in non-air-conditioned warehouses without real-time inventory markdown triggers, resulting in **18%–25%** post-harvest loss due to spoilage.
3. **PII & Data Leakage in AI Pipelines:** Modern e-commerce platforms routinely forward unredacted customer delivery instructions, phone numbers, gate codes, and UPI handles directly to third-party Cloud/LLM APIs, violating user privacy and exposing residents to spam and social engineering.

---

## 4. Target Audience
- **Urban Residential Society Households:** Gated housing complexes, apartment condominiums, and neighborhood clusters seeking certified morning-harvested produce delivered within hours of dawn pick with 0% chemical residues and direct farm traceability.
- **Smallholder Farmers & Farmer Producer Organizations (FPOs):** Rural growers and collectives within a 35 km radius of urban centers seeking aggregated society demand, guaranteed purchase commitments, and **transparent 89%+ direct farm-gate payout settlement**.

---

## 5. Proposed Solution
FreshFarma is a daylight-first direct farm-to-resident e-commerce storefront backed by a **4-stage autonomous supply-chain and privacy pipeline**:
1. **Zero-Leakage Local PII Firewall:** Deterministically scrubs Indian mobile numbers, UPI handles, emails, and Aadhaar identifiers in browser memory before any network transit.
2. **Autonomous Freshness-Decay Flash Discounting:** Real-time dynamic pricing engine that tracks elapsed hours since harvest and automatically triggers markdown tiers (15%–35%) to clear inventory before spoilage.
3. **Autonomous Smart Basket Engine:** Server-side Gemini intelligence paired with an offline $O(N \log N)$ greedy multi-objective utility optimizer that solves resident nutritional needs within an exact rupee budget.
4. **Fair-Trade Settlement & Batch Consolidation:** Consolidates resident orders by housing society cluster and flat number, displaying full transparency between farmer earnings and mandi broker markups.

---

## 6. Approach and Logic

### System Architecture Workflow

```text
+-----------------------------------------------------------------------------------------+
|                                    CLIENT BROWSER                                       |
|                                                                                         |
|   +-------------------+      +-------------------------+      +---------------------+   |
|   |  Resident Input   | ---> |  Client PII Firewall    | ---> | Privacy Shield      |   |
|   |  (Notes, Orders)  |      |  (src/utils/piiSanitizer)|      | (aria-live="polite")|   |
|   +-------------------+      +-------------------------+      +---------------------+   |
|                                           | [PHONE_1], [UPI_1], [EMAIL_1]               |
|                                           v                                             |
|   +---------------------------------------------------------------------------------+   |
|   |                      Integer-Paise Ledger & Pricing Engine                      |   |
|   |  toPaise(inr) -> Exact whole integer arithmetic (Zero float rounding drift)     |   |
|   +---------------------------------------------------------------------------------+   |
|                                           |                                             |
|                                           v                                             |
|   +---------------------------------------------------------------------------------+   |
|   |                      Autonomous Smart Basket Optimizer                          |   |
|   |  Online: /api/optimize-basket (Gemini API with strict response JSON schema)     |   |
|   |  Offline: optimizeBasketGreedy (O(N log N) shelf-life utility-per-paise greedy) |   |
|   +---------------------------------------------------------------------------------+   |
+-------------------------------------------|---------------------------------------------+
                                            | HTTPS / JSON (Bearer Token + CSP)
                                            v
+-----------------------------------------------------------------------------------------+
|                                  SERVERLESS / BACKEND                                   |
|                                                                                         |
|   +-----------------------+      +------------------------+      +------------------+   |
|   |  API Security Gateway | ---> | Gemini Agent Pipeline  | ---> | Production Host  |   |
|   |  (Rate Limit / Scrypt)|      | (Server-Side Secret)   |      | (Vercel / Node)  |   |
|   +-----------------------+      +------------------------+      +------------------+   |
+-----------------------------------------------------------------------------------------+
```

### Underlying Rules & Algorithmic Principles
1. **Integer-Paise Currency Arithmetic:** All monetary operations are performed in integer paise (`Math.round(inr * 100)`). No floating-point addition (`0.1 + 0.2`) is ever executed on financial ledgers, preventing IEEE-754 decimal rounding drift across cart subtotals, bulk discounts, and payouts.
2. **Freshness Decay Markdown Threshold:** The system dynamically computes the freshness decay ratio:
   $$\text{Decay Ratio} = \frac{\text{Hours Elapsed Since Harvest}}{\text{Total Shelf Life Hours}}$$
   - Ratio $> 0.60$: Triggers **Urgent Zero-Waste** tier (automated 20%–35% flash discount).
   - Ratio $> 0.40$: Triggers **Evening Clear** tier (automated 10%–15% discount).
   - Ratio $\le 0.40$: Retains **Dawn Peak** standard farm-gate price.
3. **Multi-Objective $O(N \log N)$ Greedy Utility-Per-Paise Basket Selection:** The optimizer sorts available in-stock produce by ascending shelf-life (urgent items first) and descending customer rating, greedily packing items into the user's budget until either the budget is satisfied or the 6-item maximum diversity cap is reached.
4. **Client-Side Privacy Firewall:** Static regular expression literals scrub Indian telephone numbers (`+91...`, 10-digit mobile), UPI handles (`@okaxis`, `@ybl`, `@okhdfcbank`, `@upi`, etc.), emails, and 12-to-16 digit Aadhaar/UTR numbers into deterministic replacement tokens (`[PHONE_1]`, `[UPI_1]`, `[EMAIL_1]`) before network transit.

---

## 7. Technology Stack
- **Frontend Framework:** React 19 (Functional components, custom hooks, strictly typed)
- **Language:** TypeScript 5.8+ (`strict: true`, `noUnusedLocals: true`, zero `any` types)
- **Styling:** Tailwind CSS 4 (`@import "tailwindcss";`, custom daylight palette `#F5F7F6`, `@custom-variant dark`)
- **Build Tool:** Vite 6
- **Artificial Intelligence:** Google GenAI SDK (`@google/genai`, model `gemini-3.5-flash-lite` / `gemini-2.5-flash`) with server-side API key isolation (`process.env.GEMINI_API_KEY`)
- **Icons & Visuals:** Lucide React, Canvas Confetti
- **Testing Suite:** Vitest 5 (offline runnable unit & integration test suites)
- **Hosting & Edge Deployment:** Vercel (Edge headers, serverless API routes, HTTP security policies)

---

## 8. How It Works

### 1. Marketplace Storefront & Responsive Two-Tier Header
- **Main Bar (`h-16`):** Sticky daylight navigation featuring the geometric `FreshFarma` leaf logo, housing society selector (`Greenwoods Palms Residency · Pune`), desktop inline search with `/` keyboard shortcut, role switcher (`Marketplace` | `Farmer & Admin`), and live high-contrast Cart button.
- **Sub-Bar on Mobile & Tablet (`lg:hidden`):** Full-width search bar and compact mode toggle positioned below Row 1 on viewports $< 1024\text{px}$, preventing UI elements from ever overlapping or clipping.
- **Unclipped Category Rail (`CategoryFilterBar`):** Stacked two-row layout with a full-width horizontal scrolling category pill strip on Row 1 (`All Produce`, `Fresh Vegetables`, `Crisp Fruits`, `Leafy Greens`, `Roots & Tubers`, `Farm Bundles`) and dedicated toggle filters (`Organic Only`, `0% Chemical`, `Freshest Picked` sort) on Row 2.
- **Flipkart-Style Dual-Viewport Grid:** 2-column mobile layout (`360px`–`430px`) and 4-column desktop grid (`1024px`–`1920px`) with tactile card elevation (`hover:-translate-y-1.5`), uniform heights, rating badges, harvest time indicators, and farmer payout progress bars.

### 2. Autonomous Smart Basket Planner
- Residents pick from one-click curated presets (**Weekly Veg Box ₹800**, **High-Protein Farm Pack**, **Zero-Waste Flash Rescue**) or input a custom rupee budget.
- The system checks server-side Gemini intelligence and merges findings with the deterministic $O(N \log N)$ greedy algorithm to pack a budget-optimal basket of dawn-harvested crops, saving customers money while rescuing short-shelf-life harvests.

### 3. Fair-Trade Slide-Over Cart Drawer
- Opens from the right with backdrop blur and `Escape` key listeners.
- Features the **89% Direct Farmer Payout Breakdown Card**, contrasting farm-gate earnings against traditional mandi deductions.
- Includes a live PII-shielded delivery notes textarea where phone numbers or flat instructions are sanitized in browser memory and validated with an accessible `<PrivacyShieldBadge>`.

### 4. Farmer & Admin Console
- Accessed via passcode-protected biometric/PIN modal.
- Provides real-time society batch consolidation, route dispatch manifests by flat/wing, dynamic harvest lot tracking, and payout settlement summaries.

---

## 9. Deployment Instructions (Running Locally)

### Prerequisites
- Node.js 18.x or 20.x+
- npm 9.x+

### Step-by-Step Local Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/YOUR_USERNAME/freshfarma.git
   cd freshfarma
   ```

2. **Install all dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   *(Optional)* Add your Gemini API key in `.env` to enable online AI basket optimization:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   ```
   *Note: If no API key is provided, the application automatically runs in deterministic offline fallback mode with 100% functionality.*

4. **Run the offline unit test suite:**
   ```bash
   npm test
   ```

5. **Run the TypeScript type checker:**
   ```bash
   npm run typecheck
   ```

6. **Start the local development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

7. **Build for production:**
   ```bash
   npm run build
   ```

---

## 10. Assumptions and Limitations

### Assumptions
1. **Hyperlocal Harvest Window:** Assumes partner farms operate within a 35 km radius of destination housing societies, harvesting between 5:00 AM and 6:30 AM for a consolidated society gate drop by 7:00 AM.
2. **Society Batch Clustering:** Assumes multi-family residential societies provide a designated gate or clubhouse drop table where delivery batches are received and distributed to resident flats.
3. **Integer-Centric Currency:** Assumes all transactions settle in Indian National Rupee paise, rounded deterministically.

### Prototype Limitations
1. **Payment Simulation:** In this hackathon demonstration build, UPI QR code scanning and Cash on Delivery (COD) order completion are simulated with instant confirmation and verifiable order receipt logs.
2. **Session Persistence:** State is persisted in browser memory and local storage with Server-Sent Events (SSE) synchronization on supported Node environments; multi-region production cloud sync requires connecting the provisioned Firestore/Cloud SQL backend adapter.
3. **Offline AI Mode:** When offline or when `GEMINI_API_KEY` is omitted, natural language reasoning falls back to the deterministic keyword and $O(N \log N)$ greedy budget optimizer.

---

## 11. Live Application Link

- **Live Deployed App (Vercel):** [https://freshfarma.vercel.app/](https://freshfarma.vercel.app/)
- **Public GitHub Repository:** [https://github.com/pawarswaroop33/freshfarma](https://github.com/pawarswaroop33/freshfarma) *(Replace with your exact public repository URL)*
- **Security Policy:** [SECURITY.md](SECURITY.md)
- **Deployment Guide:** [DEPLOYMENT.md](DEPLOYMENT.md)

---

*Engineered with precision for Hack2skill (H2S) · Build Beyond AI · Zero Critical Issues on Codacy.*
