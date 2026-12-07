// Unit tests for the bundled sample data (src/data/sampleBids.ts).
// Sample bids are fictional by design — these tests pin that contract:
// 8 entries, sample-only statuses, real-looking shape, no live data.
// Run: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { SAMPLE_BIDS, SAMPLE_DATA_NOTICE } from '../src/data/sampleBids'
import { SAMPLE_STATUSES } from '../src/types'

test('sample data notice says the data is fictional', () => {
  assert.match(SAMPLE_DATA_NOTICE, /[Ss]ample/)
  assert.match(SAMPLE_DATA_NOTICE, /fictional/i)
})

test('sample bids: 8 entries, unique SAMPLE- ids, valid shape', () => {
  assert.equal(SAMPLE_BIDS.length, 8)
  const ids = new Set(SAMPLE_BIDS.map((b) => b.id))
  assert.equal(ids.size, 8, 'sample ids must be unique')
  assert.ok(SAMPLE_BIDS.every((b) => b.id.startsWith('SAMPLE-')))
  assert.ok(
    SAMPLE_BIDS.every(
      (b) =>
        b.title &&
        b.agency &&
        b.category &&
        /^\d{4}-\d{2}-\d{2}$/.test(b.dueDate) &&
        typeof b.estimatedValue === 'number' &&
        (b.estimatedValue as number) > 0 &&
        b.description.length > 0,
    ),
    'every sample bid must have a complete display shape',
  )
  assert.ok(
    SAMPLE_BIDS.every((b) => (SAMPLE_STATUSES as string[]).includes(b.status)),
    'sample bids must only use sample pipeline statuses',
  )
})
