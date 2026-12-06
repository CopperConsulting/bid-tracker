// Parser for the ops bids JSON shape — the live-data format.
//
// The ops file is a JSON array of objects:
//   { agency, due (RFC3339), file, id, kind, notes, status, title,
//     optional priority }
//
// Example (field values are shape examples only, not real bids):
//   { "agency": "LaPAC", "due": "2027-01-15T10:00:00-06:00",
//     "file": "bids/<bid-id>-<slug>/README.md", "id": "<bid-id>",
//     "kind": "lapac", "notes": "…", "status": "target",
//     "title": "…", "priority": true }
//
// Rules:
//   - Every field is validated. An entry that fails validation is SKIPPED,
//     never silently repaired, and the skip count is reported to the caller
//     so the UI can say how many entries were dropped.
//   - Statuses are the ops statuses (target / open / sub-only / no-go /
//     closed-unknown). They are kept as-is — never mapped onto the sample
//     pipeline statuses, which mean different things.
//   - `due` is RFC3339; the calendar date is taken from the date part as
//     listed (e.g. "2027-01-15T10:00:00-06:00" is due Jan 15, 2027).
//   - `file` is a string but is often "" — that means no ops-repo file
//     exists for the bid yet (e.g. a fresh LaPAC listing not yet screened).
//     An empty file is valid; `sourceFile` is simply left unset for it.
//   - The ops shape has no description and no estimated value. Neither is
//     invented: description is empty and estimatedValue stays undefined.
//   - `priority` is a boolean flag, present on a few entries only.

import type { Bid, OpsStatus } from '../types';
import { OPS_STATUSES } from '../types';

export interface OpsBidRaw {
  agency: unknown;
  due: unknown;
  file: unknown;
  id: unknown;
  kind: unknown;
  notes: unknown;
  status: unknown;
  title: unknown;
  priority?: unknown;
}

export interface ParsedOpsBids {
  bids: Bid[];
  /** Entries that failed validation and were skipped. */
  skipped: number;
  skippedIds: string[];
}

function isOpsStatus(value: unknown): value is OpsStatus {
  return typeof value === 'string' && (OPS_STATUSES as string[]).includes(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/** Parse one raw ops entry. Returns null when the entry fails validation. */
export function parseOpsBid(value: unknown): Bid | null {
  if (typeof value !== 'object' || value === null) return null;
  const raw = value as OpsBidRaw;
  // Essential fields: a bid with no id, title, due date, or status cannot be
  // listed, sorted, or filtered, so those must be present and usable.
  // agency / kind / file / notes must be strings but may be empty — in the
  // real ops file, `file` is "" for bids with no ops-repo file yet, and that
  // is valid data, not a reason to drop the bid.
  if (
    !isNonEmptyString(raw.id) ||
    !isNonEmptyString(raw.title) ||
    !isNonEmptyString(raw.due) ||
    !isOpsStatus(raw.status) ||
    typeof raw.agency !== 'string' ||
    typeof raw.kind !== 'string' ||
    typeof raw.file !== 'string' ||
    typeof raw.notes !== 'string'
  ) {
    return null;
  }
  // RFC3339 due date — must parse, and the listed calendar date is the due date.
  const dueDate = raw.due.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(raw.due))) {
    return null;
  }
  if (raw.priority !== undefined && typeof raw.priority !== 'boolean') {
    return null;
  }

  return {
    id: raw.id,
    title: raw.title,
    agency: raw.agency,
    category: raw.kind,
    dueDate,
    status: raw.status,
    description: '',
    notes: raw.notes,
    sourceFile: raw.file.trim() ? raw.file : undefined,
    kind: raw.kind,
    priority: raw.priority === true ? true : undefined,
  };
}

/** Parse a whole ops bids file. Never throws on bad data — skips bad entries. */
export function parseOpsBids(data: unknown): ParsedOpsBids {
  if (!Array.isArray(data)) {
    return { bids: [], skipped: 0, skippedIds: [] };
  }
  const bids: Bid[] = [];
  const skippedIds: string[] = [];
  for (const entry of data) {
    const bid = parseOpsBid(entry);
    if (bid) {
      bids.push(bid);
    } else {
      const id =
        typeof entry === 'object' && entry !== null && 'id' in entry
          ? String((entry as { id: unknown }).id)
          : '(no id)';
      skippedIds.push(id);
    }
  }
  // Sort by due date so the list reads earliest-due first.
  bids.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return { bids, skipped: skippedIds.length, skippedIds };
}
