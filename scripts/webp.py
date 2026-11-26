#!/usr/bin/env python3
"""png → webp for the paper plates. lossy q82 — these are noise
textures; vp8's soft loss is invisible at blend-mode strengths."""
import sys
from pathlib import Path
from PIL import Image

TEX = Path(__file__).resolve().parent.parent / "public" / "textures"

for png in sorted(TEX.glob("*.png")):
    img = Image.open(png)
    out = png.with_suffix(".webp")
    img.save(out, "WEBP", quality=82, method=6)
    print(f"{out.name}  {out.stat().st_size / 1024:.1f} KB")
    png.unlink()  # the png was only ever the intermediate
