from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,json
ROOT=Path(__file__).parent
W,H,SCALE=384,480,.875
def cells(name):
    im=Image.open(ROOT/'source'/f'{name}.png').convert('RGBA')
    w,h=im.size
    return [im.crop((round(i%3*w/3),round(i//3*h/3),round((i%3+1)*w/3),round((i//3+1)*h/3))) for i in range(9)]
def centre_and_bounds(c,method):
    a=np.asarray(c.getchannel('A'));ys,xs=np.where(a>64);y0,y1=ys.min(),ys.max()+1
    if method=='pelvis':
        band=a[y0+int((y1-y0)*.43):y0+int((y1-y0)*.60)]>100
    else:
        band=a[y1-25:y1]>100
    _,xx=np.where(band);center=(np.quantile(xx,.12)+np.quantile(xx,.88))/2
    return center,y0,y1
def frame(c,method,target,scale=SCALE):
    center,y0,y1=centre_and_bounds(c,method)
    c=c.resize((round(c.width*scale),round(c.height*scale)),Image.Resampling.LANCZOS)
    f=Image.new('RGBA',(W,H));f.alpha_composite(c,(round(target-center*scale),round(447-y1*scale)))
    return f
def feet_centre(f):
    a=np.asarray(f.getchannel('A'));yy,xx=np.where(a>64);bottom=yy.max()+1
    _,sx=np.where(a[max(0,bottom-25):bottom]>100)
    return (np.quantile(sx,.12)+np.quantile(sx,.88))/2
route=[frame(c,'pelvis',W/2) for c in cells('route')]
target=feet_centre(route[-1])
activity=[frame(c,'feet',target,.85) for c in cells('activity')]
# identical opening and ending pose: use first reading frame as final hold
# and guard always contains the exact first visual of the route.
def atlas(name,frames):
    cols=4;rows=(len(frames)+cols-1)//cols
    out=Image.new('RGBA',(W*cols,H*rows));contact=[]
    for i,f in enumerate(frames):
        out.alpha_composite(f,((i%cols)*W,(i//cols)*H))
        a=np.asarray(f.getchannel('A'));yy,xx=np.where(a>64);bottom=yy.max()
        _,sx=np.where(a[max(0,bottom-18):bottom+1]>100)
        contact.append([round(float((sx.min()+sx.max())/2/W*100),2),round(float((H-1-bottom)/H*100-8.5),2),round(float(max(20,(sx.max()-sx.min())/W*100+10)),2)])
    out.save(ROOT/'assets'/f'r193-tech-{name}.webp',quality=94,method=4,alpha_quality=100)
    frames[0].save(ROOT/'assets'/f'r193-tech-{name}-poster.webp',quality=95,method=4,alpha_quality=100)
    return dict(count=len(frames),cols=cols,rows=rows,x=0,y=0,w=W,h=H,canvasW=W,canvasH=H,contact=contact)
def review(name,frames):
    out=Image.new('RGB',(W*3,190*3),'#414141');draw=ImageDraw.Draw(out)
    for i,f in enumerate(frames):
        crop=f.crop((0,330,W,480));x=i%3*W;y=i//3*190;out.paste(crop,(x,y),crop);draw.text((x+4,y+153),str(i),fill='white')
        for n in range(0,W,16):
            draw.line((x+n,y+153,x+n,y+163),fill='grey')
            if n%32==0:draw.text((x+n,y+164),str(n),fill='white')
    out.save(ROOT/f'{name}-boots.png')
    out=Image.new('RGB',(W*3,H*3),'#302b27')
    for i,f in enumerate(frames):
        x=i%3*W;y=i//3*H;out.paste(f,(x,y),f)
    out.thumbnail((900,1050));out.save(ROOT/f'{name}-cels.jpg',quality=90)
review('route',route);review('activity',activity)
q={'guard':atlas('guard',[route[0],route[0],route[0]]),'route':atlas('route',route+[activity[0]]),'activity':atlas('activity',activity)}
# matching portrait from the same first guard cel; only crop and resize.
pose=route[0]
box=pose.getchannel('A').point(lambda a:255 if a>64 else 0).getbbox()
cx=(box[0]+box[2])/2
portrait=pose.crop((round(cx-104),box[1],round(cx+104),box[1]+208)).resize((256,256),Image.Resampling.LANCZOS)
portrait.save(ROOT/'assets'/ 'r193-tech-portrait.webp',quality=95,method=4,alpha_quality=100)
(ROOT/'atlas.json').write_text(json.dumps(q,separators=(',',':')))
print('resting target',target, 'frames',{k:v['count'] for k,v in q.items()})
