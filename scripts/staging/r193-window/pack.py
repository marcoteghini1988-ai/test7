from PIL import Image,ImageDraw
from scipy import ndimage as ndi
import numpy as np,json
from pathlib import Path
ROOT=Path(__file__).parent
P=ROOT/'dist';P.mkdir(exist_ok=True)
W,H=384,480
SCALE=.875
def load_cells(which,kind):
    im=Image.open(ROOT/'source'/f'{which}.png').convert('RGBA')
    wi,hi=im.size
    out=[]
    for i in range(9):
        cell=im.crop((round(i%3*wi/3),round(i//3*hi/3),round((i%3+1)*wi/3),round((i//3+1)*hi/3)))
        rgb=np.array(cell)
        a=rgb[:,:,3]
        # Sprite-sheet prep: retain generated alpha only within original connected
        # silhouette plus 3px antialias margin; remove tiny background alpha noise.
        lab,n=ndi.label(a>64,structure=np.ones((3,3)));counts=np.bincount(lab.ravel());counts[0]=0
        mask=lab==np.argmax(counts);mask=ndi.binary_dilation(mask,iterations=3)
        rgb[:,:,3]=np.where(mask,a,0)
        cell=Image.fromarray(rgb)
        y,x=np.where(mask & (a>64));y0,y1=y.min(),y.max()+1
        if kind=='walk':
            band=(a[y0+int((y1-y0)*.43):y0+int((y1-y0)*.60)]>100)
        else:
            band=a[max(y0,y1-45):y1]>100
        _,xx=np.where(band);center=(np.quantile(xx,.12)+np.quantile(xx,.88))/2
        scaled=cell.resize((round(cell.width*SCALE),round(cell.height*SCALE)),Image.Resampling.LANCZOS)
        frame=Image.new('RGBA',(W,H))
        frame.alpha_composite(scaled,(round(W/2-center*SCALE),round(447-y1*SCALE)))
        out.append(frame)
    return out
turn=load_cells('turn','stand')
step=load_cells('step','walk')
# Heel anchor at phase 2 of this source sheet is 12px left of the
# neighbouring support phase. Translate the whole cel (no deformation).
f=Image.new('RGBA',(W,H));f.alpha_composite(step[2],(12,0));step[2]=f
def contact(frame):
    a=np.asarray(frame.getchannel('A'));yy,xx=np.where(a>64);bottom=yy.max()
    sy,sx=np.where(a[max(0,bottom-18):bottom+1]>100)
    return [round(float((sx.min()+sx.max())/2/W*100),2),round(float((H-1-bottom)/H*100-8.5),2),round(float(max(20,(sx.max()-sx.min())/W*100+10)),2)]
def save(mode,frames):
    cols=4;rows=(len(frames)+cols-1)//cols
    atlas=Image.new('RGBA',(W*cols,H*rows))
    for k,f in enumerate(frames):atlas.alpha_composite(f,((k%cols)*W,(k//cols)*H))
    atlas.save(P/f'r193-window-{mode}.webp',quality=94,method=4,alpha_quality=100)
    frames[0].save(P/f'r193-window-{mode}-poster.webp',quality=95,method=4,alpha_quality=100)
    return dict(count=len(frames),cols=cols,rows=rows,x=0,y=0,w=W,h=H,canvasW=W,canvasH=H,contact=[contact(f) for f in frames])
# Keep a calm blocked-stairs guard. After victory, turn left, take one grounded
# side step, then face away towards the real window with hands behind his back.
guard=[turn[0],turn[0],turn[0]]
route=turn[:4]+step+turn[5:7]
activity=[turn[6],turn[7],turn[8],turn[6]]
q={k:save(k,v) for k,v in [('guard',guard),('route',route),('activity',activity)]}
# Matching portrait from same drawn cel. Upper torso/head crop, alpha preserved.
portrait=turn[0].crop((78,12,306,240)).resize((256,256),Image.Resampling.LANCZOS)
portrait.save(P/'r193-window-portrait.webp',quality=95,method=4,alpha_quality=100)
(ROOT/'q.json').write_text(json.dumps(q,separators=(',',':')))
# Support boot local atlas heel x coordinates, measured on the review sheet.
# At frame 7 the leading heel lands; then it is the fixed support. All
# displacement is synchronized to cel indices, never interpolated.
rear={4:217,5:241,6:245,7:247}
lead={7:121,8:155,9:176,10:190,11:205,12:207}
step_offsets=[0,24,28,30,64,85,99,114,116]
root_pixels=[0]*4+step_offsets+[116,116]
assert len(root_pixels)==len(route)
m={k:{'count':v['count'],'w':v['w'],'h':v['h'],'cols':v['cols'],'rows':v['rows']} for k,v in q.items()}
m['guard'].update(duration=6.0,holds=[6000,0,0])
m['route'].update(duration=1.4,fps=10,turnN=4,walkN=9,endN=2,setupN=0,path=[x/116 for x in root_pixels],pathX=[x/116 for x in root_pixels],rootPixels=root_pixels)
m['activity'].update(duration=6.2,holds=[2100,700,1400,2000])
metadata={'q':q,'m':m,'placement':{'x':65,'y':55.5,'height':25,'stepPixels':-116},'contacts':{'rear':rear,'lead':lead},'sourceNotes':'Original hand-painted full-body 2D cels; exact standing pose under player challenge, one planted left step, then turns back-left to quietly observe window. Stable height, no limb warping or independent interpolation. Both heel anchors remain fixed in screen space while supporting weight.'}
(ROOT/'metadata.json').write_text(json.dumps(metadata,indent=2))
# Exact pixel-space shoe measurement sheet, from genuine packed phase frames.
out=Image.new('RGB',(W*3,190*3),'#414141');d=ImageDraw.Draw(out)
for i,f in enumerate(step):
    crop=f.crop((0,330,W,480));x=i%3*W;y=i//3*190;out.paste(crop,(x,y),crop);d.text((x+4,y+153),str(i),fill='white')
    for n in range(0,W,16):
        d.line((x+n,y+153,x+n,y+163),fill='grey')
        if n%32==0:d.text((x+n,y+164),str(n),fill='white')
out.save(ROOT/'boots.png')
# contact sheet for complete art and pose review.
for name,seq in [('guard',guard),('route',route),('activity',activity)]:
    w,h=192,240;c=5;r=(len(seq)+c-1)//c
    im=Image.new('RGB',(w*c,h*r),'#4d4140')
    for i,f in enumerate(seq):
        f=f.resize((w,h),Image.Resampling.LANCZOS);im.paste(f,(i%c*w,i//c*h),f)
    im.save(ROOT/f'{name}-review.jpg',quality=93)
