import { Router } from 'express';
import type { Request, Response } from 'express';
import {
  checkRateLimit,
  hashPasscode,
  requireFarmerAuth,
  signToken,
  timingSafeEqualString,
  verifyPasscodeHash,
} from '../auth.ts';
import { db } from '../db.ts';

const FARMER_TOKEN_TTL_MS = 12 * 60 * 60 * 1000;
const SSE_TICKET_TTL_MS = 60 * 1000;

function getClientIp(req: Request): string {
  return String(req.ip || req.socket.remoteAddress || 'unknown');
}

function verifyCandidatePasscode(candidate: string): boolean {
  const envPasscode = process.env.FARMER_ADMIN_PASSCODE?.trim();
  if (db.adminPasscodeHash) {
    return verifyPasscodeHash(candidate, db.adminPasscodeHash);
  }
  if (envPasscode) {
    return timingSafeEqualString(candidate, envPasscode);
  }
  return false;
}

function handleFarmerStatus(_req: Request, res: Response): void {
  const envConfigured = Boolean(process.env.FARMER_ADMIN_PASSCODE?.trim());
  const configured = Boolean(db.adminPasscodeHash) || envConfigured;
  res.json({ success: true, configured, needsClaim: !configured });
}

function handleFarmerClaim(req: Request, res: Response): void {
  if (db.adminPasscodeHash || process.env.FARMER_ADMIN_PASSCODE?.trim()) {
    res.status(409).json({ success: false, error: 'Farmer passcode is already configured. Please log in.' });
    return;
  }
  const raw = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (raw.length < 4 || raw.length > 32) {
    res.status(400).json({ success: false, error: 'Passcode must be between 4 and 32 characters.' });
    return;
  }
  db.adminPasscodeHash = hashPasscode(raw);
  db.persistImmediate();
  const token = signToken({ sub: 'farmer_admin', role: 'farmer_admin' }, FARMER_TOKEN_TTL_MS);
  res.json({ success: true, token });
}

function handleFarmerLogin(req: Request, res: Response): void {
  const limit = checkRateLimit(`farmer_login:${getClientIp(req)}`, 8, 60_000);
  if (!limit.allowed) {
    res.status(429).json({ success: false, error: `Too many login attempts. Retry in ${limit.retryAfterSeconds}s.` });
    return;
  }
  const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';
  if (!passcode || !verifyCandidatePasscode(passcode)) {
    res.status(401).json({ success: false, error: 'Invalid farmer security passcode.' });
    return;
  }
  const token = signToken({ sub: 'farmer_admin', role: 'farmer_admin' }, FARMER_TOKEN_TTL_MS);
  res.json({ success: true, token });
}

function handleChangePasscode(req: Request, res: Response): void {
  const currentPasscode = typeof req.body?.currentPasscode === 'string' ? req.body.currentPasscode.trim() : '';
  const newPasscode = typeof req.body?.newPasscode === 'string' ? req.body.newPasscode.trim() : '';
  if (!verifyCandidatePasscode(currentPasscode)) {
    res.status(401).json({ success: false, error: 'Current passcode is incorrect.' });
    return;
  }
  if (newPasscode.length < 4 || newPasscode.length > 32) {
    res.status(400).json({ success: false, error: 'New passcode must be 4 to 32 characters.' });
    return;
  }
  db.adminPasscodeHash = hashPasscode(newPasscode);
  db.persistImmediate();
  res.json({ success: true, message: 'Farmer security passcode updated.' });
}

function handleSseTicket(_req: Request, res: Response): void {
  const ticket = signToken({ sub: 'farmer_sse', role: 'sse_ticket' }, SSE_TICKET_TTL_MS);
  res.json({ success: true, ticket });
}

/**
 * Builds the Express router for Farmer authentication and SSE ticket endpoints.
 */
export function createAuthRouter(): Router {
  const router = Router();
  router.get('/api/auth/farmer/status', handleFarmerStatus);
  router.post('/api/auth/farmer/claim', handleFarmerClaim);
  router.post('/api/auth/farmer/login', handleFarmerLogin);
  router.post('/api/auth/farmer/passcode', requireFarmerAuth, handleChangePasscode);
  router.post('/api/auth/farmer/sse-ticket', requireFarmerAuth, handleSseTicket);
  return router;
}
