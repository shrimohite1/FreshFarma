# FreshFarma Security Architecture & Threat Model

## 1. Security Controls Overview

| Control Domain | Implementation | Verified Location |
|---|---|---|
| **Client & Server PII Firewall** | Masks Indian phones, UPI handles, emails, Aadhaar/UTR numbers into indexed tokens (`[PHONE_1]`, `[UPI_1]`, etc.) before transmission or AI calls | `src/utils/piiSanitizer.ts`, `server/validators.ts` |
| **Secret & API Key Isolation** | `GEMINI_API_KEY` and `FARMER_AUTH_SECRET` accessed strictly on server (`process.env`); `.gitignore` ignores all `.env*` files | `server/routes/communityRoutes.ts`, `server/auth.ts`, `.env.example`, `.gitignore` |
| **Passcode Hashing & Session Auth** | Salted `crypto.scrypt` hashing + `crypto.timingSafeEqual` verification; signed HMAC-SHA256 Bearer tokens in React memory only (never `localStorage`) | `server/auth.ts`, `src/context/AppContext.tsx` |
| **SSE Access Control** | Short-lived, single-use SSE connection tickets issued to verified Farmer sessions before upgrading `/api/events` | `server/routes/authRoutes.ts`, `server/sse.ts` |
| **Static Analysis & XSS Hygiene** | Zero `new RegExp(var)`, zero dynamic `path.join`, zero `dangerouslySetInnerHTML`, zero `innerHTML`, zero `eval()`, zero `Math.random()` IDs | Project-wide (`src/`, `server/`) |
| **Transport & Browser Headers** | Strict CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy` | `vercel.json`, `server.ts` |

---

## 2. Threat Model & Mitigations

### Threat T1: Leakage of Sensitive Farmer/Buyer PII to External AI Providers
- **Risk:** Resident delivery instructions, gate notes, or complaint descriptions containing phone numbers, UPI IDs, or Aadhaar digits being forwarded raw to LLM APIs.
- **Mitigation:** All free-text inputs pass through `sanitizePII()` locally in browser memory *prior* to `fetch()`, displaying a live `<PrivacyShieldBadge>` confirmation (`aria-live="polite"`), and are re-verified server-side in `server/validators.ts` before invoking Gemini.

### Threat T2: Unauthorized Farmer Terminal Access or Privilege Escalation
- **Risk:** Client-side role switching or exposed passcodes allowing buyers to alter catalog prices, erase orders, or inspect resident records.
- **Mitigation:** Switching roles only unlocks the admin console after proving possession of the server-verified passcode via scrypt comparison. Privileged endpoints (`POST/PUT/DELETE` on catalog, orders, store settings, and `/api/system/*`) require a valid HMAC Bearer token enforced by `requireFarmerAuth`.

### Threat T3: Stored XSS & Input-Length Abuse
- **Risk:** Malicious HTML/script payloads injected into reviews, delivery notes, or produce names.
- **Mitigation:** `stripHtmlAndBound()` removes control bytes and `<[^>]*>` HTML tags while capping inputs (`<= 5000` characters). React renders text exclusively via safe JSX bindings with zero raw HTML injection.

### Threat T4: Path Traversal, ReDoS & Predictable Identifiers
- **Risk:** Variable-driven `path.join` traversal, catastrophic regex backtracking (`new RegExp(userInput)`), or predictable `Math.random()` order IDs/OTPs.
- **Mitigation:** Database persistence uses fixed static paths, regex patterns are static module-level literals only, and all IDs/OTPs/lot codes use `crypto.randomUUID()` and `crypto.getRandomValues()`.

---

## 3. Responsible Disclosure
If you identify a security issue in FreshFarma, please report reproduction details privately to the project maintainers before public disclosure so a fix can be verified and shipped cleanly.
