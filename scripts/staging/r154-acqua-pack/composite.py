from PIL import Image
from pathlib import Path
import sys
ref=Path(sys.argv[1]) if len(sys.argv)>1 else Path('r154-acqua-pack/reference')
out=Path(sys.argv[2]) if len(sys.argv)>2 else Path('r154-acqua-pack/candidate/pacchetto.webp')
body=Image.open(ref/'acqua-body.webp').convert('RGBA')
plate=Image.open(ref/'special-plaque.webp').convert('RGBA')
assert body.size==(480,720) and plate.size==(419,171)
w=round(body.width*.78);h=round(w*plate.height/plate.width)
plate=plate.resize((w,h),Image.Resampling.LANCZOS)
x=(body.width-w)//2;y=body.height-round(body.height*.05)-h
body.alpha_composite(plate,(x,y))
out.parent.mkdir(parents=True,exist_ok=True)
body.save(out,'WEBP',lossless=True,method=6,exact=True)
print(out,body.size,(x,y,w,h))
