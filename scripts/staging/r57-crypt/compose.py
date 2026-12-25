from pathlib import Path
from PIL import Image,ImageDraw,ImageFilter
import numpy as np
D=Path(__file__).parent
roof=Image.open(D/'sez-museum-1-tetto.webp').convert('RGBA')
# The architectural roof is symmetric, so use the corresponding unoccupied tile at right.
# Retain the original crystal, seams and architecture exactly outside the old statuette.
mask=Image.new('L',roof.size);d=ImageDraw.Draw(mask);d.rounded_rectangle((244,102,320,174),radius=8,fill=255);mask=mask.filter(ImageFilter.GaussianBlur(2))
mirror=roof.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
roof=Image.composite(mirror,roof,mask)
roof.save(D/'roof-clean.webp',quality=96,method=6)
# Positions ordered clockwise from the first station at front-left; perspective reduces rear sizes.
# Match the official station catalog, not the order of city unlocking.
slots=[('N00',288,176,77),('C01',110,153,55),('C02',175,99,66),('C03',270,65,57),('R01',371,61,51),('E01',555,61,47),('E02',674,65,59),('L01',816,109,60),('L03',752,164,68),('L-GRAVITY',640,176,75)]
for i,(id,x,bottom,w) in enumerate(slots):
 im=Image.open(D/f'statue-{id}.png').convert('RGBA');h=round(im.height*w/im.width);im=im.resize((w,h),Image.Resampling.LANCZOS)
 # Keep the contact shadow within the actual roof ellipse.
 sprite=Image.new('RGBA',(939,483));shadow=Image.new('RGBA',sprite.size);sd=ImageDraw.Draw(shadow);sd.ellipse((x-w*.44,bottom-9,x+w*.44,bottom+3),fill=(22,19,17,125));shadow=shadow.filter(ImageFilter.GaussianBlur(1.7));sprite.alpha_composite(shadow);sprite.alpha_composite(im,(round(x-w/2),bottom-h));sprite.save(D/f'roof-{id}.webp',lossless=True,method=6)
# Preview against original architectural layers.
base=Image.new('RGBA',roof.size)
for n in ('fondo','involucro','fregio'):base.alpha_composite(Image.open(D/f'sez-museum-1-{n}.webp').convert('RGBA'))
base.alpha_composite(roof)
for id,*_ in slots:base.alpha_composite(Image.open(D/f'roof-{id}.webp').convert('RGBA'))
base.save(D/'roof-preview.png')
