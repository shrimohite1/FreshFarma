/**
 * Client-side and server-side Farmer & Buyer PII Firewall.
 * Intercepts user text before network/AI calls using static regex literals only.
 * @module utils/piiSanitizer
 */

export type PIIType = 'PHONE' | 'UPI' | 'EMAIL' | 'AADHAAR';

export interface PIISanitizationResult {
  sanitizedText: string;
  detectedTypes: PIIType[];
  maskCount: number;
  wasModified: boolean;
  htmlStripped: boolean;
  tokenMap: Record<string, string>;
}

const MAX_INPUT_LENGTH = 5000;
const HTML_TAG_REGEX = /<[^>]*>/g;
const CONTROL_CHAR_REGEX = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const AADHAAR_UTR_REGEX = /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}(?:[\s-]?\d{4})?\b/g;
const INDIAN_PHONE_REGEX = /(?:\+91[\s-]?|(?<!\d)91[\s-]?|(?<!\d)0)?[6-9]\d{4}[\s-]?\d{5}(?!\d)/g;
const UPI_ID_REGEX = /\b[a-zA-Z0-9._-]{2,}@(?:okaxis|okhdfcbank|okicici|oksbi|ybl|upi|ibl|axl|paytm|apl|icici|sbi|hdfcbank|kotak|axisbank|indus|federal|barodampay|waaxis|wahdfcbank|wasbi|waicici)\b/gi;
const EMAIL_REGEX = /\b[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}\b/g;

function replaceWithCounter(
  text: string,
  pattern: RegExp,
  label: PIIType,
  detected: Set<PIIType>,
  tokenMap: Record<string, string>
): { nextText: string; replacements: number } {
  let index = 0;
  const nextText = text.replace(pattern, (match) => {
    index += 1;
    detected.add(label);
    const token = `[${label}_${index}]`;
    tokenMap[token] = match;
    return token;
  });
  return { nextText, replacements: index };
}

/**
 * Strips HTML tags and control characters and enforces a maximum character bound.
 * @param input Raw user-supplied string
 * @param maxLength Maximum allowed characters (default 5000)
 * @returns Cleaned string and whether HTML tags were stripped
 */
export function stripHtmlAndBound(
  input: string,
  maxLength: number = MAX_INPUT_LENGTH
): { text: string; stripped: boolean } {
  const safeMax = Math.max(1, Math.min(MAX_INPUT_LENGTH, Math.floor(maxLength)));
  const withoutControls = input.replace(CONTROL_CHAR_REGEX, '');
  const withoutHtml = withoutControls.replace(HTML_TAG_REGEX, '');
  const stripped = withoutHtml !== withoutControls;
  return {
    text: withoutHtml.slice(0, safeMax).trim(),
    stripped,
  };
}

/**
 * Masks Indian phone numbers, UPI IDs, emails, and Aadhaar/UTR numbers locally before transmission.
 * Also strips any embedded HTML tags and bounds input length.
 * @param rawInput User text such as delivery instructions, notes, or AI prompts
 * @param maxLength Maximum allowed length (default 5000)
 * @returns Sanitized text along with detected PII metadata for UI shield alerts
 */
export function sanitizePII(
  rawInput: string,
  maxLength: number = MAX_INPUT_LENGTH
): PIISanitizationResult {
  if (typeof rawInput !== 'string' || !rawInput.trim()) {
    return {
      sanitizedText: '',
      detectedTypes: [],
      maskCount: 0,
      wasModified: false,
      htmlStripped: false,
      tokenMap: {},
    };
  }

  const { text: baseText, stripped: htmlStripped } = stripHtmlAndBound(rawInput, maxLength);
  const detected = new Set<PIIType>();
  const tokenMap: Record<string, string> = {};
  let totalMasks = 0;

  // Order matters: Aadhaar/UTR (12-16 digits) before 10-digit Indian phones; UPI handles before general emails
  const steps: Array<[RegExp, PIIType]> = [
    [AADHAAR_UTR_REGEX, 'AADHAAR'],
    [INDIAN_PHONE_REGEX, 'PHONE'],
    [UPI_ID_REGEX, 'UPI'],
    [EMAIL_REGEX, 'EMAIL'],
  ];

  let current = baseText;
  for (const [pattern, label] of steps) {
    const res = replaceWithCounter(current, pattern, label, detected, tokenMap);
    current = res.nextText;
    totalMasks += res.replacements;
  }

  return {
    sanitizedText: current,
    detectedTypes: Array.from(detected),
    maskCount: totalMasks,
    wasModified: totalMasks > 0 || htmlStripped,
    htmlStripped,
    tokenMap,
  };
}

/**
 * Restores masked PII tokens to their original values using an authorized token map.
 * @param sanitizedText Sanitized string containing PII tokens
 * @param tokenMap Map of token strings to original values
 * @returns Restored string
 */
export function restorePII(
  sanitizedText: string,
  tokenMap: Record<string, string>
): string {
  if (!sanitizedText || !tokenMap) return sanitizedText || '';
  let restored = sanitizedText;
  for (const [token, original] of Object.entries(tokenMap)) {
    restored = restored.replaceAll(token, original);
  }
  return restored;
}
