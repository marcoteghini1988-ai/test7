from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).parent
ids=['7021648b-aaa0-41ba-a52e-41c5271df090','042312e9-579f-4279-b6af-623b56d8830a','32f2d189-ffc4-45aa-9866-be102e4daaad'];D=R/'candidate/campagna/arene-elementali/r158-fulmine-guides';D.mkdir(parents=True,exist_ok=True)
c=Image.new('RGB',(1260,590),'#303746');d=ImageDraw.Draw(c);report=[]
for i,j in enumerate(ids,1):
 orig=Image.open(R/f'ref/fulmine-{i}.png').convert('RGBA');new=Image.open(R.parent/f'generated_images/exec-{j}.png').convert('RGBA');a=new.getchannel('A');l,t,r,b=a.point(lambda v:255 if v>32 else 0).getbbox();box=(max(0,l-3),max(0,t-3),min(new.width,r+3),min(new.height,b+3));new=new.crop(box)
 body=D/f'custode-{i}.webp';new.save(body,quality=94,method=5,alpha_quality=100)
 report.append(dict(id=i,original=orig.size,new=new.size,source=str(j),alpha_box=box,sourceBytes=body.stat().st_size))
 for n,im in enumerate([orig,new]):
  # only trim empty alpha padding for a fair comparison, no image deformation
  aa=im.getchannel('A');bb=aa.point(lambda v:255 if v>32 else 0).getbbox();im=im.crop(bb);im.thumbnail((205,550));x=(2*(i-1)+n)*210+(210-im.width)//2;y=550-im.height;c.paste(im,(x,y),im);d.text((((i-1)*2+n)*210+5,565),f'{i} {"original" if n==0 else "HD edit"}',fill='white')
c.save(R/'fulmine-arena-compare.jpg',quality=95);print(json.dumps(report,indent=2));(R/'fulmine-arena-art-report.json').write_text(json.dumps(report,indent=2))
