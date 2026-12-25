#!/usr/bin/env python3
"""Turn the Blender renders of one scene (shop, bakery, barber, estate) into web files.

  python3 tools/make-3d-assets.py <renders folder> <tag>

Reads <tag>.png (beauty, transparent), <tag>-mask1.png, <tag>-mask2.png and <tag>.json
(made by shop.py, kept in the project files under home-3d/scripts) and writes into assets/3d/:
  <tag>.webp          the picture, with its soft shadow in the alpha channel
  <tag>-<group>.webp    one white mask per recolorable group (alpha = coverage)
  <tag>.json          where the four blank surfaces sit in the picture
"""
import sys, json, os
import numpy as np
from PIL import Image
src, tag = sys.argv[1], sys.argv[2]
out = os.path.join(os.path.dirname(__file__), "..", "assets", "3d")
pic = np.asarray(Image.open(f"{src}/{tag}.png").convert("RGBA")).astype(np.float32)
# The ground shadow leaves a faint haze everywhere. Take it off and fade the picture's
# edges to nothing, so no rectangle shows where the picture ends on the page.
a = pic[..., 3] / 255
floor = float(np.percentile(np.concatenate([a[:6].ravel(), a[-6:].ravel(), a[:, :6].ravel(), a[:, -6:].ravel()]), 90)) + 0.012
a = np.clip((a - floor) / (1 - floor), 0, 1)
h, w = a.shape; m = int(w * 0.05)
ramp = lambda n: np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / m, 0, 1)
soft = a * np.outer(ramp(h), ramp(w)); solid = a > 0.985
pic[..., 3] = np.where(solid, a, soft) * 255
Image.fromarray(pic.astype(np.uint8), "RGBA").save(f"{out}/{tag}.webp", quality=88, method=6)
names = [["accent", "wall", "sign"], ["trim", "plinth", "accent2"]]
for i, group in enumerate(names):
    m = np.asarray(Image.open(f"{src}/{tag}-mask{i + 1}.png").convert("RGB")).astype(np.float32)
    m = np.clip(m / max(m.max(), 1) , 0, 1)
    for c, name in enumerate(group):
        a = (m[..., c] * 255).astype(np.uint8)
        rgba = np.dstack([np.full_like(a, 255)] * 3 + [a])
        Image.fromarray(rgba, "RGBA").save(f"{out}/{tag}-{name}.webp", quality=50, alpha_quality=80, method=6)
json.dump(json.load(open(f"{src}/{tag}.json")), open(f"{out}/{tag}.json", "w"))
print(tag, sum(os.path.getsize(f"{out}/{f}") for f in os.listdir(out) if f.startswith(tag)) // 1024, "KB")

# One index for the website maker: every scene's surfaces in a single small file.
import glob
allj = {os.path.basename(f)[:-5]: json.load(open(f)) for f in sorted(glob.glob(f"{out}/*.json")) if not f.endswith("scenes.json")}
json.dump(allj, open(f"{out}/scenes.json", "w"), separators=(",", ":"))
