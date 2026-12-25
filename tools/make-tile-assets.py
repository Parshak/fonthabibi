#!/usr/bin/env python3
"""Turn the Blender renders of the front page tile objects (tiles.py) into four sprite sheets.

  python3 tools/make-tile-assets.py <renders folder>

Writes assets/3d/tiles.webp (4 x 2 objects, soft shadow in the alpha channel) and
tiles-accent.webp, tiles-accent2.webp, tiles-trim.webp (white, alpha = where that color goes).
"""
import sys, os
import numpy as np
from PIL import Image
src = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), "..", "assets", "3d")
names = ["website", "cv", "word", "slides", "card", "flyer", "menu", "ai"]
W, H = 480, 390
sheet = Image.new("RGBA", (W * 4, H * 2), (0, 0, 0, 0)); masks = [Image.new("L", (W * 4, H * 2), 0) for _ in range(3)]
for i, n in enumerate(names):
    pic = np.asarray(Image.open(f"{src}/tile-{n}.png").convert("RGBA")).astype(np.float32)
    a = pic[..., 3] / 255
    floor = float(np.percentile(np.concatenate([a[:4].ravel(), a[-4:].ravel(), a[:, :4].ravel(), a[:, -4:].ravel()]), 90)) + 0.012
    a2 = np.clip((a - floor) / (1 - floor), 0, 1); h, w = a.shape; m = int(w * 0.06)
    ramp = lambda k: np.clip(np.minimum(np.arange(k), np.arange(k)[::-1]) / m, 0, 1)
    pic[..., 3] = np.where(a2 > 0.985, a2, a2 * np.outer(ramp(h), ramp(w))) * 255
    pos = ((i % 4) * W, (i // 4) * H)
    sheet.paste(Image.fromarray(pic.astype(np.uint8), "RGBA").resize((W, H), Image.LANCZOS), pos)
    mk = np.asarray(Image.open(f"{src}/tile-{n}-mask.png").convert("RGB")).astype(np.float32); mk = np.clip(mk / max(mk.max(), 1), 0, 1)
    for c in range(3): masks[c].paste(Image.fromarray((mk[..., c] * 255).astype(np.uint8)).resize((W, H), Image.LANCZOS), pos)
sheet.save(f"{out}/tiles.webp", quality=86, method=6)
for c, n in enumerate(["accent", "accent2", "trim"]):
    a = np.asarray(masks[c]); Image.fromarray(np.dstack([np.full_like(a, 255)] * 3 + [a]), "RGBA").save(f"{out}/tiles-{n}.webp", quality=50, alpha_quality=80, method=6)
for f in sorted(os.listdir(out)):
    if f.startswith("tiles"): print(f, os.path.getsize(f"{out}/{f}") // 1024, "KB")
