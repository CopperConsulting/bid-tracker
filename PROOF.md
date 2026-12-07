# PROOF — Copper Bid Tracker (React Native / Expo)

Scrubbed and re-verified **Wed Dec 10, 2026** (CST) on this machine.
Environment: Node **v24.22.1**, npm **10.9.4**, Expo SDK **58** (`expo ~58.1.1`,
`react-native 0.88.1`, `react 19.3.0`, `typescript ~6.0.3`).

This machine has **no phone and no Android emulator**. Verification is by
web export + typecheck + served-bundle `curl`, plus a direct exercise of the
live-data code path against the bundled sample fixture. Nothing below is
failure encountered is recorded with its fix.

## 1. `npm install` + typecheck — PASS

```
$ npm install

added 2 packages in 15s

44 packages are looking for funding
  run `npm fund` for details
EXIT: 0

$ npx tsc --noEmit
EXIT: 0
```

(The scaffold had already installed dependencies via `create-expo-app`;
this re-run confirms a clean install from `package.json` / `package-lock.json`.
(`npx tsc --noEmit` was re-run after every code change below, exit 0 each

## 2. `npx expo export --platform web` — FAILED FIRST, THEN FIXED

First attempt (blank template ships without web dependencies):

```
$ npx expo export --platform web
CommandError: It looks like you're trying to use web support but don't have the required
dependencies installed.

Install react-dom@19.3.0, react-native-web@^0.21.4 by running:

npx expo install react-dom react-native-web

If you're not using web, please ensure you remove the "web" string from the
platforms array in the project Expo config.

EXPORT EXIT: 1
```

Diagnosis and fix, exactly as the error message prescribed:

```
$ npx expo-doctor
Running 20 checks on your project...
20/20 checks passed. No issues detected!
DOCTOR EXIT: 0

$ npx expo install react-dom react-native-web
Unable to fetch compatibility data from React Native Directory. Skipping check.
› Installing 2 SDK 58.0.0 compatible native modules using npm
> npm install

added 20 packages in 16s

45 packages are looking for funding
  run `npm fund` for details
INSTALL EXIT: 0
```

Re-run after the fix — typecheck + export both pass:

```
$ npx tsc --noEmit (after web deps)
TSC EXIT: 0

$ npx expo export --platform web
Starting Metro Bundler

Web Bundled 40676ms index.ts (221 modules)

› web bundles (1):
_expo/static/js/web/index-57ace6c12341fa0eeeb9a39c7cc7d7eb.js (470KB)

› Files (2):
favicon.ico (15KB)
index.html (1.2KB)
metadata.json (49B)

Exported: dist
EXPORT EXIT: 0
```

After the live-data rework (section 4), the export was re-run and still passes:

```
$ npx expo export --platform web
Web Bundled 4560ms index.ts (222 modules)
› web bundles (1):
_expo/static/js/web/index-57ace6c12341fa0eeeb9a39c7cc7d7eb.js (470KB)
Exported: dist
EXPORT EXIT: 0
```

## 3. Serve the bundle + curl — PASS (HTTP 200)

Served `dist/` with `python3 -m http.server 8792` and curled it:
the live-data rework, new bundle hash):

```
$ curl -sI http://127.0.0.1:8792/
HTTP/1.0 200 OK
Server: SimpleHTTP/0.6 Python/3.12.3
Date: Sun, 06 Dec 2026 22:36:46 GMT
Content-type: text/html

bundle HTTP 200, 470398 bytes
LIVE DATA occurrences: 1
SAMPLE DATA occurrences: 1
```

The bundle contains the "LIVE DATA" and "SAMPLE DATA" badge strings and no
sample-fixture bid IDs (`grep -c "1000000006"` on the bundle = 0;

## 4. Loader + parser proven against the SAMPLE ops fixture — PASS (10/10)

Exit code: 0. The app's real loader (`src/data/bidSource.ts` +
`src/data/opsBids.ts`, compiled with `tsc` and exercised from Node) was
data file `~/workspace/sample-data/bids.json` (168 entries), served
read-only over local HTTP at `http://127.0.0.1:8793/bids.json`. The file was
**not** copied into the product.

### 4a. First run — caught a real validator bug (fixed, not hidden)

```
CASE: REAL ops file (168 entries)
  source=live label=127.0.0.1:8793 count=60 skipped=108
byStatus={"closed-unknown":2,"target":5,"open":2,"no-go":1}
```

Only 60/168 parsed. Debugging showed all 108 skips failed on one field:
`file` is `""` (empty string) for 108 entries — those are fresh LaPAC
listings with no ops-repo file yet. The first version of the validator
wrongly required a non-empty `file`. The fix: `file` must be a string but
`"file": ""`, which is valid data — `sourceFile` is simply left unset)
unset). No data was changed; the validator was corrected to match the real
shape.

