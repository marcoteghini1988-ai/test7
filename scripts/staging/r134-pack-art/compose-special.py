#!/usr/bin/env python3
"""Composite the original special-plaque raster onto eight original elemental bodies."""
import sys
from pathlib import Path
from PIL import Image
p=Path(sys.argv[1])
src=Image.open(p/'special-plaque.webp').convert('RGBA')
for slug in ['luce','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita']:
    body=Image.open(p/f'{slug}-body.webp').convert('RGBA')
    w,h=body.size;pw=round(w*.78);ph=round(pw*src.height/src.width)
    plaque=src.resize((pw,ph),Image.Resampling.LANCZOS)
    body.alpha_composite(plaque,((w-pw)//2,round(h*.85-ph/2)))
    body.save(p/f'{slug}-special.webp',format='WEBP',quality=92,method=6,exact=True)
