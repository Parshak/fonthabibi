#!/usr/bin/env python3
"""Wardrobe layers for the fashion site: Blender PNGs (tools/blender/dress.py) to small see-through WebP files.
   python3 tools/make-wardrobe-assets.py <renders folder>   ->  assets/3d/wardrobe/w-*.webp"""
import sys, glob, os
from PIL import Image
import numpy as np
src = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), "..", "assets", "3d", "wardrobe"); os.makedirs(out, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, "w-*.png"))):
    n = os.path.basename(f)[:-4]
    if n == "w-base" or n.split("-")[1] in ("top", "skirt", "pants", "slv", "jacket") and not n.endswith("-mask"):
        im = Image.open(f).convert("RGBA")
        if n != "w-base":  # the cloth is rendered mid grey so no fold burns out; lift it so the brightest cloth is near white, ready to tint
            px = np.asarray(im).astype(np.float32); m = px[..., 3] > 250
            if n.startswith("w-slv-"):  # sleeves take the same lift as their body, so the two match
                b = np.asarray(Image.open(f.replace("w-slv-", "w-top-")).convert("RGBA")).astype(np.float32); k = 246 / np.percentile(b[..., :3].mean(-1)[b[..., 3] > 250], 96)
            else: k = 246 / np.percentile(px[..., :3].mean(-1)[m], 96) if m.any() else 1
            px[..., :3] = np.clip(px[..., :3] * k, 0, 255)
            im = Image.fromarray(px.astype(np.uint8), "RGBA")
        if n == "w-base":  # the floor's faint haze would show as a box on the page: keep only real shadow
            px = np.asarray(im).astype(np.float32); a = px[..., 3]; px[..., 3] = np.where(a > 250, a, np.clip((a - 22) * 1.15, 0, 255))
            im = Image.fromarray(px.astype(np.uint8), "RGBA")
        im.save(os.path.join(out, n + ".webp"), quality=84, method=5)
        print(n, im.size, os.path.getsize(os.path.join(out, n + ".webp")) // 1024, "KB")
# listing homes (tools/blender/homes.py): home-<kind>.png -> assets/3d/homes/home-<kind>.webp
hout = os.path.join(os.path.dirname(__file__), "..", "assets", "3d", "homes"); os.makedirs(hout, exist_ok=True)
for f in sorted(glob.glob(os.path.join(src, "home-*.png"))):
    n = os.path.basename(f)[:-4]
    if "-t-" in n: continue
    im = Image.open(f).convert("RGB").resize((1200, 800), Image.LANCZOS); im.save(os.path.join(hout, n + ".webp"), quality=82, method=5)
    print(n, os.path.getsize(os.path.join(hout, n + ".webp")) // 1024, "KB")
