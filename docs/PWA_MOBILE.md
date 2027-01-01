# Freelo Chess — mobile PWA (phase 1)

**Status:** PWA install foundation implemented in the `feat/freelo-chess-pwa` branch. Hosting is **not** complete. Branded icon source and browser wiring are integrated. The normal website remains available.

## What works in this slice

- The website's visible name, tab title, and home-screen name are **Freelo Chess**; the Git repository and existing application internals are unchanged.
- `/manifest.webmanifest` defines the root launch URL, same-origin scope and standalone display.
- `/icons/icon-192.png`, `/icons/icon-512.png`, and `/icons/apple-touch-icon.png` supply installable raster image sizes.
- A root-scoped `/sw.js` handles **navigation requests only**: network first, a static explanation when the connection fails. API calls, PGN, user data, HTML pages, chess analysis, JS, and CSS **are never placed into the service-worker cache**.
- The `/offline.html` page explains that the online backend is required.
- Explicit FastAPI endpoints and `/icons` static serving preserve all existing frontend routes.
- Existing Stockfish analysis remains on the **server**. There is no local Android Stockfish engine in this version.

### Freelo Chess identity and icon assets

The exact user-approved knight-and-magnifying-glass artwork lives in `static/icons/freelo-mark.svg`. Browser tabs use an SVG favicon plus 32px PNG fallback, and the root `/favicon.ico` route serves a Windows-compatible ICO. Both desktop and mobile headers show this mark instead of the old chess glyph.

Installable icon assets are generated from that source SVG by `scripts/build-pwa-icons.py`. These files are checked into the feature branch (so the deployed site **does not require** image conversion at runtime):

| Asset | Size | Usage |
| --- | --- | --- |
| `icon-192.png` | 192 × 192 | PWA install |
| `icon-512.png` | 512 × 512 | PWA install |
| `icon-maskable-512.png` | 512 × 512 | Android safe-area maskable |
| `apple-touch-icon.png` | 180 × 180 | iOS install |
| `favicon-32.png` | 32 × 32 | Browser tab fallback |
| `favicon.ico` | Windows multi-size | Edge and older browser favicon |
| `freelo-mark.svg` | vector | Source of truth / browser favicon / header |

To regenerate the image assets locally (only necessary when changing the SVG):

```powershell
python -m pip install Pillow CairoSVG
python scripts/build-pwa-icons.py
```

**Microsoft Edge is supported:** open the app over `http://127.0.0.1:8000` on the development PC, refresh with Ctrl+Shift+R, and use the **... → Apps → Install this site as an app** menu. Check `edge://apps` if a previously installed version shows an outdated icon. Uninstall and reinstall a local test app if Windows has retained the old placeholder; your website/game data is not deleted from Git by doing so.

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
