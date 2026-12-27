import os,re,sys,math,json
from pathlib import Path
from PIL import Image,ImageFilter,ImageDraw
import numpy as np
from scipy.ndimage import distance_transform_edt, gaussian_filter, map_coordinates, binary_erosion, label
D=Path(__file__).parent
src79=D/'r79raw/assets'; src80=D/'r80raw/assets'; output=D/'refined'
m79=json.loads((src79/'motion.json').read_text())['mira']['types'];m80=json.loads((src80/'motion.json').read_text())['mira']['types']
W,H=192,230
Y,X=np.indices((H,W),dtype='float32')

def bounds(mask):
    ys,xs=np.where(mask); return xs.min(),ys.min(),xs.max()+1,ys.max()+1

def spans(mask):
    wid=mask.shape[1]; nn=np.arange(wid); l=np.min(np.where(mask,nn,wid),axis=1).astype(float);r=np.max(np.where(mask,nn,-1),axis=1).astype(float)+1
    ok=l<r; rows=np.arange(mask.shape[0]);l=np.interp(rows,rows[ok],l[ok]);r=np.interp(rows,rows[ok],r[ok]);return l,r

# Artist-generated 8-angle image is the authoritative material and head reference.
# Existing captured poses and hand/foot coordinates are retained at their original raster grid.
design=Image.open(D/'design.png').convert('RGB'); gw,gh=design.size
refs=[]
for i in range(8):
    cell=np.array(design.crop((round((i%4)*gw/4),round((i//4)*gh/2),round((i%4+1)*gw/4),round((i//4+1)*gh/2))))
    mask=(cell.min(2)<195)
    x0,y0,x1,y1=bounds(mask); c=cell[y0:y1,x0:x1].astype(float); mm=mask[y0:y1,x0:x1]
    l,r=spans(mm); safe=binary_erosion(mm,iterations=2);near=distance_transform_edt(~safe,return_distances=False,return_indices=True)
    # nearest art pixels at antialias margin; no white matte in output silhouette
    c=np.where(safe[...,None],c,c[near[0],near[1]])
    refs.append((c,l,r,(x0,y0,x1,y1)))
    
neutral=[]
for i in range(8):
    a=np.array(Image.open(src79/f'mira-idle-{i}.webp').convert('RGBA').crop((0,0,W,H)))
    mask=a[...,3]>128; _,y0,_,y1=bounds(mask);ls,rs=spans(mask)
    neutral.append((ls,rs,y0,y1))

def heading(d,name,i):
    a=re.match(r'(?:idle|walk|stop)-(\d)$',name)
    if a:return float(a.group(1))
    a=re.match(r'turn-(plus|minus)-(\d)$',name)
    if a:
        yaw=m79[name]['yaw'][i]; return (int(a.group(2))+(1 if a.group(1)=='plus' else -1)*yaw/45.)%8
    a=re.match(r'bridge-turn-(plus|minus)-(\d)-(\d)-(?:walk|idle)$',name)
    if a:
        q=m80[name]; yaw=m79[f'turn-{a.group(1)}-{a.group(2)}']['yaw'][min(23,q['first']+i)]
        aa=(int(a.group(2))+(1 if a.group(1)=='plus' else -1)*yaw/45.)%8
        target=int(a.group(3)); delta=(target-aa+4)%8-4
        return (aa+delta*(i/3)**2)%8
    if name in ('push-3','cart-bridge','cart-release'): return 2.0
    return 3.0 # actual back-left captured work/tool

def sampled_ref(i,t,x):
    art,l,r,_=refs[i]; ry=np.clip(t*(len(l)-1),0,len(l)-1); ll=np.interp(ry,np.arange(len(l)),l); rr=np.interp(ry,np.arange(len(r)),r)
    rx=np.clip(ll+(rr-ll-1)*x,0,art.shape[1]-1)
    return np.stack([map_coordinates(art[...,c],[ry,rx],order=1,mode='nearest') for c in range(3)],axis=-1)

def s(z):return np.clip(z,0,1)
def mix(a,b,g):return a*(1-g[...,None])+b*g[...,None]

def process(img,d,name,idx):
    a=np.array(img.convert('RGBA')); rgb=a[...,:3].astype(float); alpha=a[...,3]; mask=alpha>128
    if not mask.any():return img
    _,y0,_,y1=bounds(mask); h=max(1,y1-y0); t=s((Y-y0+.2)/h)
    l,r=spans(mask)
    f=heading(d,name,idx); i=int(round(f))%8; proximity=1-2*abs(((f-i+4)%8)-4); proximity=s(proximity)
    nl,nr,ny0,ny1=neutral[i]; nY=ny0+t[:,0]*(ny1-ny0-1)
    nL=np.interp(nY,np.arange(H),nl); nR=np.interp(nY,np.arange(H),nr)
    nWidth=np.maximum(3,nR-nL)
    rawLum=.2126*rgb[...,0]+.7152*rgb[...,1]+.0722*rgb[...,2]
    # Preserve the recorded body's volumetric lighting and silhouette. Use art-based
    # cloth colors and material details, not a rigid picture across moving limbs.
    # Work jackets use an animated core, estimated from captured brown garment pixels.
    warm=(rgb[...,0]>rgb[...,1]+8)&(rgb[...,1]>rgb[...,2]+4)&(alpha>128)
    garment=(warm & (t>.16)&(t<.50))
    torsoCenter=(l+r)/2
    for yy in range(y0,y1):
        if .19 <= t[yy,0] <= .46:
            z=np.flatnonzero(garment[yy])
            if len(z)>5:
                # robust center: clipping extreme hands avoids stretching pockets
                torsoCenter[yy]=np.median(z)
    torsoCenter=gaussian_filter(torsoCenter,sigma=2)
    spanWidth=np.maximum(3,r-l)
    # Width reflects the real neutral projected body, with modest changes for breath and pivot.
    limit=np.minimum(spanWidth,nWidth*1.10)
    cl=np.maximum(l,torsoCenter-limit/2);cr=np.minimum(r,torsoCenter+limit/2)
    xnorm=s((X-cl[:,None]+.5)/np.maximum(2,(cr-cl)[:,None]))
    direct=s((X-l[:,None]+.5)/np.maximum(2,spanWidth[:,None]))
    # Face/neck mapping aligns exact row extents, retaining the original top/bottom
    # head motion, and fades during intermediate angles to avoid double facial features.
    headEnd=y0+min(30,.15*h); headT=np.where(Y<=headEnd,(Y-y0)/max(1,headEnd-y0)*.150,t)
    hrow=min(H-1,y0+10); hx=float((l[hrow]+r[hrow])/2); hw=max(8,float((r[hrow]-l[hrow]))*.72); hm=s((hw+3-abs(X-hx))/5)
    dl=np.maximum(l,hx-hw);dr=np.minimum(r,hx+hw); hd=s((X-dl[:,None]+.5)/np.maximum(2,(dr-dl)[:,None]))
    head=sampled_ref(i,s(headT),hd)
    faceMix=(1-s((t-.125)/.035))*(.32+.65*proximity)*hm
    # Keep skin shading and recorded eye/nose positions, enrich the artist texture.
    # Skin behind the collar is covered by the new uniform reference.
    faceOut=mix(rgb,head,faceMix)
    # Mid-body map to artist's upper jacket; use artist reflected details, preserve source shading.
    # The source body has a civilian hood; the dark collar remains naturally part of the uniform.
    torso=sampled_ref(i,t,xnorm)
    torsoBlend=s((t-.15)/.025)*s((.49-t)/.03)
    # In motion where arms leave torso, the source upper/jacket pixels remain independently shaded.
    core=s((X-cl[:,None])/3)*s((cr[:,None]-X)/3)
    # New navy material keeps original creases; the material values come from the painted uniform.
    navy=np.stack((rawLum*.62+10,rawLum*.76+13,rawLum*.97+18),axis=-1)
    # Dark gloves for hands and graphite steel-toe boots. Thin original tools are kept.
    tools=(np.max(rgb,axis=-1)-np.min(rgb,axis=-1)<26)&(rawLum>130)&(t>.23)&(t<.62)&(X<cl[:,None]-7)
    bodyMask=s((t-.145)/.024)*(alpha>0)
    out=mix(faceOut,navy,bodyMask)
    faceOut=out
    # Retain soft texture variations from captured source, applying generated high-vis panels/pockets.
    factor=np.clip(.92+(rawLum-55)*.0020,.78,1.20)
    torso=np.clip(torso*factor[...,None],0,255)
    w=torsoBlend*(.70+.23*proximity)*core
    out=mix(out,torso,w)
    # Preserve material boundaries with source sleeves. Wrap the actual amber shoulder
    # panel from the art around upper torso. No screen-fixed strip on raised hands.
    outerShoulder=(1-core)*s((t-.16)/.03)*s((.275-t)/.045)
    upperTex=sampled_ref(i,t,direct)
    out=mix(out,upperTex,outerShoulder*.55)
    # Lower-body reflects the actual authored utility-wear material and narrow trouser details,
    # but does not force both feet to the same horizontal height while stepping.
    lowTex=sampled_ref(i,t,direct)
    lower=(t>.49)&(t<.94)
    folded=np.clip(lowTex,0,120)
    out=mix(out,folded,lower*.26)
    # All boots remain on the exact mocap contact. Graphite steel-toe shading is sampled
    # from the generated work boot palette, not a new sprite pasted over a moving foot.
    boot=sampled_ref(i,t,direct)
    out=mix(out,np.minimum(boot,95),(t>.94)*.45)
    hand=warm&(rawLum>86)&(t>.25)&(t<.60)&((core<.30)|(t>.46)); glove=np.stack((rawLum*.23+8,rawLum*.25+10,rawLum*.30+13),axis=-1)
    out=mix(out,glove,hand*.93)
    out=mix(out,rgb,tools.astype(float))
    a[...,:3]=np.clip(out,0,255).astype('uint8')
    # The original fashion heel is inappropriate for a power-station worker.
    # Convert the short toe/heel gap to a continuous thick work-boot sole, using
    # existing alpha row endpoints and the generated boot's actual material.
    low=mask&(t>.79); components,n=label(low)
    for k in range(1,n+1):
        m=components==k
        if m.sum()<25:continue
        yy,xx=np.where(m); bot=int(yy.max())
        for row in range(max(int(yy.min())+3,bot-7),bot+1):
            xs=np.flatnonzero(m[row])
            if len(xs)<2:continue
            for u,v in zip(xs[:-1],xs[1:]):
                if 1<v-u<=7 and not np.any(mask[row,u+1:v]):
                    a[row,u+1:v,:3]=np.round(np.minimum(a[row,u,:3],a[row,v,:3])*.9).astype('uint8')
                    a[row,u+1:v,3]=max(180,min(int(alpha[row,u]),int(alpha[row,v])))
    return Image.fromarray(a,'RGBA')

def build(d,only=None):
    sub=src79 if d=='cf79' else src80; meta=m79 if d=='cf79' else m80
    dst=output/d; dst.mkdir(parents=True,exist_ok=True)
    result=[]
    for p in sorted(sub.glob('mira-*.webp')):
        name=p.stem[5:]
        if only and name not in only:continue
        im=Image.open(p).convert('RGBA'); ww,hh=im.size
        o=Image.new('RGBA',(ww,hh)); count=meta[name]['count']
        for k in range((hh//H)*8):
            box=((k%8)*W,(k//8)*H,(k%8+1)*W,(k//8+1)*H); f=im.crop(box)
            if k<count: f=process(f,d,name,k)
            o.paste(f,box[:2])
        # Pose and full-frame bounds remain exactly the captured positions. Small
        # under-sole gap fills are restricted to original boot extent.
        aa=np.array(o.getchannel('A')); bb=np.array(im.getchannel('A'))
        assert np.all(aa>=bb)
        assert np.where(aa>128)[0].min()==np.where(bb>128)[0].min() and np.where(aa>128)[0].max()==np.where(bb>128)[0].max()
        o.save(dst/p.name,'WEBP',quality=92,method=4,alpha_quality=100,exact=True)
        result.append((name,count))
    return result

if __name__=='__main__':
    if len(sys.argv)>1: build('cf79',sys.argv[1:])
    else:
        a=build('cf79'); b=build('cf80')
        print('Atlases/frames:',len(a)+len(b),sum(n for _,n in a+b))
