/**
 * Global application configuration and domain guardrail constants.
 * Enforces integer arithmetic (BPS), safety thresholds, and validation limits.
 * @module constants/appConfig
 */

/**
 * Direct farmer payout proportion in Basis Points (8900 bps = 89.00%).
 */
export const FARMER_SHARE_BPS = 8900;

/**
 * Freshness decay threshold above which flash rescue discounting triggers (0.6 = 60%).
 */
export const SPOILAGE_DECAY_THRESHOLD = 0.6;

/**
 * Hard limit on user prompt/preference string length to prevent DoS attacks.
 */
export const MAX_INPUT_LENGTH = 5000;

/**
 * Debounce duration for client search query input in milliseconds.
 */
export const SEARCH_DEBOUNCE_MS = 250;

/**
 * Minimum stock alert threshold in kilograms.
 */
export const MIN_STOCK_ALERT_KG = 30;

/**
 * Standard delivery fee in INR when cart is below free delivery threshold.
 */
export const DEFAULT_DELIVERY_FEE_INR = 25;

/**
 * Cart subtotal threshold in INR for unlocking free hyper-local society delivery.
 */
export const FREE_DELIVERY_THRESHOLD_INR = 199;

/**
 * Maximum allowed JSON request payload size for API endpoints in bytes (8 KB).
 */
export const MAX_REQUEST_PAYLOAD_BYTES = 8192;
