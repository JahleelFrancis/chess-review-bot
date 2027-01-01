#!/usr/bin/env python3
"""Render the user-approved Freelo Chess SVG to real PNG/ICO PWA assets.

Only affects static/icons/. Run from any cwd:
  python -m pip install pillow cairosvg
  python scripts/build-pwa-icons.py

Generated files are committed to Git so end users and servers need no runtime
image-conversion packages. This is an asset build tool, NOT a backend dependency.
"""
from __future__ import annotations

import io
from pathlib import Path

import cairosvg
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ICONS = ROOT / "static" / "icons"
SOURCE = ICONS / "freelo-mark.svg"


def rasterize_svg() -> Image.Image:
    if not SOURCE.is_file():
        raise FileNotFoundError(f"Missing original branding SVG: {SOURCE}")
    png = cairosvg.svg2png(bytestring=SOURCE.read_bytes(), output_width=1024, output_height=1024)
    image = Image.open(io.BytesIO(png)).convert("RGBA")
    if image.size != (1024, 1024):
        raise ValueError("Unexpected branding source dimensions")
    return image


def main() -> None:
    base = rasterize_svg()
    for size, name in ((192, "icon-192.png"), (512, "icon-512.png"),
                       (180, "apple-touch-icon.png"), (32, "favicon-32.png")):
        base.resize((size, size), Image.Resampling.LANCZOS).save(ICONS / name, optimize=True)

    # Android masks full-bleed icons into circles or squircles. Use a dedicated
    # maskable asset whose actual logo stays well inside the center safe zone.
    maskable = Image.new("RGBA", (512, 512), "#171a20")
    inset = base.resize((328, 328), Image.Resampling.LANCZOS)
    maskable.alpha_composite(inset, (92, 92))
    maskable.convert("RGB").save(ICONS / "icon-maskable-512.png", optimize=True)

    # Edge/Chrome and Windows can ask for /favicon.ico separately.
    base.resize((64, 64), Image.Resampling.LANCZOS).save(
        ICONS / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32), (48, 48)]
    )
    for name in ("icon-192.png", "icon-512.png", "apple-touch-icon.png",
                 "favicon-32.png", "favicon.ico", "icon-maskable-512.png"):
        print(f"Generated {ICONS / name}")


if __name__ == "__main__":
    main()
