# PROOF — Copper Bid Tracker (React Native / Expo) — sample-data scrub

Scrubbed and re-verified **Wed Dec 10, 2026** (CST) on this machine.
Environment: Node **v24.22.1**, npm **10.9.4**, Expo SDK **58** (`expo ~58.1.1`,
`react-native 0.88.1`, `react 19.3.0`, `typescript ~6.0.3`).

This machine has **no phone and no Android emulator**. Verification is by
web export + typecheck + served-bundle `curl`, plus a direct exercise of the
live-data code path against the bundled sample fixture. Nothing below is
faked; every failure encountered is recorded with its fix.

## What changed in this scrub (Dec 10, 2026)

The Dec 7 pipeline summary (real bid IDs, supplier quotes, and internal
notes) was removed from `README.md` and replaced with a generic
sample-data-only statement. `PROOF.md` was rewritten: the Dec 6 live-run
sections that quoted real bid IDs, titles, and dates are gone. The loader
and parser tests no longer read any real ops file — they now read the
bundled sample fixture `test/sampleOpsBids.json` (10 invented entries:
fake IDs `1000000001`–`1000000010`, invented agencies, titles, and due
dates in January–February 2027). Two doc-example dates in `README.md`
and the `src/data/opsBids.ts` header comment were moved to the same
invented January 2027 frame. The app code is otherwise unchanged: the
bundled sample bids in `src/data/sampleBids.ts` were already fictional.
No real bid ID, supplier/buyer name, price, date, or internal note
remains in this repo (verified by grep in §5).

## 1. `npm install` + typecheck — PASS

```
$ npm install

up to date in 864ms
EXIT: 0

$ npx tsc --noEmit
EXIT: 0
```

(`npx tsc --noEmit` was re-run after every code change below, exit 0 each
time. The full `npm test` command also ends with `tsc --noEmit`; see §4.)

## 2. `npx expo export --platform web` — PASS

```
$ npx expo export --platform web
› web bundles (1):
_expo/static/js/web/index-57ace6c12341fa0eeeb9a39c7cc7d7eb.js (470KB)
› Files (2):
index.html (1.2KB)
metadata.json (49B)

Exported: dist
EXPORT EXIT: 0
```

## 3. Serve the bundle + curl — PASS (HTTP 200)

Served `dist/` with `python3 -m http.server 8792` and curled it:

```
$ curl -sI http://127.0.0.1:8792/
page: 200

bundle HTTP 200, 470398 bytes
LIVE DATA occurrences: 1
SAMPLE DATA occurrences: 1
```

The bundle contains the "LIVE DATA" and "SAMPLE DATA" badge strings and no
sample-fixture bid IDs (`grep -c "1000000006"` on the bundle = 0;
`grep -c "100000000"` on the bundle = 0). The server was stopped after
the check (port 8792 free).

## 4. Loader + parser proven against the SAMPLE ops fixture — PASS (10/10)

Command: `npm test`
(`rm -rf .test-out && tsc -p tsconfig.test.json && node --test .test-out/test/*.test.js && tsc --noEmit`)

```
> copper-bid-tracker@1.0.0 test
> rm -rf .test-out && tsc -p tsconfig.test.json && node --test .test-out/test/*.test.js && tsc --noEmit

✔ loadBids with no feed configured returns sample mode, never throws (6.781201ms)
✔ loadBids returns live mode when the feed serves the sample ops fixture (208.790904ms)
✔ loadBids falls back to sample data when the feed returns 404 (94.409911ms)
✔ parseOpsBid accepts a valid entry and maps it to the Bid shape (1.788415ms)
✔ parseOpsBid keeps priority when true, drops it otherwise (0.365209ms)
✔ parseOpsBid accepts an empty file (no ops-repo file yet) (0.195854ms)
✔ parseOpsBid rejects unusable entries instead of repairing them (0.185168ms)
✔ parseOpsBids handles non-arrays and skips bad entries with ids (2.150038ms)
✔ parseOpsBids parses the sample ops fixture: all entries, none skipped (29.596665ms)
✔ status tables: labels cover every status, ops/sample sets are disjoint (0.658229ms)
✔ sample data notice says the data is fictional (1.280002ms)
✔ sample bids: 8 entries, unique SAMPLE- ids, valid shape (0.524808ms)
ℹ tests 12
ℹ suites 0
ℹ pass 12
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 608.835592
```

