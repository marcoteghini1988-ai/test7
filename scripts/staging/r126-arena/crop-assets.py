from PIL import Image,ImageFilter,ImageChops,ImageDraw
from pathlib import Path
import json
base=Path(__file__).parent
out=Path("qa-r126-assets");out.mkdir(exist_ok=True)
roles=("normal","wagers","arenas","daily","elite")
report={};sheet=Image.new("RGB",(5*180,340),"#69615c");draw=ImageDraw.Draw(sheet)
for i,n in enumerate(roles):
 src=Image.open(base/"raw"/f"{n}.png").convert("RGBA")
 alpha=src.getchannel("A")
 hist=alpha.histogram();core=alpha.point(lambda a:255 if a>=200 else 0)
 mask=core.filter(ImageFilter.MaxFilter(9))
 cleaned=ImageChops.multiply(alpha,mask)
 # Preserve genuine transparent anti-aliasing; remove the far translucent studio halo.
 src.putalpha(cleaned)
 b=cleaned.getbbox()
 if b is None: raise ValueError(n+" empty")
 if b==(0,0,src.width,src.height) and sum(hist[:32])<src.width*src.height*.05:raise ValueError(n+" opaque background")
 b=(max(0,b[0]-4),max(0,b[1]-3),min(src.width,b[2]+4),min(src.height,b[3]+3))
 sprite=src.crop(b)
 s=sprite.resize((round(sprite.width*740/sprite.height),740),Image.Resampling.LANCZOS)
 s.save(out/f"r126-arena-{n}.webp","WEBP",quality=88,method=6,alpha_quality=100)
 # Portrait of the same art, crop on head centroid rather than pose/prop.
 a=sprite.getchannel("A").crop((0,0,sprite.width,max(1,round(sprite.height*.16))))
 cols=[sum(a.crop((x,0,x+1,a.height)).histogram()[200:]) for x in range(a.width)]
 center=sum(x*v for x,v in enumerate(cols))/max(1,sum(cols))
 side=min(sprite.width,round(sprite.height*.32))
 left=max(0,min(sprite.width-side,round(center-side/2)))
 portrait=sprite.crop((left,0,left+side,side)).resize((256,256),Image.Resampling.LANCZOS)
 portrait.save(out/f"r126-arena-{n}-portrait.webp","WEBP",quality=90,method=6,alpha_quality=100)
 t=s.copy();t.thumbnail((146,218));sheet.paste(t,(i*180+(180-t.width)//2,14),t)
 p=portrait.copy();p.thumbnail((76,76));sheet.paste(p,(i*180+52,242),p);draw.text((i*180+12,322),n,fill="white")
 report[n]={"source":src.size,"ranges":{"0":hist[0],"0-31":sum(hist[:32]),"32-199":sum(hist[32:200]),"200+":sum(hist[200:]),"255":hist[255]},"bbox":b,"sprite":s.size,"portrait":(left,0,side,side)}
 print(n,report[n])
sheet.save(out/"preview.jpg","JPEG",quality=92)
(out/"report.json").write_text(json.dumps(report,indent=2))
