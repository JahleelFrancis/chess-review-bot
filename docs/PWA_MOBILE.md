# Freelo Chess — mobile PWA (phase 1)

**Status:** PWA install foundation implemented in the `feat/freelo-chess-pwa` branch. Hosting and final branded icon integration are **not** complete. The normal website remains available.

## What works in this slice

- The website's visible name, tab title, and home-screen name are **Freelo Chess**; the Git repository and existing application internals are unchanged.
- `/manifest.webmanifest` defines the root launch URL, same-origin scope and standalone display.
- `/icons/icon-192.png`, `/icons/icon-512.png`, and `/icons/apple-touch-icon.png` supply installable raster image sizes.
- A root-scoped `/sw.js` handles **navigation requests only**: network first, a static explanation when the connection fails. API calls, PGN, user data, HTML pages, chess analysis, JS, and CSS **are never placed into the service-worker cache**.
- The `/offline.html` page explains that the online backend is required.
- Explicit FastAPI endpoints and `/icons` static serving preserve all existing frontend routes.
- Existing Stockfish analysis remains on the **server**. There is no local Android Stockfish engine in this version.

### Temporary icons — replace before public release

The two selected designs were shared visually in the conversation, but **the original PNG/SVG source bytes were not available to the code workspace**. For reliable install testing, this PR includes **temporary dark “FC” monogram placeholders**. They are **not** reproductions of the chosen designs.

When the exact original images are available as downloadable source files, replace the temporary files (without changing the manifest URLs):

| File | Required dimensions | Purpose |
| --- | --- | --- |
| `static/icons/icon-192.png` | 192 × 192 | Chromium install icon |
| `static/icons/icon-512.png` | 512 × 512 | Chromium high-resolution and maskable icon |
| `static/icons/apple-touch-icon.png` | 180 × 180 | Apple home-screen icon |

For maskable rendering, keep essential artwork within the center **80%-diameter circle** of the full-bleed icon. Validate the result in Chrome DevTools → Application → Manifest. Before a public release, confirm image provenance and redistribution rights.

## Run locally on Windows

The existing project setup and Stockfish binary path have **not changed**:

```powershell
python -m uvicorn backend.main:app --reload
```

On the **same PC** visit `http://127.0.0.1:8000`. Browsers treat localhost/127.0.0.1 as trusted for PWA development.

Check the manifest and service worker in Chrome DevTools → Application:

- Manifest: `name=Freelo Chess`, `display=standalone`, icons 192/512.
- Service Workers: `/sw.js` is registered with scope `/`.
- Cache Storage: only `freelo-chess-offline-v1` containing `/offline.html`.
- Network tab: normal game/API responses are **not served from a service-worker cache**.

With Node installed:

```powershell
node --test tests/v2/12-pwa-contract.test.cjs
```

With FastAPI/httpx/python-chess installed:

```powershell
python scripts/pwa-api-smoke.py
```

Also rerun the existing chess regression harness:

```powershell
node scripts/v2/run-fast.cjs
```

### On an Android phone

A normal `http://192.168.x.x:8000` LAN URL **is not a secure origin** and will not reliably offer PWA installation. A real phone requires the application to be served through **HTTPS** (or a properly secured development origin). An internet-accessible **FastAPI + Linux Stockfish** deployment is planned separately and has **not been set up here**.

Once hosted over HTTPS, open the site in Chrome for Android and select **Install app** / **Add to Home screen**, depending on the browser. It launches in a standalone window while the normal website remains usable. The app still needs internet access and a reachable backend to load archives and analyze games.

On iPhone, open the HTTPS website in Safari and select **Add to Home Screen** from the Share menu.

## Future milestones

1. Replace all three temporary PNGs with the user-approved Freelo Chess artwork, including checking a maskable crop on Android.
2. Validate board sizing, tap targets, viewport-safe areas, back navigation, and the Explain/Got it workflow on a physical phone.
3. Deploy FastAPI behind HTTPS and provide a Linux-compatible Stockfish engine. Make the engine executable path configurable rather than relying on the current Windows `.exe` path.
4. Add abuse controls before exposing compute-heavy `/api/analyze` to the public: request limits, timeouts, concurrency bounds, and clear errors.
5. Complete privacy disclosures, source/license obligations for Stockfish and other dependencies, and any Google Play requirements **before** a public listing.
6. Later: Android packaging (e.g., Trusted Web Activity) or offline Stockfish through a separate mobile-compatible engine architecture.

This is an **online-first app installation foundation**, not a published Android package, server deployment, or full offline chess analyzer.
