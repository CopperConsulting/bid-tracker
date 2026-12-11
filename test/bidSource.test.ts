// Unit tests for the bid loader (src/data/bidSource.ts): sample fallback
// when no feed is configured, live mode when the feed serves the bundled
// SAMPLE ops fixture, and sample fallback when the feed fails. All bid
// IDs, agencies, titles, and dates in the fixture are invented sample
// data — no real bid data is in this repo.
//
// The loader reads EXPO_PUBLIC_BID_FEED_URL once, at module load, so the
// live-mode cases run in a fresh node subprocess with a stubbed global
// fetch — the probe imports the compiled loader after setting the env var.
// Run: npm test
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { SAMPLE_BIDS } from '../src/data/sampleBids'

// Compiled tests run from .test-out/test/: .test-out/test -> .test-out
// -> repo, so the sample ops fixture is two levels up.
const OPS_FILE = path.resolve(__dirname, '../../test/sampleOpsBids.json')
const COMPILED_LOADER = path.resolve(__dirname, '../src/data/bidSource.js')

interface LoadedBids {
  bids: Array<{ id: string }>
  source: string
  sourceLabel: string
  fallbackReason?: string
  skipped?: number
}

/** Run loadBids() in a fresh process with a stubbed fetch. */
function runLoadBidsProbe(mode: 'ok' | 'fail'): LoadedBids {
  const probe = `
    import { readFile } from 'node:fs/promises'
    const [opsFile, probeMode] = process.argv.slice(1)
    const raw = JSON.parse(await readFile(opsFile, 'utf8'))
    process.env.EXPO_PUBLIC_BID_FEED_URL = 'https://feed.example.invalid/bids.json'
    globalThis.fetch = async () =>
      probeMode === 'ok'
        ? { ok: true, status: 200, json: async () => raw }
        : { ok: false, status: 404 }
    const { loadBids } = await import(${JSON.stringify(pathToFileURL(COMPILED_LOADER).href)})
    console.log(JSON.stringify(await loadBids()))
  `
  const out = execFileSync(
    process.execPath,
    ['--input-type=module', '-e', probe, OPS_FILE, mode],
    { encoding: 'utf8', timeout: 15000 },
  )
  return JSON.parse(out) as LoadedBids
}

test('loadBids with no feed configured returns sample mode, never throws', async () => {
  delete process.env.EXPO_PUBLIC_BID_FEED_URL
  const { loadBids } = await import('../src/data/bidSource.js')
  const loaded = await loadBids()
  assert.equal(loaded.source, 'sample')
  assert.equal(loaded.bids, SAMPLE_BIDS)
  assert.equal(loaded.bids.length, 8)
  assert.equal(loaded.sourceLabel, 'bundled sample data')
  assert.match(loaded.fallbackReason ?? '', /EXPO_PUBLIC_BID_FEED_URL is unset/)
})

test('loadBids returns live mode when the feed serves the sample ops fixture', async () => {
  const raw = JSON.parse(await readFile(OPS_FILE, 'utf8'))
  const loaded = runLoadBidsProbe('ok')
  assert.equal(loaded.source, 'live')
  assert.equal(loaded.bids.length, raw.length)
  assert.equal(loaded.skipped, 0)
  assert.equal(loaded.sourceLabel, 'feed.example.invalid')
  const ids = new Set(loaded.bids.map((b) => b.id))
  assert.ok(ids.has('1000000007'), 'sample lighting bid must be present')
  assert.ok(ids.has('1000000009'), 'sample biosolids bid must be present')
})

test('loadBids falls back to sample data when the feed returns 404', () => {
  const loaded = runLoadBidsProbe('fail')
  assert.equal(loaded.source, 'sample')
  assert.equal(loaded.bids.length, 8)
  assert.match(loaded.fallbackReason ?? '', /404/)
})
