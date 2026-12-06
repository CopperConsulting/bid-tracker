// ---------------------------------------------------------------------------
// SAMPLE DATA — READ THIS FIRST
// ---------------------------------------------------------------------------
// Every bid in this file is FICTIONAL sample data bundled with the app so it
// works offline with no account, no network, and no real procurement system.
// The agencies, bid numbers, titles, values, and dates are invented for
// demonstration only. They are NOT real bids, NOT real clients, and NOT past
// performance of Copper Consulting Agency. Nothing here was ever submitted,
// awarded, or paid. When this app is pointed at a real data source, replace
// this file with a real data layer and delete the sample banner in App.tsx.
// ---------------------------------------------------------------------------

import type { Bid } from '../types';

export const SAMPLE_DATA_NOTICE =
  'Sample data only — fictional bids for demonstration. Not real opportunities.';

export const SAMPLE_BIDS: Bid[] = [
  {
    id: 'SAMPLE-001',
    title: 'Office Cleaning Services — Sample',
    agency: 'Fictional Agency A (Sample)',
    category: 'Facilities',
    dueDate: '2026-12-15',
    estimatedValue: 28000,
    status: 'preparing',
    description:
      'Sample weekly cleaning of two office floors, including restrooms, break rooms, and common areas. Supplies provided by the contractor in this sample scenario.',
    notes:
      'Sample note: confirm whether weekend access is included before pricing.',
  },
  {
    id: 'SAMPLE-002',
    title: 'Grounds Maintenance — Sample',
    agency: 'Fictional Agency B (Sample)',
    category: 'Facilities',
    dueDate: '2026-12-18',
    estimatedValue: 24500,
    status: 'watching',
    description:
      'Sample mowing, edging, and debris removal for a small campus, on a twice-monthly schedule during the growing season.',
    notes: 'Sample note: waiting on a sample subcontractor price.',
  },
  {
    id: 'SAMPLE-003',
    title: 'IT Help Desk Support — Sample',
    agency: 'Fictional Agency C (Sample)',
    category: 'Information Technology',
    dueDate: '2026-12-22',
    estimatedValue: 42000,
    status: 'preparing',
    description:
      'Sample remote tier-1 help desk coverage, business hours, for roughly 60 users. Ticketing tool to be supplied by the agency in this sample scenario.',
    notes: 'Sample note: draft the staffing plan before the due date.',
  },
  {
    id: 'SAMPLE-004',
    title: 'Bulk Office Supplies — Sample',
    agency: 'Fictional Agency A (Sample)',
    category: 'Supplies',
    dueDate: '2026-12-10',
    estimatedValue: 12000,
    status: 'submitted',
    description:
      'Sample one-time bulk order of paper, toner, and general office supplies, delivered to a single warehouse dock.',
    notes: 'Sample note: submitted in this demo; no real submission happened.',
  },
  {
    id: 'SAMPLE-005',
    title: 'Website Accessibility Audit — Sample',
    agency: 'Fictional Agency D (Sample)',
    category: 'Information Technology',
    dueDate: '2027-01-06',
    estimatedValue: 18500,
    status: 'watching',
    description:
      'Sample audit of a public-facing website against WCAG 2.1 AA, with a written findings report and a remediation checklist.',
    notes: 'Sample note: check the sample scope — how many pages are in scope?',
  },
  {
    id: 'SAMPLE-006',
    title: 'Document Shredding Services — Sample',
    agency: 'Fictional Agency B (Sample)',
    category: 'Services',
    dueDate: '2026-12-08',
    estimatedValue: 9500,
    status: 'submitted',
    description:
      'Sample monthly on-site shredding with a certificate of destruction for each visit.',
    notes: 'Sample note: submitted in this demo; no real submission happened.',
  },
  {
    id: 'SAMPLE-007',
    title: 'Small Network Upgrade — Sample',
    agency: 'Fictional Agency E (Sample)',
    category: 'Information Technology',
    dueDate: '2027-01-12',
    estimatedValue: 55000,
    status: 'watching',
    description:
      'Sample replacement of aging switches and wireless access points in a single building, including configuration and a one-day cutover window.',
    notes: 'Sample note: sample value is near the top of the small-purchase range.',
  },
  {
    id: 'SAMPLE-008',
    title: 'Printing and Mailing — Sample',
    agency: 'Fictional Agency C (Sample)',
    category: 'Services',
    dueDate: '2026-12-29',
    estimatedValue: 31000,
    status: 'preparing',
    description:
      'Sample quarterly printing and mailing of a newsletter to roughly 4,000 addresses, including postage.',
    notes: 'Sample note: confirm the sample print quantity before quoting.',
  },
];

/** Whole days from today until the bid's due date (negative = past due). */
export function daysUntilDue(bid: Bid, now: Date = new Date()): number {
  const due = new Date(`${bid.dueDate}T12:00:00`);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dueDay = new Date(due.getFullYear(), due.getMonth(), due.getDate());
  return Math.round((dueDay.getTime() - today.getTime()) / 86_400_000);
}

export function formatMoney(value: number): string {
  return `$${value.toLocaleString('en-US')}`;
}

export function formatDueDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00`);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
