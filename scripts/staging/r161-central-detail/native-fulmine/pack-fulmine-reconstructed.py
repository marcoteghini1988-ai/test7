from pathlib import Path
from PIL import Image,ImageDraw
import json,sys,numpy as np,hashlib
D=Path(__file__).parent;role,group=sys.argv[1:];src=D/f'fulmine-full-{role}-{group}';out=D/'candidate/fulmine/residenti/arte/cf161';out.mkdir(parents=True,exist_ok=True)
m=json.loads((src/'inventory.json').read_text());contacts=json.loads((src/'contact-report.json').read_text());assert all(x['error']<=1.0 for x in contacts), sorted(contacts,key=lambda x:x['error'],reverse=True)[:3]
pages={};bounds={};samples=[]
for kind,clip in m['clips'].items():
 cels=[]
 for i in range(clip['count']):
  im=Image.open(src/f'{kind}-{i:03}.png').convert('RGBA');assert im.size==(480,576)
  b=im.getchannel('A').point(lambda x:255 if x>16 else 0).getbbox();assert b and b[0]>1 and b[2]<479,(role,kind,i,b)
  dy=571-b[3];assert abs(dy)<110,(role,kind,i,dy)
  cel=Image.new('RGBA',(480,576));cel.paste(im,(0,dy));ab=cel.getchannel('A').getbbox();assert ab[1]>0 and ab[3]<576,(role,kind,i,ab)
  cels.append(cel)
  if i in (0,clip['count']-1):samples.append((kind,i,cel.copy()))
  bounds[f'{kind}:{i}']=[*ab,dy]
 for j in range((len(cels)+31)//32):
  sheet=Image.new('RGBA',(3840,2304))
  for i,cel in enumerate(cels[j*32:(j+1)*32]):sheet.paste(cel,((i%8)*480,(i//8)*576))
  p=out/f'{role}-{kind}-{j}.webp';sheet.save(p,'WEBP',quality=96,method=4,alpha_quality=100,exact=True)
  dec=Image.open(p).convert('RGBA');assert np.array_equal(np.array(dec)[:,:,3],np.array(sheet)[:,:,3]),p
  pages[p.name]=p.stat().st_size
report={'role':role,'group':group,'clips':m['clips'],'frames':m['frames'],'pages':pages,'bytes':sum(pages.values()),'contactCount':len(contacts),'maxContact':max((q['error']for q in contacts),default=0),'bounds':bounds,'contactLedger':contacts}
(D/f'fulmine-group-{role}-{group}.json').write_text(json.dumps(report,separators=(',',':')))
# Evidence: compact close views of the beginning and end of every clip.
n=len(samples);cols=8;rows=(n+cols-1)//cols;im=Image.new('RGB',(cols*130,rows*160),'#303b42');d=ImageDraw.Draw(im)
for k,(clip,i,cel)in enumerate(samples):
 cel.thumbnail((125,145));x=k%cols*130;y=k//cols*160;im.paste(cel,(x+(130-cel.width)//2,y+14),cel);d.text((x+3,y+1),f'{clip[:18]} {i}',fill='white')
im.save(D/f'fulmine-group-{role}-{group}-review.jpg',quality=93)
print(role,group,m['frames'],len(pages),report['bytes'],'max contact',report['maxContact'],flush=True)
