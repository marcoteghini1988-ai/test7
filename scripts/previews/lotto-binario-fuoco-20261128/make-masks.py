"""Maschere ricavate esclusivamente dall'alfa delle tre cornici ufficiali."""
import sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter,ImageChops
root,out=map(Path,sys.argv[1:3]);(out/'maschere').mkdir(exist_ok=True)
for rarity in ['rara','epica','leggendaria']:
    im=Image.open(root/'docs/riferimenti-carte/basi-rarita-ufficiali-2026-11-24/arma-rosso'/f'{rarity}.png').convert('RGBA')
    alpha=im.getchannel('A');regions=alpha.point(lambda x:0 if x<128 else 255)
    ImageDraw.floodfill(regions,(1536,1745),128,thresh=0)
    region=regions.point(lambda x:255 if x==128 else 0).filter(ImageFilter.MaxFilter(7))
    mask=ImageChops.multiply(region,alpha.point(lambda x:255-x))
    layer=Image.new('RGBA',im.size,'white');layer.putalpha(mask);layer.save(out/'maschere'/f'{rarity}.png')
    print(rarity,mask.getbbox())
