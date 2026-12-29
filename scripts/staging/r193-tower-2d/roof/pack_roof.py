from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,json
ROOT=Path(__file__).parent
OUT=ROOT/'dist-stage/fulmine/torre'
SRC=ROOT/'source/roof-sheet.png'
im=Image.open(SRC).convert('RGBA')
w,h=im.size
sources=[im.crop((round(i%3*w/3),round(i//3*h/3),round((i%3+1)*w/3),round((i//3+1)*h/3))) for i in range(9)]
W,H=384,480
frames=[];contact=[]
for i in list(range(9))+[0]:
    # Whole painted cel, same isotropic scale and boot reference for every drawing.
    c=sources[i];a=np.asarray(c.getchannel('A'));ys,xs=np.where(a>64);y0,y1=ys.min(),ys.max()+1
    _,xx=np.where(a[max(y0,y1-50):y1]>100);center=np.quantile(xx,[.12,.88]).mean()
    scale=.875;c=c.resize((round(c.width*scale),round(c.height*scale)),Image.Resampling.LANCZOS)
    f=Image.new('RGBA',(W,H));f.alpha_composite(c,(round(W/2-center*scale),round(447-y1*scale)))
    b=np.asarray(f.getchannel('A'));yy,xx=np.where(b>64);bottom=yy.max()
    sy,sx=np.where(b[max(0,bottom-18):bottom+1]>100)
    frames.append(f)
    contact.append([round(float((sx.min()+sx.max())/2/W*100),2),round(float((H-1-bottom)/H*100-8.5),2),round(float(max(20,(sx.max()-sx.min())/W*100+10)),2)])
cols=4;rows=3
atlas=Image.new('RGBA',(W*cols,H*rows))
for i,f in enumerate(frames):atlas.alpha_composite(f,((i%cols)*W,(i//cols)*H))
atlas.save(OUT/'r193-roof-activity.webp',quality=94,method=4,alpha_quality=100)
frames[0].save(OUT/'r193-roof-activity-poster.webp',quality=95,method=5,alpha_quality=100)
p=sources[0].crop((96,0,276,180)).resize((256,256),Image.Resampling.LANCZOS)
p.save(OUT/'r193-roof-portrait.webp',quality=95,method=5,alpha_quality=100)
q=dict(count=len(frames),cols=cols,rows=rows,x=0,y=0,w=W,h=H,canvasW=W,canvasH=H,contact=contact)
m=dict(count=len(frames),duration=8.36,w=W,h=H,cols=cols,rows=rows,holds=[2200,200,1000,180,700,220,1000,200,180,2480])
m['duration']=sum(m['holds'])/1000
report=dict(role='roof',onlyActivity=True,q=q,m=m,anchor=dict(xPercent=32,yPercent=49.5,heightCqh=24),gutterPercent=7.2917,drawing='indivisible 2D hand-painted cels',activity='Gazes out left window; subtly raises chin, adjusts jacket cuff, restores neutral pose.',source='source/roof-sheet.png',notes='No independent movement, no prop interaction, no blocking binoculars or chest. Preserve first frame as ending. Contact coords refer to full transparent 384x480 canvas.')
(ROOT/'roof-report.json').write_text(json.dumps(report,indent=2))
# Contact/scale review sheet at real room scale; retain complete unwarped original cels.
base=Image.open(ROOT.parent/'r193-persist/reference/r187-floor-3.webp').convert('RGB');base.thumbnail((512,768))
scenes=[]
for k in [0,2,4,6]:
    scene=base.convert('RGBA');bw,bh=scene.size
    f=frames[k].resize((round(.8*bh*.24),round(bh*.24)),Image.Resampling.LANCZOS)
    # Runtime translateY(gutter) puts artwork sole precisely at yPercent anchor.
    cx=round(bw*.32);cy=round(bh*.495);pos=(cx-f.width//2,round(cy-f.height+f.height*.072917))
    scene.alpha_composite(f,pos)
    scenes.append(scene.convert('RGB'))
montage=Image.new('RGB',(base.width*2,base.height*2),'#191919')
for j,scene in enumerate(scenes):montage.paste(scene,(j%2*base.width,j//2*base.height))
montage.save(ROOT/'room-review.jpg',quality=91)
proof=Image.new('RGB',(W*3,H*3),'#4d4140')
for i,f in enumerate(frames[:9]):
    xx=i%3*W;yy=i//3*H;proof.paste(f,(xx,yy),f)
proof.thumbnail((768,960));proof.save(ROOT/'aligned-cel-review.jpg',quality=91)
print(json.dumps(report))
