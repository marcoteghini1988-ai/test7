from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).parent
ids={'ombra':['94e35ab9-f61e-4ce1-a68d-8d8632b085e1','82afcff3-a614-42d7-9fa2-340831e70edf','e43a489e-34ad-4d2b-88c2-e3b40068062b'],'metallo':['c6960c01-ead3-4e1a-9267-57e5e338f2c2','2db811c7-9280-4652-9687-bfcdb492a297','c425fdd0-64fb-4b30-844f-dbc450f92e4c']}
folders={'ombra':'castello','metallo':'terminale-metallo'}
report=[]
for city,parts in ids.items():
 folder=folders[city];D=R/'candidate'/f'campagna/{folder}/arte';D.mkdir(parents=True,exist_ok=True)
 c=Image.new('RGB',(1260,590),'#303746');d=ImageDraw.Draw(c)
 for i,j in enumerate(parts,1):
  orig=Image.open(R/f'ref/{city}-{i}.png').convert('RGBA');new=Image.open(R.parent/f'generated_images/exec-{j}.png').convert('RGBA');a=new.getchannel('A');l,t,r,b=a.point(lambda v:255 if v>32 else 0).getbbox();box=(max(0,l-3),max(0,t-3),min(new.width,r+3),min(new.height,b+3));new=new.crop(box)
  body=D/f'r158-custode-{i}.webp';new.save(body,quality=94,method=6,alpha_quality=100)
  oldp=Image.open(R/f'orig/campagna/{folder}/arte/ritratto-{i}.webp');frac=oldp.height/orig.height;portrait=new.crop((0,0,new.width,round(new.height*frac)));portrait.save(D/f'r158-ritratto-{i}.webp',quality=95,method=6,alpha_quality=100)
  report.append(dict(city=city,id=i,original=orig.size,new=new.size,portrait=portrait.size,source=str(j),alpha_box=box,sourceBytes=body.stat().st_size))
  for n,im in enumerate([orig,new]):
   im.thumbnail((205,550));x=(2*(i-1)+n)*210+(210-im.width)//2;y=550-im.height;c.paste(im,(x,y),im);d.text((((i-1)*2+n)*210+5,565),f'{i} {"original" if n==0 else "HD edit"}',fill='white')
 c.save(R/f'{city}-compare.jpg',quality=95)
print(json.dumps(report,indent=2));(R/'ombra-metallo-art-report.json').write_text(json.dumps(report,indent=2))
