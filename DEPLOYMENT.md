# FreshFarma Production Deployment & High-Concurrency Architecture

FreshFarma is engineered as a **self-contained, platform-agnostic, full-stack application** designed to run on any server, container orchestrator, or cloud hosting platform without proprietary vendor lock-in.

---

## 🚀 1-Minute Quick Start (Docker)

```bash
# 1. Build the production container
docker build -t freshfarma .

# 2. Run with volume mount for persistent database storage
docker run -d \
  -p 3000:3000 \
  -v $(pwd)/data:/app/data \
  -e NODE_ENV=production \
  --name freshfarma_app \
  freshfarma
```
Visit `http://localhost:3000` to access the live app.

---

## 🌐 Deployable to Any Hosting Platform

### 1. Google Cloud Run (Recommended for Auto-Scaling)
- **Port:** Uses the standard container port `3000` (respects dynamic `$PORT`).
- **Health Checks:** Probes available at `/api/health` and `/healthz`.
- **Deploy via gcloud CLI:**
  ```bash
  gcloud run deploy freshfarma \
    --source . \
    --platform managed \
    --region asia-south1 \
    --allow-unauthenticated \
    --concurrency 1000 \
    --cpu 2 \
    --memory 2Gi
  ```

### 2. Render.com / Railway.app
- **Build Command:** `npm run build`
- **Start Command:** `npm run start` (runs `node dist/server.cjs`)
- **Port:** Render and Railway automatically inject the `PORT` environment variable; the server binds to `0.0.0.0:${PORT}` automatically.
- **Persistent Disk:** Mount a disk at `/app/data` to retain all database orders, inventory, and complaints between deploys.

### 3. AWS ECS / Fargate or DigitalOcean App Platform
- Select **Docker** deployment.
- Expose port `3000`.
- Health Check Path: `/api/health`.

### 4. Linux VPS (Ubuntu / Debian / CentOS with Systemd or PM2)
```bash
# Clone & install
git clone <repo_url> /var/www/freshfarma
cd /var/www/freshfarma
npm install
npm run build

# Start with PM2 for cluster / process management
pm2 start dist/server.cjs --name freshfarma -i 1
pm2 save
pm2 startup
```

### 5. Decoupled Frontend (Vercel, Netlify, Cloudflare Pages) + External Backend
- The server has **built-in Universal CORS** enabled with preflight `OPTIONS` support.
- If you host the React frontend on Vercel/Netlify, simply configure `VITE_API_URL=https://your-backend-api.com` or proxy `/api` routes to your backend server.

---

## ⚡ Concurrency Engine (1,000 Simultaneous Customers)

### 1. Atomic Stock Reservation & Zero Race Conditions
- In high-demand flash drops (e.g. morning 6:00 AM delivery batches), up to 1,000 customers can check out in the same second.
- The server processes orders through a synchronous, atomic transaction block:
  - **All-or-Nothing Stock Verification:** All cart items are checked for adequate kilogram availability before deducting stock.
  - **Rejection on Exhaustion:** If stock runs out mid-burst, subsequent requests receive clean HTTP 409 `INSUFFICIENT_STOCK` error codes with clear messaging—preventing negative stock or over-committing.
  - **Idempotency Safeguard:** Retried requests or duplicate button clicks with identical idempotency keys return the existing confirmed order without double-charging or duplicate inventory deduction.

### 2. Tuned HTTP Socket Concurrency
- `server.keepAliveTimeout = 65000` ms and `server.headersTimeout = 66000` ms prevent connection drops behind reverse proxies (Nginx, AWS ALB, Cloudflare, Envoy).
- Server-Sent Events (SSE) broadcast engine handles 1,000+ open listener sockets with pre-encoded payloads and automatic dead socket pruning.
- A 20-second heartbeat ping (`: ping`) prevents idle socket termination by firewalls.

### 3. Built-in Stress Test & Load Simulator
- Verify 1,000 concurrent orders live directly from the **Farmer Dashboard > Settings > Server Architecture & Load Benchmark**, or by calling:
  ```bash
  curl -X POST http://localhost:3000/api/system/simulate-load \
    -H "Content-Type: application/json" \
    -d '{"count": 1000, "concurrency": 50}'
  ```
- Output measures exact throughput (orders/sec), execution time, and passes an automated stock ledger audit.

---

## 🛡️ Data Safety & Atomic Persistence

- **POSIX Atomic File Replacement:**
  All mutations are written to temporary files (`data/freshfarma_db.tmp.*`) and swapped via atomic `rename()`. Even if power is cut or the server crashes mid-write, database corruption is mathematically impossible.
- **Automatic Backup Rotation:**
  Every atomic save keeps a companion backup (`data/freshfarma_db.bak.json`) for instant disaster recovery.
- **Graceful Shutdown (SIGTERM / SIGINT):**
  When a container or server stops, any queued writes are flushed to disk synchronously before the process terminates.
- **Export & Import Snapshots:**
  Full database backups can be downloaded as JSON or restored at any time via `/api/system/backup` and `/api/system/restore`.
