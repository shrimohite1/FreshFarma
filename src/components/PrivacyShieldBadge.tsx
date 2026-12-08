import React from 'react';
import { ShieldCheck } from 'lucide-react';
import type { PIISanitizationResult } from '../utils/piiSanitizer.ts';

interface PrivacyShieldBadgeProps {
  result: PIISanitizationResult;
  contextLabel?: string;
}

const PII_LABELS: Record<string, string> = {
  PHONE: 'Phone',
  UPI: 'UPI ID',
  EMAIL: 'Email',
  AADHAAR: 'Aadhaar/UTR',
};

/**
 * Accessible live Privacy Shield badge (`aria-live="polite"`) rendered whenever
 * the local PII firewall masks sensitive details or strips unsafe HTML.
 */
export const PrivacyShieldBadge: React.FC<PrivacyShieldBadgeProps> = ({
  result,
  contextLabel = 'Before sending',
}) => {
  if (!result.wasModified) return null;

  const typeNames = result.detectedTypes.map((t) => PII_LABELS[t] || t).join(', ');
  const summary =
    result.maskCount > 0
      ? `${contextLabel}: Privacy Shield masked ${result.maskCount} sensitive item(s) (${typeNames}).`
      : `${contextLabel}: Privacy Shield stripped unsafe HTML tags.`;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-2 flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200 text-xs font-semibold shadow-xs"
    >
      <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
      <span>{summary}</span>
    </div>
  );
};
