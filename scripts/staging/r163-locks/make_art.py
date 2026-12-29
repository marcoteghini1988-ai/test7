from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import numpy as np
P=Path('candidate/campagna/r163-lock-art')
# Official bronze lock art unchanged at body, an extended right stem with sampled
# cylindrical surface so the long leg remains physically in the lock when opened.
body=Image.open('base/fulmine/decisioni/lucchetto-corpo.webp').convert('RGBA')
U=Image.open('base/fulmine/decisioni/lucchetto-arco.webp').convert('RGBA').resize((390,354),Image.Resampling.LANCZOS)
u=Image.new('RGBA',(390,420));u.alpha_composite(U)
# Extend only the retained right leg; preserve cylinder diameter and texture.
# Replicate continuous metal between y=240-300 and taper to the original rounded foot.
leg=U.crop((309,228,390,294)).resize((81,72),Image.Resampling.LANCZOS)
u.alpha_composite(leg,(309,300));u.alpha_composite(U.crop((309,294,390,354)),(309,360))
u.save(P/'shackle.webp',lossless=True)
closed=Image.new('RGBA',(540,758));closed.alpha_composite(u,(75,0));closed.alpha_composite(body,(0,300));closed.save(P/'closed.webp',lossless=True)
# Same exact body art duplicated? reference official URL in module rather than new copy.
a=Image.open('terra-top.webp').convert('RGB');g=Image.open('terra-edited.png').convert('RGB').resize(a.size,Image.Resampling.LANCZOS)
# Original lock x398–500 and y884–1034 approx; preserve all room elsewhere.
mask=Image.new('L',a.size);d=ImageDraw.Draw(mask);d.rounded_rectangle((391,879,503,1033),radius=8,fill=255);mask=mask.filter(ImageFilter.GaussianBlur(5))
edit=Image.composite(g,a,mask);edit.save('candidate/campagna/terra-interiors/art/r163-salvageTop.webp',quality=93,method=6);edit.thumbnail((498,885));edit.save('terra-review.png')
