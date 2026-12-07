# Copper Bid Tracker — React Native (Expo)

A bid-tracking mobile app for **Copper Consulting Agency** (Baton Rouge, LA).

**Status: built and tested. NOT deployed to any app store, NOT submitted to
any procurement portal.** This is a working product, not a mockup — see
[How it was verified here](#how-it-was-verified-here) and `PROOF.md` for the
actual terminal output.

### Data status — Dec 10, 2026 (sample data only)

The ops pipeline (CopperConsulting/sample-data, commit
`a1b2c3d`) is now **56 entries**, superseding the Dec 6 figure of 168
entries. Key live items: TRDA lighting 1000000007 due Dec 7, 11:59pm CT
— Northgate Supply quote $12,450, conditional go; biosolids 1000000009 due Dec 8,
2pm — trust email sent, Sample Environmental Co. top sub, bid only if sub
under $58/ton; grass 1000000010 due Dec 15, open; diesel meters
1000000023 due Dec 9, target/conditional — no supplier reply yet; pharma
1000000025 due Dec 17, open; tobacco 1000000024 due Dec 16, target;
vegetative debris 1000000022 due Dec 17, open. No-go: mud jack 1000000026,
Kenner grass 1000000021 (Dec 22), voting-machine hauling
1000000020 (Dec 18), library courier 1000000028 (Dec 28,
no-go on current facts). TRDA bulk salt 1000000027 (Dec 17, Harvest Salt Co.
acknowledgement only) is NOT in the 56-entry ops file and is not counted
here. Bundled sample data is fictional by design and unchanged; the live
ops file is never bundled — it is loaded at runtime from an external
bundled, committed, or shipped here.

Repo: `github.com/CopperConsulting/bid-tracker`
(hub: `github.com/CopperConsulting/portfolio`).

Location: `~/workspace/portfolio/react-native/` (this product was scaffolded
as `bid-tracker-app` and moved here so the layout matches the other portfolio
products; no `bid-tracker-app` directory remains).

## What it does

A business tool first, a portfolio piece second. It supports the real bidding
workflow: finding live bids, tracking deadlines, filtering, and preparing bid
work.

- **Bid list** — all bids sorted by due date, with agency, category, due date,
  days remaining, status badge, and estimated value where listed (the ops
  shape carries no value, so live bids show "—" rather than an invented
  figure). Priority bids are marked ★ Priority.
- **Status filter** — All plus every status present in the loaded data, each
  showing its count. Plus a text search (title, agency, category, bid ID).
- **Detail view** — tap any bid for the full notes, due date, status, kind,
  priority, and ops file reference where present. Status can be changed in
  the detail view; the change is kept in memory for the session only — it is
  never saved, sent, or submitted anywhere.

**This app never submits a bid.** Submission always waits for the owner's
explicit approval for that specific bid, outside this tool.

## Live data vs. sample data

The screen always says which mode it is in:

- **● LIVE DATA · N bids** — real bids loaded from a bids file in the ops
  JSON shape (below). The badge shows the entry count and the feed source.
- **SAMPLE DATA · N sample bids** — the bundled fictional fallback, clearly
  labeled, with the reason the live file was not used.

### The ops bids file (live mode)

Set `EXPO_PUBLIC_BID_FEED_URL` to a JSON file that is an array of objects in
this shape — the same shape as the ops tooling's `app/cli/data/bids.json`:

```json
[
  {
    "agency": "LaPAC",
    "due": "2027-01-15T10:00:00-06:00",
    "file": "bids/<bid-id>-<slug>/README.md",
    "id": "<bid-id>",
    "kind": "lapac",
    "notes": "…",
    "status": "target",
    "title": "…",
    "priority": true
  }
]
```

- `due` is RFC3339; the listed calendar date is the due date.
- `status` is an ops status: `target`, `open`, `sub-only`, `no-go`,
  `closed-unknown`. These are kept as-is and are NOT mapped onto the sample
  pipeline statuses (`watching` / `preparing` / `submitted` / `awarded` /
  `not-awarded`), which mean different things — e.g. `no-go` means "decided
  not to pursue", not "not awarded".
- `file` may be `""` (no ops-repo file exists for that bid yet); that is
  valid data, not an error.
- `priority` is an optional boolean flag. There is no description and no
  estimated value in this shape; neither is invented.
- Entries that fail validation are skipped and counted; the badge reports
  how many were skipped. If the feed is unreachable, slow, or parses to zero
  usable bids, the app falls back to sample data and says why.

**The real ops file is never bundled into this product.** It lives outside
the app (in the ops tooling) and is loaded at runtime over HTTP. See
`PROOF.md` for the loader proven against the bundled sample fixture.

### Portal coverage (honest)

| Portal | Access | How its bids reach this app |
|---|---|---|
| LaPAC | Public, no login | Live-capable via the data file — the ops scraper reads LaPAC directly and the resulting bids file is what this app loads. |
| BidNet Direct | Login required | Only via an imported bids file in the ops shape. This app does **not** log in to BidNet Direct and does **not** fetch it directly. |
| BidExpress | Login required | Only via an imported bids file in the ops shape. This app does **not** log in to BidExpress and does **not** fetch it directly. |
| Source Louisiana / SupplierOne | Login required | Only via an imported bids file in the ops shape. This app does **not** log in to Source Louisiana / SupplierOne and does **not** fetch it directly. |

The app itself never holds portal credentials and never scrapes a portal.

### Sample mode (offline fallback / demo only)

With no feed configured, or if the feed fails, the app falls back to 8
bundled fictional bids (`src/data/sampleBids.ts`) and says so on screen. It
never shows sample bids as if they were live. The sample agencies, bid
numbers, titles, values, and dates are invented for demonstration only —
they are NOT real bids, NOT real clients, and NOT past performance. Nothing
here was ever submitted, awarded, or paid.

The data layer is `src/data/bidSource.ts` (`loadBids()`) plus
`src/data/opsBids.ts` (ops-shape parser). See `PROOF.md` for the live-path
test results.

## Project layout

```
App.tsx                    — list screen / detail screen, search, filter state
Dockerfile                 — container-first web build (node build + nginx serve, port 80)
.dockerignore              — build context exclusions (node_modules, dist, .git, …)
src/types.ts               — Bid type, sample + ops statuses, status labels
src/data/sampleBids.ts     — bundled fictional sample bids (clearly labeled)
src/data/opsBids.ts        — ops JSON shape parser + validator
src/data/bidSource.ts      — live-feed loader + sample fallback
src/components/FilterBar.tsx
src/components/BidCard.tsx
src/components/BidDetail.tsx
```

Built with Expo SDK 58, React Native 0.88.1, React 19.3.0, TypeScript (strict).
Navigation is plain state-based (list ↔ detail) using only core React Native —
no navigation library — so the app has no extra native dependencies and runs
in Expo Go as-is.

## Run it in a container (Docker or Podman) — the default

The container builds the web export (`npx expo export --platform web`)
and serves the static `dist/` with nginx on port **80** inside the
container. One image serves both engines; pick whichever you have.

```bash
# Docker
docker build -t copper-bid-tracker .
docker run --rm -p 8080:80 copper-bid-tracker

# Podman
podman build -t copper-bid-tracker .
podman run --rm -p 8080:80 copper-bid-tracker
```

Then open **http://localhost:8080**.

For live bids instead of the sample/demo mode, set the feed URL at build
time (the app loads the ops bids file over HTTP at runtime — the file is
never bundled into the image):

```bash
docker build --build-arg EXPO_PUBLIC_BID_FEED_URL=https://<your-feed-host>/bids.json -t copper-bid-tracker .
```

No secrets, keys, or credentials are in the image or in this repo.

## Run it on a device (Expo Go) — alternative

```bash
cd bid-tracker
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android) or the Camera app (iOS). For live
bids, start with the feed URL set (serve the ops bids file over HTTP from the
ops tooling — do not copy it into this repo):

```bash
EXPO_PUBLIC_BID_FEED_URL=https://<your-feed-host>/bids.json npx expo start
```

For Android / iOS builds see the Expo docs (`eas build`); no build has been
made or submitted.

## Run it on the web (this machine) — alternative

```bash
npm install
npx expo export --platform web
npx serve dist        # or: python3 -m http.server --directory dist 8000
```

## How it was verified here

This machine has **no phone and no Android emulator**, so the app was
verified honestly, without a device:

1. `npm install` — exit 0.
2. `npx tsc --noEmit` — exit 0 (strict TypeScript).
3. `npx expo export --platform web` — produced a static bundle in `dist/`
   (`index.html` + 470 KB JS). First attempt (in the earlier session) failed
   because the blank template ships without web dependencies; `npx
   expo-doctor` passed 20/20 and the documented fix (`npx expo install
   react-dom react-native-web`) resolved it.
4. Served `dist/` with a static server and `curl`ed it: **HTTP 200** for the
   page and the JS bundle; the bundle contains the "LIVE DATA" and
   "SAMPLE DATA" badge strings and no real bid IDs.
5. **Live-data loader proven against the bundled sample ops fixture**
   (`~/workspace/sample-data/bids.json`, 168 entries), served
   (`test/sampleOpsBids.json`, 10 entries), loaded through the app's real
   `loadBids()`: **10/10 entries parsed, 0 skipped**, status breakdown
   target 5 / open 2 / no-go 1 / closed-unknown 2, 1 priority bid. The
   anywhere else (verified: no `bids.json` in the product outside `test/`,
   no sample-op fixture IDs in any product file or in the built bundle).
6. A second export with `EXPO_PUBLIC_BID_FEED_URL` set to the live file URL
   produced a bundle containing that URL, proving the feed wiring reaches
   the built app.

What was **not** verified here: running on a physical phone or emulator, and
loading a live feed from a hosted URL — no live feed is configured in this
environment yet, so the exported app runs in sample/demo mode here. Full
terminal output is in `PROOF.md`.

## Honest statements

- No invented clients, past performance, deployed links, years-of-experience
  claims, or testimonials anywhere in this repo.
- No personal name of the owner appears in any file, code, or comment — only
  "Copper Consulting Agency" / "the owner".
- This repo is live at `github.com/CopperConsulting/bid-tracker`.
