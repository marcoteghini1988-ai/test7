#!/usr/bin/env python3
"""R135: restore canonical pack-rarity palette on original R134 plate artwork.
No drawing, shape generation, resizing or changes to original alpha. The existing
photographic texture and engraved gems remain; only matching pigment pixels are recolored.
"""
from pathlib import Path
import sys, math, colorsys
from PIL import Image
from io import BytesIO

NAMES=('rare-plaque','epic-plaque','legendary-plaque','mixed-common-plaque','mixed-rare-plaque')
def clamp(x): return max(0.,min(1.,x))
def smooth(x):
 x=clamp(x);return x*x*(3-2*x)
def recolor(im, name):
 im=im.convert('RGBA')
 out=im.copy();p=im.load();q=out.load();w,h=im.size
 for y in range(h):
  for x in range(w):
   r,g,b,a=p[x,y]
   if a==0: continue
   hue,sat,v=colorsys.rgb_to_hsv(r/255,g/255,b/255)
   blue=smooth((hue-.48)/.06)*smooth((.68-hue)/.06)*smooth((sat-.12)/.28)
   purple=smooth((hue-.68)/.05)*smooth((.88-hue)/.06)*smooth((sat-.12)/.28)
   target=None;blend=0
   if name in ('rare-plaque','mixed-common-plaque','mixed-rare-plaque') and blue>.001:
    # Old vivid blue -> same bronze/copper family as canonical rank=1.
    target=colorsys.hsv_to_rgb(.075+.012*(v-.5),clamp(.24+.43*sat),clamp(.065+.92*v));blend=blue
   if name in ('epic-plaque','mixed-rare-plaque') and purple>.001:
    # Old purple -> brushed silver, subtle warm graphite shadow.
    target=colorsys.hsv_to_rgb(.105,clamp(.025+.075*sat),clamp(.18+.90*v));blend=purple
   if name=='legendary-plaque':
    # Preserve the physical gold bezel; only recolor the actual inset/gems.
    # Soft edge mask follows the actual interior boundary; no generated geometry.
    nx=x/w;ny=y/h
    inset=smooth((nx-.059)/.015)*smooth((.941-nx)/.015)*smooth((ny-.137)/.028)*smooth((.865-ny)/.028)
    gold=smooth((hue-.055)/.025)*smooth((.19-hue)/.025)*smooth((sat-.13)/.24)
    blend=inset*gold
    if blend>.001:
     # Canonical rank=3 iridescent pearl: muted copper, lavender, aqua and rose
     # over the original directional texture (no solid overlay).
     wave=.5+.5*math.sin(2*math.pi*(nx*1.52+ny*.48))
     hh=(.98+.57*wave)%1.0
     ss=.14+.26*sat
     vv=clamp(.25+.75*v)
     target=colorsys.hsv_to_rgb(hh,ss,vv)
   if target is not None and blend>.001:
    q[x,y]=tuple(round((1-blend)*orig+blend*col*255) for orig,col in zip((r,g,b),target))+(a,)
 return out
def render(data,name):
 im=Image.open(BytesIO(data));out=recolor(im,name);assert out.size==im.size
 f=BytesIO();out.save(f,'WEBP',quality=94,method=6,exact=True);return f.getvalue()
if __name__=='__main__':
 source=Path(sys.argv[1]);dest=Path(sys.argv[2]);dest.mkdir(parents=True,exist_ok=True)
 for name in NAMES:
  (dest/f'r135-{name}.webp').write_bytes(render((source/f'{name}.webp').read_bytes(),name))
