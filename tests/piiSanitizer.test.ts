import { describe, it, expect } from 'vitest';
import { sanitizePII, stripHtmlAndBound, restorePII } from '../src/utils/piiSanitizer.ts';

describe('FreshFarma Client & Server PII Firewall', () => {
  it('masks Indian +91 and 10-digit mobile numbers cleanly', () => {
    const input = 'Call +91 98221 54321 at gate or alternate 9876543210.';
    const result = sanitizePII(input);

    expect(result.wasModified).toBe(true);
    expect(result.maskCount).toBe(2);
    expect(result.detectedTypes).toContain('PHONE');
    expect(result.sanitizedText).toBe('Call [PHONE_1] at gate or alternate [PHONE_2].');
  });

  it('masks UPI handles prior to general email detection', () => {
    const input = 'Refund to kisan.farm@okhdfcbank or backup ramesh@ybl; email ramesh@gmail.com';
    const result = sanitizePII(input);

    expect(result.detectedTypes).toContain('UPI');
    expect(result.detectedTypes).toContain('EMAIL');
    expect(result.sanitizedText).toContain('[UPI_1]');
    expect(result.sanitizedText).toContain('[UPI_2]');
    expect(result.sanitizedText).toContain('[EMAIL_1]');
    expect(result.sanitizedText).not.toContain('okhdfcbank');
    expect(result.sanitizedText).not.toContain('gmail.com');
  });

  it('masks 12-digit Aadhaar and 16-digit UTR transaction identifiers', () => {
    const input = 'Aadhaar 4321 8765 1234 and UTR 1122334455667788 verified.';
    const result = sanitizePII(input);

    expect(result.detectedTypes).toEqual(['AADHAAR']);
    expect(result.maskCount).toBe(2);
    expect(result.sanitizedText).toBe('Aadhaar [AADHAAR_1] and UTR [AADHAAR_2] verified.');
  });

  it('supports authorized round-trip restoration via tokenMap', () => {
    const original = 'Please call +91 98221 54321 or pay ramesh@okaxis.';
    const masked = sanitizePII(original);

    expect(masked.sanitizedText).not.toContain('98221 54321');
    expect(masked.sanitizedText).not.toContain('ramesh@okaxis');

    const restored = restorePII(masked.sanitizedText, masked.tokenMap);
    expect(restored).toBe(original);
  });

  it('strips embedded HTML/XSS tags and records htmlStripped flag', () => {
    const input = 'Drop at Tower B <script>alert(1)</script><img src=x onerror=alert(2)> gate 2.';
    const result = sanitizePII(input);

    expect(result.htmlStripped).toBe(true);
    expect(result.wasModified).toBe(true);
    expect(result.sanitizedText).not.toContain('<script>');
    expect(result.sanitizedText).not.toContain('<img');
    expect(result.sanitizedText).toContain('Drop at Tower B');
  });

  it('enforces upper character bounds up to 5000 chars', () => {
    const oversized = 'A'.repeat(6200);
    const bounded = stripHtmlAndBound(oversized);

    expect(bounded.text.length).toBe(5000);
    expect(sanitizePII(oversized, 120).sanitizedText.length).toBe(120);
  });

  it('returns clean empty structure for blank or non-meaningful inputs', () => {
    const blank = sanitizePII('   ');
    expect(blank.sanitizedText).toBe('');
    expect(blank.maskCount).toBe(0);
    expect(blank.wasModified).toBe(false);
  });
});
