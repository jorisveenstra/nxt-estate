"""Haalt de witte waas (50%) buiten bouwnummer 5 weg uit de architectrender op de website, zodat de hele rij zichtbaar is."""
from pathlib import Path
from PIL import Image
import numpy as np
B = Path(__file__).resolve().parent.parent / "ai-renders/bron"
im = np.asarray(Image.open(B / "render-hoekwoning-xl-architect.png").convert("RGB")).astype(float)
h, w, _ = im.shape
Y, X = np.mgrid[0:h, 0:w]
links = np.where(Y < 209, 503.5, np.where(Y < 302, 503.5 - (Y - 209) * (78 / 93), 425.5))
o = np.where(((X > links) & (X < 721.5))[..., None], im, np.clip(im * 2 - 255, 0, 255)).astype("uint8")
for y in range(h):  # naadpixels dichtsmeren
    for s in (int(links[y, 0]), 721):
        a, b = o[y, s - 3].astype(float), o[y, s + 4].astype(float)
        for i in range(-2, 4): o[y, s + i] = a + (b - a) * (i + 3) / 7
Image.fromarray(o).save(B / "render-architect-hele-rij.png")
Image.fromarray(o[:, 270:745]).resize((1425, 1602), Image.LANCZOS).save(B / "render-architect-rechterdeel.png")