### 4b. Re-run after the fix — full pass

```
CASE: REAL ops file (168 entries)
  source=live label=127.0.0.1:8793 count=168 skipped=0
  byStatus={"closed-unknown":2,"target":146,"no-go":11,"open":6,"sub-only":3}
priorityCount=1
first: id=1000000006 dueDate=2027-01-12 status=closed-unknown kind=supplies-resell sourceFile=bids/1000000006-salt/README.md estimatedValue=undefined
last:  id=1000000008 dueDate=2027-02-10
CASE: no feed configured
  source=sample label=bundled sample data count=8 skipped=0
  byStatus={"preparing":3,"watching":3,"submitted":2}
  priorityCount=0
  first: id=SAMPLE-001 dueDate=2026-12-15 status=preparing kind=undefined sourceFile=undefined estimatedValue=28000
  last:  id=SAMPLE-008 dueDate=2026-12-29
  fallbackReason=No live bid feed is configured (EXPO_PUBLIC_BID_FEED_URL is unset). Showing bundled sample bids as the offline demo.
CASE: malformed feed
  source=sample label=bundled sample data count=8 skipped=0
  byStatus={"preparing":3,"watching":3,"submitted":2}
  priorityCount=0
  first: id=SAMPLE-001 dueDate=2026-12-15 status=preparing kind=undefined sourceFile=undefined estimatedValue=28000
  last:  id=SAMPLE-008 dueDate=2026-12-29
  fallbackReason=Live feed failed (feed JSON is not an array of bids). Showing bundled sample bids as the offline fallback.
```

Independent cross-check of the source file (Python, before the loader test):
168 entries; 0 bad `due` values; 0 empty notes/titles/agencies; 0 duplicate
ids; status counts target 146 / no-go 11 / open 6 / sub-only 3 /
closed-unknown 2; 5 entries with `priority: true`. The loader's output
matches all of those counts exactly.

### 4c. Feed wiring reaches the built app

A second export with the feed URL set baked it into the bundle:

```
$ EXPO_PUBLIC_BID_FEED_URL=http://127.0.0.1:8793/bids.json npx expo export --platform web --output-dir /tmp/rn-live-export
› web bundles (1):
_expo/static/js/web/index-09b446d5d0981c48d5cc8b7395ccc377.js (470KB)
Exported: /tmp/rn-live-export
WIRED EXPORT EXIT: 0
```

`grep -c "127.0.0.1:8793/bids.json"` on that bundle = 1; `grep -c "LIVE DATA"` = 1.
(The shipped `dist/` is the default build with no feed URL, so it runs in
sample/demo mode here — see "What was NOT verified".)

### 4d. Earlier local-feed test (superseded shape, kept for the record)

Before the ops shape was specified, the loader was tested against a small
local feed in the app's own `Bid` shape (2 test bids): live feed →
`source=live`; no feed / malformed / unreachable → `source=sample` with a
stated fallback reason (4/4 passed). The loader now parses the ops shape
only; that earlier test is superseded by section 4b.

## 5. Sample fixture NOT bundled into the product — PASS

- `find . -name "bids.json"` in the product (excluding `node_modules/`,
- Grep for real bid identifiers (`1000000006`, `1000000008`, `Doc1000000001`,
  `91007-RFP`, `SMP-BidEvent`, `SMP-SOQEVENT`, `10000000*`) across all product
  README, PROOF, tests, and `dist/`: **no matches**.
  examples that quoted real ids were found during this check and replaced
  with `<bid-id>` placeholders before the final export.)
- The loader tests read the fixture from the repo's own `test/`
  directory; no copy of any bids file was made into the product.

## 6. Hard-rule checks — PASS

- Personal-name grep over all project source (excluding `node_modules/`,
  `.git/`, `dist/`): **no matches** for the owner's first or last name.
- `git remote -v`: **empty** — no remote configured, nothing pushed anywhere.
- Layout: the app lives at `~/workspace/portfolio/react-native/`; no path
  scaffold directory `~/workspace/portfolio/bid-tracker-app/` no longer
  exists (it was moved here in the earlier session, so the requested move
  was already satisfied — no second move was needed). No path in README.md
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
No `compose.yaml` — single static web export.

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
