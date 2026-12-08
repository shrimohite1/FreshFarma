import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

/**
 * Server-side authentication, scrypt passcode hashing, HMAC-SHA256 tokens,
 * and sliding-window rate limiting.
 * @module server/auth
 */

const EPHEMERAL_SIGNING_SECRET = crypto.randomBytes(32).toString('hex');

function getSigningSecret(): string {
  return process.env.SESSION_SECRET || EPHEMERAL_SIGNING_SECRET;
}

export interface SignedTokenPayload {
  sub: string;
  role: 'farmer_admin' | 'resident_order' | 'sse_ticket';
  orderId?: string;
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  farmerAuth?: SignedTokenPayload;
}

/**
 * Hash a passcode using Node.js native scrypt with a 16-byte random salt.
 * @param passcode Raw farmer passcode
 * @returns Salt and derived key formatted as `salt:keyHex`
 */
export function hashPasscode(passcode: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

/**
 * Verify a passcode against a stored `salt:hash` string using timing-safe comparison.
 * @param passcode Raw candidate passcode
 * @param storedHash Stored scrypt `salt:keyHex` string
 * @returns True if passcode matches stored hash
 */
export function verifyPasscodeHash(passcode: string, storedHash: string): boolean {
  if (!passcode || !storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  try {
    const keyBuf = Buffer.from(keyHex, 'hex');
    const derivedBuf = crypto.scryptSync(passcode, salt, 64);
    return keyBuf.length === derivedBuf.length && crypto.timingSafeEqual(keyBuf, derivedBuf);
  } catch {
    return false;
  }
}

/**
 * Timing-safe plaintext string comparison using SHA-256 digests.
 * @param a First string
 * @param b Second string
 * @returns True when digests match identically
 */
export function timingSafeEqualString(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

/**
 * Signs an expiring HMAC-SHA256 bearer token payload.
 * @param payload Token claims excluding `exp`
 * @param ttlMs Time-to-live in milliseconds
 * @returns URL-safe signed token string
 */
export function signToken(payload: Omit<SignedTokenPayload, 'exp'>, ttlMs: number): string {
  const fullPayload: SignedTokenPayload = { ...payload, exp: Date.now() + ttlMs };
  const data = Buffer.from(JSON.stringify(fullPayload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(data).digest('base64url');
  return `${data}.${sig}`;
}

/**
 * Verifies an HMAC-SHA256 signed token and checks expiry and optional role claim.
 * @param token Candidate bearer token
 * @param expectedRole Optional required token role
 * @returns Decoded payload or null when invalid/expired
 */
export function verifyToken(
  token: string,
  expectedRole?: SignedTokenPayload['role']
): SignedTokenPayload | null {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', getSigningSecret()).update(data).digest('base64url');
  if (!hasValidSignature(sig, expectedSig)) return null;

  return parseAndValidatePayload(data, expectedRole);
}

function hasValidSignature(sig: string, expectedSig: string): boolean {
  try {
    const sigBuf = Buffer.from(sig);
    const expectedBuf = Buffer.from(expectedSig);
    return sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf);
  } catch {
    return false;
  }
}

function parseAndValidatePayload(
  encodedData: string,
  expectedRole?: SignedTokenPayload['role']
): SignedTokenPayload | null {
  try {
    const parsed = JSON.parse(Buffer.from(encodedData, 'base64url').toString('utf-8')) as SignedTokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (expectedRole && parsed.role !== expectedRole) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Extracts a Bearer token from an Express request Authorization header.
 * @param req Express request object
 * @returns Raw token string or null
 */
export function extractBearerToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || typeof authHeader !== 'string') return null;
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

/**
 * Express middleware enforcing a valid `farmer_admin` Bearer token.
 * @param req Express request
 * @param res Express response
 * @param next Express next callback
 */
export function requireFarmerAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const payload = token ? verifyToken(token, 'farmer_admin') : null;
  if (!payload) {
    res.status(401).json({
      success: false,
      error: 'Farmer admin authentication required. Please unlock the Farmer Console.',
      code: 'UNAUTHORIZED',
    });
    return;
  }
  req.farmerAuth = payload;
  next();
}

const rateLimitStore = new Map<string, { timestamps: number[] }>();

/**
 * Sliding-window in-memory rate limiter keyed by IP/action.
 * @param key Unique bucket key (e.g. `login:<ip>`)
 * @param maxRequests Maximum allowed requests in window
 * @param windowMs Window duration in milliseconds
 * @returns Allowance decision and retry-after seconds
 */
export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();
  const entry = rateLimitStore.get(key) || { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((t) => t > now - windowMs);

  if (entry.timestamps.length >= maxRequests) {
    const oldest = entry.timestamps[0] ?? now;
    rateLimitStore.set(key, entry);
    return { allowed: false, retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }

  entry.timestamps.push(now);
  rateLimitStore.set(key, entry);
  pruneRateLimitStore();
  return { allowed: true, retryAfterSeconds: 0 };
}

function pruneRateLimitStore(): void {
  if (rateLimitStore.size <= 5000) return;
  const firstKey = rateLimitStore.keys().next().value;
  if (firstKey) rateLimitStore.delete(firstKey);
}

/**
 * Clears all active rate-limit buckets (for testing).
 */
export function clearRateLimitStore(): void {
  rateLimitStore.clear();
}
