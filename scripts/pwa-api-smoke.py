#!/usr/bin/env python3
"""FastAPI PWA route smoke test; runs without starting Stockfish or making API calls."""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from fastapi.testclient import TestClient
from backend.main import app


def main() -> None:
    with TestClient(app) as client:
        routes = {
            "/": "text/html",
            "/manifest.webmanifest": "application/manifest+json",
            "/sw.js": "application/javascript",
            "/pwa.js": "application/javascript",
            "/offline.html": "text/html",
            "/icons/icon-192.png": "image/png",
            "/icons/icon-512.png": "image/png",
            "/icons/apple-touch-icon.png": "image/png",
            "/icons/icon-maskable-512.png": "image/png",
            "/icons/freelo-mark.svg": "image/svg+xml",
            "/icons/favicon-32.png": "image/png",
            "/favicon.ico": "image/x-icon",
        }
        for url, content_type in routes.items():
            resp = client.get(url)
            assert resp.status_code == 200, (url, resp.status_code, resp.text[:200])
            assert resp.headers["content-type"].startswith(content_type), (
                url, resp.headers["content-type"]
            )
            print(f"PASS {url}: {content_type}")

        manifest = client.get("/manifest.webmanifest").json()
        assert manifest["name"] == "Freelo Chess"
        assert manifest["start_url"] == "/"
        assert manifest["display"] == "standalone"
        assert "no-cache" in client.get("/sw.js").headers["cache-control"]

        # The preexisting single-page app routes remain available.
        page = client.get("/exampleplayer/games")
        assert page.status_code == 200
        assert "Freelo Chess" in page.text

        # A missing API endpoint stays an API 404; no HTML fallback.
        unknown = client.get("/api/does-not-exist")
        assert unknown.status_code == 404
        assert "text/html" not in unknown.headers.get("content-type", "")

    print("PASS: PWA routes, SPA fallback, and API segregation")


if __name__ == "__main__":
    main()
