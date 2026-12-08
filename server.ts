import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db.ts';
import { createAuthRouter } from './server/routes/authRoutes.ts';
import { createCatalogRouter } from './server/routes/catalogRoutes.ts';
import { createCommunityRouter } from './server/routes/communityRoutes.ts';
import { createOrderRouter } from './server/routes/orderRoutes.ts';
import { createSystemRouter } from './server/routes/systemRoutes.ts';
import { closeAllSseClients, startSseHeartbeat } from './server/sse.ts';

const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = process.env.HOST || '0.0.0.0';
const STATIC_DIST_DIR = path.resolve('dist');
const STATIC_INDEX_HTML = path.resolve('dist', 'index.html');

function isAllowedOrigin(origin: string): boolean {
  const configured = process.env.APP_URL?.trim();
  if (configured && origin === configured) return true;
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname;
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.run.app') ||
      host.endsWith('.vercel.app')
    );
  } catch {
    return false;
  }
}

function securityAndCorsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (origin && isAllowedOrigin(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, Authorization, X-Requested-With, Idempotency-Key, Cache-Control, Accept'
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }
  next();
}

async function configureFrontendServing(app: express.Express): Promise<void> {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: 'spa' });
    app.use(vite.middlewares);
    return;
  }
  app.use(express.static(STATIC_DIST_DIR));
  app.get('*', (_req: Request, res: Response) => {
    res.sendFile(STATIC_INDEX_HTML);
  });
}

function errorMiddleware(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (res.headersSent) return;
  const message = err instanceof Error ? err.message : 'Unexpected server error';
  res.status(500).json({ error: 'Internal Server Error', message });
}

function setupShutdown(server: http.Server, heartbeatTimer: ReturnType<typeof setInterval>): void {
  const handleShutdown = () => {
    clearInterval(heartbeatTimer);
    try {
      db.persistImmediate();
    } catch {
      // Non-blocking flush
    }
    closeAllSseClients();
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000);
  };
  process.on('SIGTERM', handleShutdown);
  process.on('SIGINT', handleShutdown);
}

/**
 * Starts the hardened FreshFarma Express + Vite/Static server on port 3000.
 */
async function startServer(): Promise<void> {
  const app = express();
  app.use(securityAndCorsMiddleware);
  app.use(express.json({ limit: '5mb' }));
  app.use(express.urlencoded({ extended: true, limit: '5mb' }));

  app.use(createAuthRouter());
  app.use(createCatalogRouter());
  app.use(createOrderRouter());
  app.use(createCommunityRouter());
  app.use(createSystemRouter());

  await configureFrontendServing(app);
  app.use(errorMiddleware);

  const server = http.createServer(app);
  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;
  server.maxHeadersCount = 1000;

  const heartbeatTimer = startSseHeartbeat();
  setupShutdown(server, heartbeatTimer);

  server.listen(PORT, HOST, () => {
    process.stdout.write(`FreshFarma server listening on http://${HOST}:${PORT}\n`);
  });
}

startServer().catch((err: unknown) => {
  const msg = err instanceof Error ? err.message : 'Unknown startup error';
  process.stderr.write(`[FATAL SERVER START ERROR] ${msg}\n`);
  process.exit(1);
});