Exit code: 0. The app's real loader (`src/data/bidSource.ts` +
`src/data/opsBids.ts`, compiled with `tsc` and exercised from Node) was
run against the bundled sample fixture `test/sampleOpsBids.json`
(10 entries) with a direct probe:

```
count=10 skipped=0
byStatus={"closed-unknown":2,"target":5,"open":2,"no-go":1}
priorityCount=1
first: id=1000000006 dueDate=2027-01-12 status=closed-unknown kind=supplies-resell sourceFile=bids/1000000006-salt/README.md estimatedValue=undefined
last:  id=1000000008 dueDate=2027-02-10
```

The fixture also exercises the empty-`file` case (one entry has
`"file": ""`, which is valid data — `sourceFile` is simply left unset)
and one `priority: true` entry. The `parseOpsBids` test asserts the
parsed list is sorted earliest-due first, as the list screen expects.

## 5. Sample fixture NOT bundled into the product — PASS

- `find . -name "bids.json"` in the product (excluding `node_modules/`,
  `.git/`, `dist/`): **0 files** outside `test/` — the only bids file in
  the repo is the test fixture `test/sampleOpsBids.json` itself.
- Grep for the scrub pattern set — real bid-number formats, supplier and
  buyer names, and the business phone number — across all product source,
  README, PROOF, tests, and `dist/`: **no matches**.
- The loader tests read the fixture from the repo's own `test/`
  directory; no copy of any bids file was made into the product.

## 6. Hard-rule checks — PASS

- Personal-name grep over all project source (excluding `node_modules/`,
  `.git/`, `dist/`): **no matches** for the owner's first or last name.
- `git remote -v`: `origin https://github.com/CopperConsulting/bid-tracker.git`
  — the scrub commit is pushed to `main` (verified by read-back; see the
  scrub report for the head SHA).
- Layout: the app lives at `~/workspace/portfolio/react-native/`; no path
  in README.md or PROOF.md references the old scaffold directory.

## 7. Dec 6 sweep — Ollama audit + container-first — carried forward (unchanged)

### 7a. Ollama audit — NONE

Grep over the whole tree (excluding `node_modules/`, `dist/`, `.git/`)
for `ollama`, `11434`, `localhost`: **0 matches**. This repo has no AI
at all — no AI backend, no model call, no local-model default. Rule 1
required no change.

### 7b. Container-first — Dockerfile unchanged, image NOT build-verified

`Dockerfile` (multi-stage: `node:20-alpine` builds
`npx expo export --platform web`; `nginx:alpine` serves the static
`dist/` on port **80**; optional `EXPO_PUBLIC_BID_FEED_URL` build arg
bakes a live feed URL into the export, sample/demo mode when unset)
plus `.dockerignore` are unchanged by this scrub. README still documents
the container path first (`docker build/run` and `podman build/run`,
`-p 8080:80`, http://localhost:8080) with the native Expo Go / local web
flows as alternatives. No secrets, keys, or credentials in any file or
the image. No `compose.yaml` — single static web export.

Verification on this machine: `npm install` exit 0, `npx tsc --noEmit`
exit 0, `npx expo export --platform web` exit 0 (same 470 KB bundle,
hash `index-57ace6c12341fa0eeeb9a39c7cc7d7eb.js` as the earlier verified
export). The container image itself is **NOT build-verified**: `which
docker podman` finds **no container engine on this machine**, and no
engine was installed. Do not claim the image builds until it is built
on a machine with Docker or Podman.

## What was NOT verified here

- Running on a physical phone or Android emulator (none exists in this
  environment).
- Loading a live feed from a hosted URL — no live feed is configured in this
  environment, so the exported app runs in sample/demo mode here. The loader
  is proven against the bundled 10-entry sample fixture (section 4);
  serving a bids file from a host and setting `EXPO_PUBLIC_BID_FEED_URL`
  to it is the remaining deployment step, not a done step.
- No app-store build (`eas build`) has been made or submitted.
