import json,sys,shutil
from pathlib import Path
from PIL import Image,ImageDraw
ROOT=Path(sys.argv[1]);TMP=Path(sys.argv[2]);V1=Path(sys.argv[3])
assets=ROOT/'assets';assets.mkdir(exist_ok=True)
for p in (V1/'assets').glob('*.webp'):shutil.copyfile(p,assets/p.name)
for n in ['motion.json','registration-report.json','book-review.png','r140-reader-review.jpg','r140-tech-review.jpg','r140-window-review.jpg','r140-roof-review.jpg']:
 shutil.copyfile(V1/n,ROOT/n)
meta=json.loads((ROOT/'motion.json').read_text());revised=json.loads((TMP/'r128-motion.json').read_text())
for role in ['tech','window']:
 assert revised[role]['route']==meta[role]['route']
 for suffix in ['','-poster']:
  shutil.copyfile(TMP/f'r128-{role}-route{suffix}.webp',assets/f'r140-{role}-route{suffix}.webp')
 shutil.copyfile(TMP/f'r128-{role}-review.jpg',ROOT/f'r140-{role}-turn-review.jpg')
shutil.copyfile(TMP/'r128-registration-report.json',ROOT/'turn-registration-report.json')
# Actual atlas comparison in the exact problematic turn frames, not concept art.
ks=[6,7,8,20,42,50,60,78];canvas=Image.new('RGB',(8*124,4*185),(38,42,45));d=ImageDraw.Draw(canvas)
for ri,role in enumerate(['tech','window']):
 q=meta[role]['route']
 for ver,folder in enumerate([V1/'assets',assets]):
  atlas=Image.open(folder/f'r140-{role}-route.webp').convert('RGBA')
  for j,k in enumerate(ks):
   if k>=q['count']:continue
   x=k%q['cols']*q['w'];y=k//q['cols']*q['h'];im=atlas.crop((x,y,x+q['w'],y+q['h']));box=im.getchannel('A').getbbox()
   im=im.crop((box[0],box[1],box[2],min(box[3],box[1]+190)));im.thumbnail((118,160),Image.Resampling.LANCZOS)
   xx=j*124;yy=(ri*2+ver)*185;canvas.paste(im,(xx+(124-im.width)//2,yy+18),im);d.text((xx+4,yy+2),f'{role[:3]} {"V1" if ver==0 else "V2"} {k}',fill='white')
canvas.save(ROOT/'review-turns.jpg',quality=91)
assert len(list(assets.glob('*.webp')))==24
print('R140 V2: only tech/window route and poster replaced, unchanged 20 other WebPs, same exact route metadata.')
