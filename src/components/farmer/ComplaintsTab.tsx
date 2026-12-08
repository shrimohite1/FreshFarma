import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Check,
  CheckCheck,
  DollarSign,
  MapPin,
  Home,
  User,
  Phone,
} from 'lucide-react';
import type { QualityComplaint } from '../../types';

interface ComplaintsTabProps {
  complaints: QualityComplaint[];
  updateComplaintStatus: (
    id: string,
    status: QualityComplaint['status'],
    farmerNote?: string
  ) => Promise<void>;
}

const STATUS_BADGE_MAP: Record<
  QualityComplaint['status'],
  { label: string; className: string }
> = {
  pending: {
    label: 'Needs Action',
    className:
      'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60',
  },
  replacement_scheduled: {
    label: 'Replacement In Drop',
    className:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/60',
  },
  refunded: {
    label: 'Refund Issued',
    className:
      'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border border-emerald-200/80 dark:border-emerald-800/60',
  },
  resolved: {
    label: 'Resolved',
    className: 'bg-stone-100 dark:bg-[#111A15] text-stone-600 dark:text-stone-400',
  },
};

/**
 * Displays resident quality/spoilage complaints with status-lookup pills
 * and 1-click replacement, refund, or resolution actions.
 */
export const ComplaintsTab: React.FC<ComplaintsTabProps> = ({
  complaints,
  updateComplaintStatus,
}) => {
  const pendingCount = complaints.filter((c) => c.status === 'pending').length;

  return (
    <div className="space-y-6">
      <div className="ff-banner p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display font-bold text-lg text-stone-900 dark:text-stone-100 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" aria-hidden="true" />
              <span>Resident Quality Reports &amp; Replacement Requests</span>
            </h2>
            <p className="text-xs text-stone-600 dark:text-stone-400 mt-0.5">
              Direct resident feedback for spoiled or damaged harvest. Settle replacements or refunds with zero friction.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="text-xs font-bold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 px-4 py-1.5 rounded-full tabular-nums">
              {pendingCount} Pending Action
            </span>
          </div>
        </div>
      </div>

      {complaints.length === 0 ? (
        <div className="ff-raised rounded-2xl p-12 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-700 dark:text-emerald-400 mx-auto" aria-hidden="true" />
          <h3 className="font-display font-bold text-xl text-stone-900 dark:text-stone-100">
            Zero Quality Complaints
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md mx-auto">
            All delivered produce lots across societies are reported fresh and top-grade. If any resident reports a quality issue, it will appear here instantly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {complaints.map((comp) => {
            const badge = STATUS_BADGE_MAP[comp.status] ?? STATUS_BADGE_MAP.pending;
            const isPending = comp.status === 'pending';

            return (
              <article
                key={comp.id}
                className={`ff-raised rounded-2xl p-5 flex flex-col justify-between gap-4 transition ${
                  isPending ? 'ring-2 ring-amber-500/40' : ''
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-base text-stone-900 dark:text-stone-100">
                          {comp.produceName}
                        </span>
                        {comp.affectedQty && (
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-[#111A15] text-stone-800 dark:text-stone-200 tabular-nums">
                            {comp.affectedQty}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-medium text-stone-500 dark:text-stone-400 tabular-nums">
                        Reported {comp.createdAt}
                      </span>
                    </div>

                    <span className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 shrink-0 ${badge.className}`}>
                      {comp.status === 'resolved' ? (
                        <CheckCheck className="w-3 h-3" aria-hidden="true" />
                      ) : comp.status === 'refunded' ? (
                        <DollarSign className="w-3 h-3" aria-hidden="true" />
                      ) : comp.status === 'replacement_scheduled' ? (
                        <Check className="w-3 h-3" aria-hidden="true" />
                      ) : (
                        <AlertCircle className="w-3 h-3" aria-hidden="true" />
                      )}
                      <span>{badge.label}</span>
                    </span>
                  </div>

                  <div className="ff-inset p-3 rounded-xl space-y-1.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 font-semibold text-stone-900 dark:text-stone-100">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
                        <span>{comp.societyName}</span>
                      </div>
                      <div className="flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                        <Home className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Flat {comp.flatWing}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-medium text-stone-500 dark:text-stone-400 pt-1.5 border-t border-stone-200/80 dark:border-emerald-950/60">
                      <div className="flex items-center gap-1">
                        <User className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{comp.customerName}</span>
                      </div>
                      {comp.customerPhone && (
                        <div className="flex items-center gap-1 tabular-nums">
                          <Phone className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{comp.customerPhone}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-400 tracking-wider">
                        Issue:
                      </span>
                      <span className="font-semibold text-stone-900 dark:text-stone-100 capitalize">
                        {comp.issueType.split('_').join(' ')}
                      </span>
                    </div>
                    <p className="text-stone-700 dark:text-stone-300 text-xs italic bg-stone-50 dark:bg-[#111A15] p-3 rounded-xl border border-stone-200/80 dark:border-emerald-950/60">
                      &ldquo;{comp.description}&rdquo;
                    </p>
                  </div>

                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="text-[10px] font-bold text-stone-500 dark:text-stone-400 uppercase">
                      Resident Request:
                    </span>
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">
                      {comp.preferredAction === 'replacement_tomorrow'
                        ? 'Fresh Replacement in Next Delivery'
                        : 'Direct UPI Refund / Credit'}
                    </span>
                  </div>

                  {comp.farmerNote && (
                    <div className="text-[11px] font-medium text-emerald-900 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 p-2.5 rounded-xl border border-emerald-200/80 dark:border-emerald-800/60">
                      <span className="font-bold">Farmer Settlement: </span>
                      {comp.farmerNote}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-stone-200/80 dark:border-emerald-950/60 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void updateComplaintStatus(
                        comp.id,
                        'replacement_scheduled',
                        'Approved by farmer: fresh replacement will be delivered in tomorrow morning society drop.'
                      )
                    }
                    className="ff-btn-green ff-focus flex-1 min-h-[40px] px-3 rounded-full font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Send Free Replacement</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void updateComplaintStatus(
                        comp.id,
                        'refunded',
                        'Farmer settled: 100% refund issued to resident UPI.'
                      )
                    }
                    className="ff-btn-amber ff-focus min-h-[40px] px-3.5 rounded-full font-semibold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <DollarSign className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Issue Refund</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      void updateComplaintStatus(
                        comp.id,
                        'resolved',
                        'Issue settled directly with resident.'
                      )
                    }
                    className="ff-btn-surface ff-focus min-h-[40px] px-3.5 rounded-full font-semibold text-xs whitespace-nowrap cursor-pointer"
                  >
                    <span>Mark Resolved</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
