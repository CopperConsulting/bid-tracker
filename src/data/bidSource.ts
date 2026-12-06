// Live-data source for the Copper Bid Tracker, with bundled sample fallback.
//
// OWNER DIRECTION (Dec 6, 2026): this is a BUSINESS tool first, a portfolio
// piece second. It must work against REAL, LIVE bid listings from the
// contracting sites the agency works with — LaPAC, BidNet Direct,
// BidExpress, and Source Louisiana / SupplierOne — the same live data as the
// ops tooling. Sample data is ONLY an offline fallback / demo mode.
//
// How live mode works:
//   - Set EXPO_PUBLIC_BID_FEED_URL to a bids file in the OPS JSON SHAPE: a
//     JSON array of { agency, due (RFC3339), file, id, kind, notes, status,
//     title, optional priority } — the same shape as the ops tooling's
//     app/cli/data/bids.json (see src/data/opsBids.ts). The file is produced
//     by the agency's own ops tooling (e.g. the LaPAC scraper actor, or a
//     manual export from a login-gated portal) and served over HTTP; the app
//     fetches it at launch. The real ops file is NEVER bundled into this
//     product — it lives outside the app and is loaded at runtime.
//   - Portal coverage, stated honestly:
//       * LaPAC is public (no login) and live-capable via the data file —
//         the ops scraper reads LaPAC directly and the resulting file is
//         what this app loads.
//       * BidNet Direct, BidExpress, and Source Louisiana / SupplierOne are
//         login-gated. This app does NOT log in to them and does NOT fetch
//         them directly. Their bids reach the app only when they have been
//         exported into a bids file in the ops shape (by the ops tooling or
//         by hand) and that file is served as the feed.
//   - On launch the app fetches the feed. If the feed is unreachable, slow,
//     or malformed, the app falls back to the bundled sample bids and says so
//     on screen. It never shows sample bids as if they were live. Entries
//     that fail validation are skipped and counted, never silently repaired.
//   - No bid is ever submitted from this app. Submission always waits for
//     the owner's explicit approval for that specific bid, outside this tool.
//
// In THIS environment no live feed URL is configured, so the app runs in
// sample/demo mode. That is honest and by design — see PROOF.md, which
// records the loader proven against the real 168-entry ops file.

import type { Bid } from '../types';
import { SAMPLE_BIDS } from './sampleBids';
import { parseOpsBids } from './opsBids';

export type BidSourceKind = 'live' | 'sample';

export interface LoadedBids {
  bids: Bid[];
  source: BidSourceKind;
  /** Human-readable label for the banner, e.g. the feed host or "bundled sample data". */
  sourceLabel: string;
  /** Why sample mode is in use, when applicable. */
  fallbackReason?: string;
  /** Live mode only: entries in the feed that failed validation and were skipped. */
  skipped?: number;
}

const FEED_URL = process.env.EXPO_PUBLIC_BID_FEED_URL?.trim() || '';
const FETCH_TIMEOUT_MS = 8000;

async function fetchLiveBids(url: string): Promise<{ bids: Bid[]; skipped: number }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`feed returned HTTP ${res.status}`);
    }
    const data: unknown = await res.json();
    if (!Array.isArray(data)) {
      throw new Error('feed JSON is not an array of bids');
    }
    const parsed = parseOpsBids(data);
    if (parsed.bids.length === 0) {
      throw new Error(
        `feed parsed to 0 usable bids (${parsed.skipped} skipped)`,
      );
    }
    return { bids: parsed.bids, skipped: parsed.skipped };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Load bids: live feed first when EXPO_PUBLIC_BID_FEED_URL is set, bundled
 * sample data as the offline fallback / demo mode. Never throws.
 */
export async function loadBids(): Promise<LoadedBids> {
  if (!FEED_URL) {
    return {
      bids: SAMPLE_BIDS,
      source: 'sample',
      sourceLabel: 'bundled sample data',
      fallbackReason:
        'No live bid feed is configured (EXPO_PUBLIC_BID_FEED_URL is unset). ' +
        'Showing bundled sample bids as the offline demo.',
    };
  }

  try {
    const { bids, skipped } = await fetchLiveBids(FEED_URL);
    return {
      bids,
      source: 'live',
      sourceLabel: feedHost(FEED_URL),
      skipped,
    };
  } catch (err) {
    const reason =
      err instanceof Error ? err.message : 'live feed could not be loaded';
    return {
      bids: SAMPLE_BIDS,
      source: 'sample',
      sourceLabel: 'bundled sample data',
      fallbackReason: `Live feed failed (${reason}). Showing bundled sample bids as the offline fallback.`,
    };
  }
}

function feedHost(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
}
