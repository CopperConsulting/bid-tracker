// Unit tests for the ops-bid parser (src/data/opsBids.ts) and the status
// tables (src/types.ts) — the pure data layer of the Bid Tracker.
// Run: npm test  (tsc compiles src + test, then node --test runs them)
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { parseOpsBid, parseOpsBids } from '../src/data/opsBids'
import {
  OPS_STATUSES,
  SAMPLE_STATUSES,
  BID_STATUSES,
  STATUS_LABELS,
  type BidStatus,
} from '../src/types'

// Compiled tests run from .test-out/test/, so the sample ops fixture is
// two levels up from here: .test-out/test -> .test-out -> repo.
const OPS_FILE = path.resolve(
  __dirname,
  '../../test/sampleOpsBids.json',
)

function validRaw(overrides: Record<string, unknown> = {}) {
  return {
    agency: 'Sample State Procurement Office',
    due: '2027-01-15T10:00:00-06:00',
    file: 'bids/1000000007-lighting/README.md',
    id: '1000000007',
    kind: 'lapac',
    notes: 'test entry',
    status: 'open',
    title: 'Sample LED Aviation Lighting',
    ...overrides,
  }
}

test('parseOpsBid accepts a valid entry and maps it to the Bid shape', () => {
  const bid = parseOpsBid(validRaw())
  assert.ok(bid)
  assert.equal(bid.id, '1000000007')
  assert.equal(bid.title, 'Sample LED Aviation Lighting')
  assert.equal(bid.agency, 'Sample State Procurement Office')
  assert.equal(bid.category, 'lapac')
  assert.equal(bid.dueDate, '2027-01-15')
  assert.equal(bid.status, 'open')
  assert.equal(bid.description, '')
  assert.equal(bid.estimatedValue, undefined)
  assert.equal(bid.sourceFile, 'bids/1000000007-lighting/README.md')
  assert.equal(bid.kind, 'lapac')
})

test('parseOpsBid keeps priority when true, drops it otherwise', () => {
  assert.equal(parseOpsBid(validRaw({ priority: true }))?.priority, true)
  assert.equal(parseOpsBid(validRaw())?.priority, undefined)
})

test('parseOpsBid accepts an empty file (no ops-repo file yet)', () => {
  const bid = parseOpsBid(validRaw({ file: '' }))
  assert.ok(bid)
  assert.equal(bid.sourceFile, undefined)
})

test('parseOpsBid rejects unusable entries instead of repairing them', () => {
  assert.equal(parseOpsBid(null), null)
  assert.equal(parseOpsBid({}), null)
  assert.equal(parseOpsBid(validRaw({ title: '' })), null)
  assert.equal(parseOpsBid(validRaw({ due: 'not-a-date' })), null)
  assert.equal(parseOpsBid(validRaw({ status: 'won' })), null)
  assert.equal(parseOpsBid(validRaw({ agency: 42 })), null)
  assert.equal(parseOpsBid(validRaw({ priority: 'yes' })), null)
})

test('parseOpsBids handles non-arrays and skips bad entries with ids', () => {
  assert.deepEqual(parseOpsBids(null), { bids: [], skipped: 0, skippedIds: [] })
  const parsed = parseOpsBids([validRaw(), validRaw({ id: '' }), null])
  assert.equal(parsed.bids.length, 1)
  assert.equal(parsed.skipped, 2)
  assert.deepEqual(parsed.skippedIds, ['', '(no id)'])
})

test('parseOpsBids parses the sample ops fixture: all entries, none skipped', async () => {
  const raw = JSON.parse(await readFile(OPS_FILE, 'utf8'))
  assert.ok(Array.isArray(raw) && raw.length > 0, 'ops fixture must hold entries')
  const parsed = parseOpsBids(raw)
  assert.equal(parsed.bids.length, raw.length, 'every ops entry must parse')
  assert.equal(parsed.skipped, 0)
  assert.deepEqual(parsed.skippedIds, [])
  // Sorted earliest-due first, as the list screen expects.
  assert.ok(
    parsed.bids.every((b, i, a) => i === 0 || a[i - 1].dueDate <= b.dueDate),
    'parsed bids must be sorted by due date',
  )
  // Key sample bids must be present — guards against a wrong/stale fixture.
  const ids = new Set(parsed.bids.map((b) => b.id))
  assert.ok(ids.has('1000000007'), 'sample lighting bid must be present')
  assert.ok(ids.has('1000000009'), 'sample biosolids bid must be present')
  assert.ok(ids.has('1000000010'), 'sample grass bid must be present')
  // Ops data carries no value/description — the parser must not invent one.
  assert.ok(parsed.bids.every((b) => b.description === ''))
  assert.ok(parsed.bids.every((b) => b.estimatedValue === undefined))
  assert.ok(parsed.bids.every((b) => (OPS_STATUSES as string[]).includes(b.status)))
})

test('status tables: labels cover every status, ops/sample sets are disjoint', () => {
  assert.equal(BID_STATUSES.length, OPS_STATUSES.length + SAMPLE_STATUSES.length)
  assert.ok(BID_STATUSES.every((s) => typeof STATUS_LABELS[s] === 'string' && STATUS_LABELS[s].length > 0))
  assert.ok(
    OPS_STATUSES.every((s) => !(SAMPLE_STATUSES as string[]).includes(s)),
    'ops and sample statuses must not overlap',
  )
  const labels = Object.keys(STATUS_LABELS) as BidStatus[]
  assert.equal(labels.length, BID_STATUSES.length)
})
