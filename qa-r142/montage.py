from PIL import Image,ImageDraw
from pathlib import Path
import json
cities=['fulmine','acqua','luce','ombra','metallo','ghiaccio','vento','fuoco','terra','gravita']
root=Path('native-artifacts');out=Path('review');out.mkdir(exist_ok=True)
for width in [393,720]:
 scene=Image.new('RGB',(800,10*340),'#14202a');d=ImageDraw.Draw(scene)
 actors=Image.new('RGB',(800,10*250),'#14202a');ad=ImageDraw.Draw(actors)
 for i,c in enumerate(cities):
  sources=list(root.glob('**/report.json'));matched=[]
  for f in sources:
   try:r=json.loads(f.read_text())
   except:continue
   if r.get('city')==c and r.get('width')==width and r.get('result')=='PASS':matched.append((f,r))
  if not matched:
   d.text((5,i*340+4),c+' PENDING',fill='white');continue
  matched.sort(key=lambda t:'combined' not in str(t[0]));f,r=matched[0]
  for j,room in enumerate(r['rooms']):
   name=room['name'];stem=f'{width}-{c}-{name}'
   path=f.parent/(stem+('-pose1' if room['guide'] else '')+'.png')
   im=Image.open(path).convert('RGB');im.thumbnail((190,310));x=j*200;y=i*340
   scene.paste(im,(x+(200-im.width)//2,y+22));d.text((x+4,y+3),c+' '+name,fill='white')
  for j,room in enumerate([z for z in r['rooms'] if z['guide']]):
   for k in [1,2]:
    name=room['name'];rr=room['actor']['r'];im=Image.open(f.parent/f'{width}-{c}-{name}-pose{k}.png').convert('RGB')
    # City iframe is full-screen in native route. Read actual actor bounding rectangle.
    im=im.crop((int(rr['left']),int(rr['top']),int(rr['right']),int(rr['bottom'])));im.thumbnail((180,220));x=(j*2+k-1)*200;y=i*250
    actors.paste(im,(x+(200-im.width)//2,y+22));ad.text((x+4,y+3),c+' '+name+' '+str(k),fill='white')
 scene.save(out/f'rooms-{width}.jpg',quality=84);actors.save(out/f'actors-{width}.jpg',quality=90)
