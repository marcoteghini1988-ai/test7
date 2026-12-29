from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,json
ROOT=Path(__file__).parent
P=ROOT/'source/left-step.png'; im=Image.open(P).convert('RGBA');W,H=384,480
w,h=im.size
cels=[]
for i in range(9):
    c=im.crop((round(i%3*w/3),round(i//3*h/3),round((i%3+1)*w/3),round((i//3+1)*h/3)))
    a=np.asarray(c.getchannel('A'));ys,xs=np.where(a>64);y0,y1=ys.min(),ys.max()+1
    # Position the pelvis consistently; the whole-body illustration remains
    # unwarped. All cels retain the same isotropic scale and baseline.
    band=a[y0+int((y1-y0)*.43):y0+int((y1-y0)*.60)]>100
    _,xx=np.where(band);center=(np.quantile(xx,.12)+np.quantile(xx,.88))/2
    scale=.875;c=c.resize((round(c.width*scale),round(c.height*scale)),Image.Resampling.LANCZOS)
    f=Image.new('RGBA',(W,H));f.alpha_composite(c,(round(W/2-center*scale),round(447-y1*scale)));cels.append(f)
# The approved guard, return turn and page-turn art remain exactly the existing cels.
old=Image.open(ROOT/'source/r191-route.webp').convert('RGBA')
def oldcel(i):return old.crop((i%4*W,i//4*H,(i%4+1)*W,(i//4+1)*H))
# First 3 approved transition drawings turn the head; walk all 9 new cels;
# reference turn, standing reader opening book, matching approved activity frame.
frames=[oldcel(i) for i in [0,1,2]]+cels+[oldcel(i) for i in [2,12,13,15]]
# Generate a contact-coordinate review sheet from original 2D cels.
out=Image.new('RGB',(W*3,190*3),'#414141');d=ImageDraw.Draw(out)
for i,f in enumerate(cels):
    crop=f.crop((0,330,W,480));x=i%3*W;y=i//3*190;out.paste(crop,(x,y),crop);d.text((x+4,y+153),str(i),fill='white')
    for n in range(0,W,16):
        d.line((x+n,y+153,x+n,y+163),fill='grey')
        if n%32==0:d.text((x+n,y+164),str(n),fill='white')
out.save(ROOT/'boots.png')
# Whole indivisible sprite atlas.
cols=4;rows=4;atlas=Image.new('RGBA',(W*cols,H*rows));contact=[]
for i,f in enumerate(frames):
    atlas.alpha_composite(f,((i%cols)*W,(i//cols)*H))
    b=np.asarray(f.getchannel('A'));yy,xx=np.where(b>64);bottom=yy.max()
    sy,sx=np.where(b[max(0,bottom-18):bottom+1]>100)
    contact.append([round(float((sx.min()+sx.max())/2/W*100),2),round(float((H-1-bottom)/H*100-8.5),2),round(float(max(20,(sx.max()-sx.min())/W*100+10)),2)])
atlas.save(ROOT/'dist-stage/fulmine/torre/r192-reader-route.webp',quality=94,method=4,alpha_quality=100)
q=dict(count=len(frames),cols=cols,rows=rows,x=0,y=0,w=W,h=H,canvasW=W,canvasH=H,contact=contact)
(ROOT/'atlas.json').write_text(json.dumps(q,separators=(',',':')))
