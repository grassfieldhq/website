#!/usr/bin/env python3
"""Turns the pictures tools/shoot.mjs drew (preview/shots/*.png) into dist/img/*.webp."""
from pathlib import Path
from PIL import Image
S = Path(__file__).resolve().parent.parent
for f in sorted((S / "preview/shots").glob("*.png")):
    Image.open(f).save(S / f"dist/img/{f.stem}.webp", quality=84, method=6)
