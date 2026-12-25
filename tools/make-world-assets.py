#!/usr/bin/env python3
"""Turn a full-screen street render (Blender world.py) into web files.

  python3 tools/make-world-assets.py <renders folder> <kind>

Reads w-<kind>.png (the picture), w-<kind>-mask1.png (red = the parts that take the accent color)
and w-<kind>.json (where the blank sign sits). Writes assets/3d/w-<kind>.webp, w-<kind>-accent.webp
and w-<kind>.json, then rebuilds assets/3d/scenes.json.
"""
import sys, json, os, glob
import numpy as np
from PIL import Image
src, kind = sys.argv[1], sys.argv[2]; tag = "w-" + kind
out = os.path.join(os.path.dirname(__file__), "..", "assets", "3d")
Image.open(f"{src}/{tag}.png").convert("RGB").save(f"{out}/{tag}.webp", quality=84, method=6)
m = np.asarray(Image.open(f"{src}/{tag}-mask1.png").convert("RGB"))
a = m[..., 0]
Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a]), "RGBA").save(f"{out}/{tag}-accent.webp", quality=50, alpha_quality=80, method=6)
json.dump(json.load(open(f"{src}/{tag}.json")), open(f"{out}/{tag}.json", "w"))
print(tag, sum(os.path.getsize(f"{out}/{f}") for f in os.listdir(out) if f.startswith(tag)) // 1024, "KB")
allj = {os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(f"{out}/*.json")) if not f.endswith("scenes.json")}
json.dump(allj, open(f"{out}/scenes.json", "w"), separators=(",", ":"))
