from PIL import Image
import numpy as np, json
from pathlib import Path
ROOT=Path(__file__).parent
OUT=ROOT/'dist-stage/fulmine/torre'
def cells(name):
    im=Image.open(ROOT/'source'/f'{name}.png').convert('RGBA')
    w,h=im.size
    return [im.crop((round(c*w/3),round(r*h/3),round((c+1)*w/3),round((r+1)*h/3))) for r in range(3) for c in range(3)]
reading,transition,walk=[cells(x) for x in ('reading','transition','walk')]
W,H=384,480
def frame(im,kind):
    # Read a standalone cel from the transparent source sheet, preserving the
    # full figure and applying only a fixed isotropic raster scale.
    a=np.asarray(im.getchannel('A'))
    ys,xs=np.where(a>64)
    x0,y0,x1,y1=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    # Each source sheet has consistent anthropometry. Anchor the standing
    # characters to their soles; moving cels to the pelvis.
    if kind=='walk':
        roi=a[y0+int((y1-y0)*.43):y0+int((y1-y0)*.60)]>100
    else:
        roi=a[max(y0,y1-45):y1]>100
    _,xx=np.where(roi)
    center=(np.quantile(xx,.12)+np.quantile(xx,.88))/2
    scale=.875
    scaled=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
    f=Image.new('RGBA',(W,H))
    f.alpha_composite(scaled,(round(W/2-center*scale),round(447-y1*scale)))
    b=np.asarray(f.getchannel('A'))
    yy,xx=np.where(b>64); bottom=yy.max()
    sy,sx=np.where(b[max(0,bottom-18):bottom+1]>100)
    contact=[round(float((sx.min()+sx.max())/2/W*100),2),round(float((H-1-bottom)/H*100-8.5),2),round(float(max(20,(sx.max()-sx.min())/W*100+10)),2)]
    return f,contact

# Only cel art: no morph interpolation, no stretched limbs, no 3D meshes.
guard=[frame(transition[i],'stand') for i in [0,1,0]]
route=[frame(transition[i],'stand') for i in [0,1,2]]+[frame(walk[i],'walk') for i in range(9)]+[frame(transition[i],'stand') for i in [6,7,8]]+[frame(reading[0],'stand')]
activity=[frame(im,'stand') for im in reading]
def save(mode,frames):
    cols=4;rows=(len(frames)+cols-1)//cols
    atlas=Image.new('RGBA',(W*cols,H*rows))
    for k,(f,c) in enumerate(frames):atlas.alpha_composite(f,((k%cols)*W,(k//cols)*H))
    atlas.save(OUT/f'r191-reader-{mode}.webp',lossless=False,quality=94,method=6,alpha_quality=100)
    frames[0][0].save(OUT/f'r191-reader-{mode}-poster.webp',quality=95,method=6,alpha_quality=100)
    return dict(count=len(frames),cols=cols,rows=rows,x=0,y=0,w=W,h=H,canvasW=W,canvasH=H,contact=[c for f,c in frames])
q={k:save(k,v) for k,v in [('guard',guard),('route',route),('activity',activity)]}
# Matching portrait composed from the same painted cel, not a different person.
portrait=transition[0]
box=portrait.getchannel('A').point(lambda a:255 if a>64 else 0).getbbox()
cx=(box[0]+box[2])/2
portrait=portrait.crop((int(cx-101),box[1],int(cx+101),box[1]+202)).resize((256,256),Image.Resampling.LANCZOS)
portrait.save(OUT/'r191-reader-portrait.webp',quality=95,method=6,alpha_quality=100)
(ROOT/'atlas.json').write_text(json.dumps(q,separators=(',',':')))
# Animated review from original cels at native game-scale, no fabricated in-betweens.
def review(name,seq,delay):
    frames=[]
    for f,c in seq:
        im=Image.new('RGBA',(384,480),'#4d4140'); im.alpha_composite(f)
        im=im.convert('RGB').resize((192,240),Image.Resampling.LANCZOS)
        frames.append(im)
    frames[0].save(ROOT/f'{name}-review.gif',save_all=True,append_images=frames[1:],duration=delay,loop=0,disposal=2)
review('reading',activity,[1500,125,125,125,125,125,125,125,1500])
review('route',route,[100,100,100]+[130]*9+[100,120,120,100])
print(q.keys(), {k:(v['count'],v['cols'],v['rows']) for k,v in q.items()})
