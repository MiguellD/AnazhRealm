import sys, colorsys
from PIL import Image
import numpy as np
im = np.asarray(Image.open(sys.argv[1]).convert("RGB")).astype(float)
H, W, _ = im.shape
y0 = int(sys.argv[2]) if len(sys.argv) > 2 else 640  # Land unter dem Horizont-Dunst
land = im[y0:, :, :]
L = 0.2126*land[...,0] + 0.7152*land[...,1] + 0.0722*land[...,2]
# lokaler Grund: Median-Luma je 64er Block, ein Baum-Pixel liegt ≥ 30 Luma darunter
from PIL import ImageFilter
g = np.asarray(Image.fromarray(L.clip(0,255).astype('uint8')).filter(ImageFilter.MedianFilter(31))).astype(float)
baum = (g - L) > 30
n = baum.sum(); tot = baum.size
px = land[baum]
r, gg, b = px.mean(0)
h, s, v = colorsys.rgb_to_hsv(r/255, gg/255, b/255)
gr = land[~baum].mean(0)
hg, sg, vg = colorsys.rgb_to_hsv(*(gr/255))
print(f"Deckung {100*n/tot:.2f} % der Landfläche (y≥{y0}) · Krone RGB ({r:.0f},{gg:.0f},{b:.0f}) Luma {0.2126*r+0.7152*gg+0.0722*b:.1f} Farbton {h*360:.0f}° Sätt {s:.2f} · Grund RGB ({gr[0]:.0f},{gr[1]:.0f},{gr[2]:.0f}) Farbton {hg*360:.0f}°")
