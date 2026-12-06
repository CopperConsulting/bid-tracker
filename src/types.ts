// Shared types for the Copper Bid Tracker app.
//
// Two data modes:
//   - LIVE: bids loaded from the ops JSON shape (see src/data/opsBids.ts) —
//     real bid listings from the agency's ops tooling. Statuses are the ops
//     statuses: target / open / sub-only / no-go / closed-unknown.
//   - SAMPLE: bundled fictional bids (see src/data/sampleBids.ts) used only
//     as an offline fallback / demo. Statuses are the sample pipeline
//     statuses: watching / preparing / submitted / awarded / not-awarded.
// The two status sets are deliberately NOT merged into one another: a "no-go"
// in the ops data means "decided not to pursue", which is not the same as
// "not awarded", and a "target" is not the same as "preparing".

/** Statuses used by the bundled sample data. */
export type SampleStatus =
  | 'watching'
  | 'preparing'
  | 'submitted'
  | 'awarded'
  | 'not-awarded';

/** Statuses used by the ops bids file (live data). */
export type OpsStatus =
  | 'target'
  | 'open'
  | 'sub-only'
  | 'no-go'
  | 'closed-unknown';

export type BidStatus = SampleStatus | OpsStatus;

export const SAMPLE_STATUSES: SampleStatus[] = [
  'watching',
  'preparing',
  'submitted',
  'awarded',
  'not-awarded',
];

export const OPS_STATUSES: OpsStatus[] = [
  'target',
  'open',
  'sub-only',
  'no-go',
  'closed-unknown',
];

export const BID_STATUSES: BidStatus[] = [...SAMPLE_STATUSES, ...OPS_STATUSES];

export const STATUS_LABELS: Record<BidStatus, string> = {
  watching: 'Watching',
  preparing: 'Preparing',
  submitted: 'Submitted',
  awarded: 'Awarded',
  'not-awarded': 'Not awarded',
  target: 'Target',
  open: 'Open',
  'sub-only': 'Sub-only',
  'no-go': 'No-go',
  'closed-unknown': 'Closed (unknown)',
};

export interface Bid {
  /** Stable identifier — a real bid number in live mode, a SAMPLE-xxx id in sample mode. */
  id: string;
  title: string;
  /** Buyer agency as listed in the source data. */
  agency: string;
  /** Category: sample category, or the ops `kind` in live mode. */
  category: string;
  /** ISO date string, e.g. "2026-12-15". */
  dueDate: string;
  /** Estimated contract value in USD. Absent for live ops entries — the ops
   * shape carries no value, and none is invented. */
  estimatedValue?: number;
  status: BidStatus;
  /** Free-text description. Empty for live ops entries — the ops shape has
   * no description field, and none is invented. */
  description: string;
  notes: string;
  /** Live mode only: path of the ops-repo file for this bid, e.g.
   * "bids/<bid-id>-<slug>/README.md". Display only, not a link. */
  sourceFile?: string;
  /** Live mode only: the ops `kind` value (e.g. "lapac", "hauling-sub"). */
  kind?: string;
  /** Live mode only: the ops `priority` flag (true for priority bids). */
  priority?: boolean;
}

/** "all" plus every real status, for the filter bar. */
export type BidFilter = 'all' | BidStatus;
