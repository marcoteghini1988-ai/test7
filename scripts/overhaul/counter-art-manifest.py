"""Pack original draft 3D renders and create their review manifest. A .png source
is converted only in this owned draft directory, never any official card asset."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib
root=Path(__file__).resolve().parents[2];p=root/'src/overhaul/counterArt'
for f in list(p.glob('*.png')):
 im=Image.open(f).convert('RGB');im.save(f.with_suffix('.webp'),quality=90,method=6);f.unlink()
files=sorted(p.glob('*.webp'));data=[]
for f in files:
 im=Image.open(f);data.append({'family':f.stem.split('-')[0],'element':f.stem.split('-',1)[1] if '-' in f.stem else None,'file':str(f.relative_to(root)),'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'width':im.width,'height':im.height,'status':'concept-draft-not-approved'})
(p/'manifest.json').write_text(json.dumps({'status':'preview-only','generatedBy':'scripts/overhaul/counter-art.py','images':data},indent=2))
cols=7;w,h=172,205;sheet=Image.new('RGB',(cols*w,((len(files)+cols-1)//cols)*h),(18,24,32));d=ImageDraw.Draw(sheet)
for j,f in enumerate(files):
 im=Image.open(f);im.thumbnail((w-10,h-23));x=(j%cols)*w;y=(j//cols)*h;sheet.paste(im,(x+(w-im.width)//2,y+23));d.text((x+4,y+5),f.stem,fill=(230,241,250))
sheet.save('/tmp/counter-remainder-art-sheet.jpg',quality=94);print(len(files),'draft images')
