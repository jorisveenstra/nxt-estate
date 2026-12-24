"""Perspectiefschets op maat van slaapkamer 1 (VK_01-05): breedte 3,90, diepte 3,10; vanuit de kamer gezien 0,84 wand | 1,48 kozijn | 1,58 wand."""
from pathlib import Path
from PIL import Image, ImageDraw
W, H = 1080, 1920
CX, CY, D = 2.05, 1.30, 3.55      # camera: x vanaf linkerwand, ooghoogte, afstand tot de gevelwand
f = W / 3.95 * D                    # gevelwand vrijwel volledig in beeld
def p(x, y, z):                    # x links->rechts, y hoogte, z = afstand vanaf de gevelwand de kamer in
    s = f / (D - z)
    return (W / 2 + (x - CX) * s, H * 0.47 - (y - CY) * s)
im = Image.new("RGB", (W, H), "#d9c9b4"); d = ImageDraw.Draw(im)
Z = 3.0
poly = lambda pts, c, o="#444": d.polygon([p(*q) for q in pts], fill=c, outline=o)
poly([(0,2.6,0),(3.9,2.6,0),(3.9,2.6,Z),(0,2.6,Z)], "#f7f5f0")
poly([(0,0,0),(3.9,0,0),(3.9,0,Z),(0,0,Z)], "#c89f6d")
poly([(0,0,0),(0,2.6,0),(0,2.6,Z),(0,0,Z)], "#cdbba4")
poly([(3.9,0,0),(3.9,2.6,0),(3.9,2.6,Z),(3.9,0,Z)], "#cdbba4")
poly([(0,0,0),(3.9,0,0),(3.9,2.6,0),(0,2.6,0)], "#d9c9b4")
poly([(.84,.08,0),(2.32,.08,0),(2.32,2.3,0),(.84,2.3,0)], "#7d7a66")
for a, b in ((.93,1.53),(1.63,2.23)): poly([(a,.2,0),(b,.2,0),(b,2.2,0),(a,2.2,0)], "#bcdcf0")
def blok(x0,x1,y0,y1,z0,z1,c,t):
    poly([(x0,y0,z0),(x0,y1,z0),(x0,y1,z1),(x0,y0,z1)], c); poly([(x0,y1,z0),(x1,y1,z0),(x1,y1,z1),(x0,y1,z1)], t); poly([(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)], c)
poly([(2.42,0,.03),(3.86,0,.03),(3.86,1.05,.03),(2.42,1.05,.03)], "#a87c4f")
blok(2.44,3.84,0,.5,.06,2.08,"#7f9276","#9db093")
im.save(Path(__file__).resolve().parent.parent / "ai-renders/bron/maatschets-slaapkamer.png")
