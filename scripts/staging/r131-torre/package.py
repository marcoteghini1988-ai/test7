import json,sys,hashlib
from pathlib import Path
from PIL import Image,ImageDraw
s=Path(sys.argv[1]);out=s/'assets';tmp=Path(sys.argv[2]);meta=json.loads((tmp/'r128-motion.json').read_text())['reader']
expected={'activity':(110,56,154,424,121),'route':(74,50,216,430,80)}
for mode,(x,y,w,h,n) in expected.items():
 q=meta[mode];assert (q['x'],q['y'],q['w'],q['h'],q['count'])==(x,y,w,h,n),(q,mode)
 for suffix in ['','-poster']:
  a=tmp/f'r128-reader-{mode}{suffix}.webp';b=out/f'r131-reader-{mode}{suffix}.webp';b.write_bytes(a.read_bytes())
# Review complete book phases at enlarged crop; compare source prior/new.
review=Image.new('RGB',(960,900),(36,39,41));draw=ImageDraw.Draw(review)
for row, k in enumerate([0,24,44,52,60,68,84,108,120]):
 for col,m in enumerate(['prior','fixed']):
  back=Image.open(tmp/('old-reader-activity.webp' if m=='prior' else 'r128-reader-activity.webp')).convert('RGBA')
  x,y,w,h,n=expected['activity'];left=k%8*w;top=k//8*h
  im=back.crop((left,top,left+w,top+h));patch=im.crop((4,98,148,220));patch.thumbnail((440,90),Image.Resampling.LANCZOS)
  pos=(col*480+145,row*100+5);review.paste(patch,pos,patch);draw.text((col*480+12,row*100+10),f'{m} frame {k}',fill='white')
review.save(s/'book-review.png')
