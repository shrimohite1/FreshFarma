import type { Response } from 'express';

/**
 * Real-time SSE client registry with admin PII event isolation.
 * @module server/sse
 */

export interface SSEClient {
  res: Response;
  isAdmin: boolean;
}

const clients: SSEClient[] = [];

/**
 * Registers an SSE response stream with public or admin privileges.
 * @param res Express HTTP response stream
 * @param isAdmin True when opened via verified SSE admin ticket
 */
export function registerSseClient(res: Response, isAdmin: boolean): void {
  clients.push({ res, isAdmin });
}

/**
 * Removes a closed SSE client stream.
 * @param res Express HTTP response stream
 */
export function unregisterSseClient(res: Response): void {
  const idx = clients.findIndex((c) => c.res === res);
  if (idx !== -1) clients.splice(idx, 1);
}

/**
 * Returns active SSE connection count.
 */
export function getActiveSseCount(): number {
  return clients.length;
}

/**
 * Broadcasts an SSE event to public+admin clients or strictly admin-authenticated clients.
 * @param eventType Event channel name
 * @param data JSON-serializable payload
 * @param adminOnly Restricts PII events (`order_*`, `complaint_*`) to admin consoles
 */
export function broadcastSSE(eventType: string, data: unknown, adminOnly = false): void {
  if (clients.length === 0) return;
  const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;

  for (let i = clients.length - 1; i >= 0; i--) {
    const client = clients[i];
    if (adminOnly && !client.isAdmin) continue;
    writeToClientOrPrune(client, i, payload);
  }
}

function writeToClientOrPrune(client: SSEClient, index: number, payload: string): void {
  try {
    if (client.res.writableEnded || client.res.destroyed) {
      clients.splice(index, 1);
    } else {
      client.res.write(payload);
    }
  } catch {
    clients.splice(index, 1);
  }
}

/**
 * Starts the 20-second SSE keep-alive heartbeat timer.
 * @returns Interval timer handle for shutdown cleanup
 */
export function startSseHeartbeat(): ReturnType<typeof setInterval> {
  return setInterval(() => {
    if (clients.length === 0) return;
    const ping = `: ping ${Date.now()}\n\n`;
    for (let i = clients.length - 1; i >= 0; i--) {
      writeToClientOrPrune(clients[i], i, ping);
    }
  }, 20000);
}

/**
 * Gracefully shuts down all open SSE client connections.
 */
export function closeAllSseClients(): void {
  const notice = `event: server_shutdown\ndata: ${JSON.stringify({ time: new Date().toISOString() })}\n\n`;
  for (const client of clients) {
    try {
      client.res.write(notice);
      client.res.end();
    } catch {
      // Ignore already closed streams
    }
  }
  clients.length = 0;
}
