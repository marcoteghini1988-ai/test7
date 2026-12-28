from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).parent
ids=['508d9dba-1acb-46c2-ab1c-a8fcfc9e1986','f369a34c-d547-4730-9177-d423869ef00c','0e772960-8654-444d-95df-459cf08e34d8']
D=R/'candidate/campagna/loggia/arte';D.mkdir(parents=True,exist_ok=True)
report=[]
for i,j in enumerate(ids,1):
 orig=Image.open(R/f'ref/acqua-{i}.png').convert('RGBA');new=Image.open(R.parent/f'generated_images/exec-{j}.png').convert('RGBA')
 a=new.getchannel('A'); l,t,r,b=a.point(lambda v:255 if v>32 else 0).getbbox();box=(max(0,l-3),max(0,t-3),min(new.width,r+3),min(new.height,b+3));new=new.crop(box)
 # Preserve authored transparent alpha. Crop margins only, never stretch limbs.
 # 1500px real artwork for a subject displayed in 220–350px, ideal on high-DPI phones.
 body=D/f'r158-custode-{i}.webp';new.save(body,quality=94,method=6,alpha_quality=100)
 oldp=Image.open(R/f'orig/campagna/loggia/arte/ritratto-{i}.webp');frac=oldp.height/orig.height
 portrait=new.crop((0,0,new.width,round(new.height*frac)));portrait.save(D/f'r158-ritratto-{i}.webp',quality=95,method=6,alpha_quality=100)
 report.append(dict(id=i,original=orig.size,new=new.size,portrait=portrait.size,source=str(j),alpha_box=box,sourceBytes=body.stat().st_size))
print(json.dumps(report,indent=2));(R/'acqua-art-report.json').write_text(json.dumps(report,indent=2))
