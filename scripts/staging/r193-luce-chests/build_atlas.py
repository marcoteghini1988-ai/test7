"""Luce 3 chests: preserve the exact closed body and rotate the painted cap about a fixed physical hinge.
Uses the authorized existing sprite paintings as texture plates; no synthesized shapes replace the artwork.
"""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np, math, json
ROOT=Path(__file__).parent
D=ROOT/'dist-stage/campagna/scelte-luce'
OUT=ROOT/'dist-stage/campagna/r134-chests/atlas'
OUT.mkdir(exist_ok=True,parents=True)
S=3
# Exact body front edge and direction of rear hinge traced from original closed side faces.
# The separate open plates for left and right originally faced the OTHER way, so only
# their cavity/under-lid texture is mirrored; the closed body's pixels never move.
CFG=[
 dict(C=(146,111),O=(162,183),H=[(17,34),(142,34)],F=[(4,51),(135,50)],body=[(0,51),(4,51),(135,50),(146,34),(146,111),(0,111)],
      cap=[(0,0),(146,0),(146,34),(135,50),(4,51),(0,51)], cavity=[(27,83),(147,83),(142,124),(8,121)], underside=[(13,36),(143,36),(147,83),(27,83)], mirror=True),
 dict(C=(141,111),O=(157,176),H=[(14,32),(128,32)],F=[(5,51),(136,51)],body=[(0,51),(141,51),(141,111),(0,111)],
      cap=[(0,0),(141,0),(141,51),(0,51)], cavity=[(15,80),(143,80),(148,121),(9,121)], underside=[(12,35),(146,35),(143,80),(15,80)], mirror=False),
 dict(C=(149,111),O=(165,185),H=[(4,34),(132,34)],F=[(13,51),(144,50)],body=[(0,34),(13,51),(144,50),(149,50),(149,111),(0,111)],
      cap=[(0,0),(149,0),(149,50),(144,50),(13,51),(0,34)], cavity=[(12,87),(132,85),(151,127),(23,130)], underside=[(22,37),(151,36),(132,85),(12,87)], mirror=True)
]
def rgba(p): return np.array(Image.open(p).convert('RGBA'))
def layer(a,pts):
    out=a.copy();m=Image.new('L',(a.shape[1],a.shape[0]));ImageDraw.Draw(m).polygon([tuple(x) for x in np.rint(pts).astype(int)],fill=255);mask=np.asarray(m)
    out[:,:,3]=(out[:,:,3].astype(np.uint16)*mask//255).astype(np.uint8)
    return out
def over(dst,src,opacity=1):
    a=src[:,:,3:4].astype(np.float32)/255*opacity; b=dst[:,:,3:4].astype(np.float32)/255
    v=a+b*(1-a)
    dst[:,:,:3]=np.divide(src[:,:,:3]*a+dst[:,:,:3]*b*(1-a),v,out=np.zeros_like(dst[:,:,:3],dtype=np.float32),where=v>0).astype(np.uint8)
    dst[:,:,3]=np.clip(v[:,:,0]*255,0,255).astype(np.uint8)
def warp_quad(src,src_pts,dst_pts,size):
    dst_pts=np.asarray(dst_pts,np.float32)
    if area(dst_pts)<.2:return np.zeros((size[1],size[0],4),np.uint8)
    src=layer(src,src_pts)
    rows=[];vec=[]
    for (x,y),(u,v) in zip(dst_pts,src_pts):
        rows.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);vec.extend([u,v])
    M=np.linalg.solve(rows,vec)
    return np.array(Image.fromarray(src).transform(size,Image.Transform.PERSPECTIVE,tuple(M),Image.Resampling.BICUBIC))
def area(a):
    x=a[:,0];y=a[:,1]
    return abs(.5*(np.dot(x,np.roll(y,1))-np.dot(y,np.roll(x,1))))
def affine(src,dst,points,size):
    # Inverse mapping from local destination vertices to source texture.
    m=np.linalg.solve(np.column_stack([dst,np.ones(3)]),points).T
    return np.array(Image.fromarray(src).transform(size,Image.Transform.AFFINE,tuple(m.flatten()),Image.Resampling.BICUBIC))
def paint_triangle(dst,src,points,dest):
    # Crop affine warp to local triangle extents. A small raster overlap prevents seams.
    points=np.array(points,np.float32);dest=np.array(dest,np.float32)
    if area(dest)<.1:return
    minx=max(0,math.floor(dest[:,0].min())-2);miny=max(0,math.floor(dest[:,1].min())-2)
    maxx=min(dst.shape[1],math.ceil(dest[:,0].max())+3);maxy=min(dst.shape[0],math.ceil(dest[:,1].max())+3)
    if maxx<=minx or maxy<=miny:return
    dd=dest-[minx,miny]
    patch=affine(src,dd,points,(maxx-minx,maxy-miny))
    center=dd.mean(0); vv=dd-center; dd+=vv/np.maximum(np.linalg.norm(vv,axis=1)[:,None],1)*.7
    m=Image.new('L',(patch.shape[1],patch.shape[0]));ImageDraw.Draw(m).polygon([tuple(x) for x in np.rint(dd).astype(int)],fill=255);mask=np.asarray(m)
    patch[:,:,3]=(patch[:,:,3].astype(np.uint16)*mask//255).astype(np.uint8)
    over(dst[miny:maxy,minx:maxx],patch)
def render(i):
    c=CFG[i];cw,ch=c['C'];W,B=c['O'];sc=W/cw;ty=B-ch*sc
    closed=rgba(D/f'luce-chest{i}-r134-closed.webp');op=rgba(D/f'luce-chest{i}-open.webp')
    if c['mirror']:op=np.fliplr(op).copy()
    def target(p):return np.array([(p[0]*sc)*S,(p[1]*sc+ty)*S],np.float32)
    size=(W*S,B*S)
    def fixed_image(src):
        return np.array(Image.fromarray(src).transform(size,Image.Transform.AFFINE,(1/(sc*S),0,0,0,1/(sc*S),-ty/sc),Image.Resampling.BICUBIC))
    base=fixed_image(layer(closed,c['body']))
    H=np.array(c['H'],np.float32);F=np.array(c['F'],np.float32)
    # This cavity is always behind the original front panel and uses the aligned painted open texture.
    cavity=warp_quad(op,c['cavity'],[target(p) for p in (H[0],H[1],F[1],F[0])],size)
    fixed=np.zeros((size[1],size[0],4),np.uint8);over(fixed,cavity);over(fixed,base)
    cap=layer(closed,c['cap'])
    # Inverse-project lid painting into the lid's fixed (u, depth, crown) coordinates.
    # Rotation occurs at the rear hinge. This mapping is identity at theta=0.
    hscale=55
    def vert(x,y):
        d=.18+.82*np.clip((y-1)/50,0,1)
        v=H+d*(F-H)
        u=(x-v[0,0])/(v[1,0]-v[0,0])
        h=H[0]+u*(H[1]-H[0]);f=F[0]+u*(F[1]-F[0])
        z=(h[1]+d*(f[1]-h[1])-y)/hscale
        return u,d,z
    def project(v,A):
        u,d,z=v;h=H[0]+u*(H[1]-H[0]);f=F[0]+u*(F[1]-F[0])
        D=d*math.cos(A)-z*math.sin(A);Z=d*math.sin(A)+z*math.cos(A)
        return target(h+D*(f-h)+np.array([0,-hscale*Z]))
    faces=[]
    # small mesh in the original lid painting, not a series of independent generated shots
    for iy in range(12):
        y0,y1=iy*53/12,(iy+1)*53/12
        for ix in range(20):
            x0,x1=ix*cw/20,(ix+1)*cw/20
            p=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
            for tri in [(0,1,3),(1,2,3)]:
                src=[p[k] for k in tri];faces.append((src,[vert(*a) for a in src]))
    frames=[]
    closed_fixed=fixed_image(closed)
    front_y=round((max(y for x,y in c['F'])*sc+ty)*S)+5
    for n in range(36):
        p=n/35;A=p*math.radians(96)
        if n==0:
            dst=closed_fixed.copy()
        else:
            dst=fixed.copy()
            outer=np.zeros_like(dst)
            for src,v in faces:
                pp=[project(a,A) for a in v]
                paint_triangle(outer,cap,src,pp)
            over(dst,outer)
            # The underside becomes visible only after the cap has passed edge-on.
            # Its own texture is an original painted asset, locked to precisely the same axle.
            top=[project((0,1,0),A),project((1,1,0),A)]
            bottom=[project((0,0,0),A),project((1,0,0),A)]
            if top[0][1] < bottom[0][1]:
                under=warp_quad(op,c['underside'],[top[0],top[1],bottom[1],bottom[0]],size)
                blend=min(1,(bottom[0][1]-top[0][1])/(4*S))
                over(dst,under,blend)
        # The original body face stays byte-for-byte identical through every pose.
        dst[front_y:]=closed_fixed[front_y:]
        im=Image.fromarray(dst,'RGBA').resize((W,B),Image.Resampling.LANCZOS)
        frames.append(im)
    for bank in range(2):
        tex=Image.new('RGBA',(W*6,B*3))
        for k in range(18):
            tex.alpha_composite(frames[bank*18+k],((k%6)*W,(k//6)*B))
        tex.save(OUT/f'luce{i}-{bank}.webp',lossless=True,method=4)
    # preview at actual resolution and magnified contact sheet, no change to scene code.
    return frames
if __name__=='__main__':
    allframes=[render(i) for i in range(3)]
    # Separate fallback endpoint outputs. Archive the original input paintings
    # (R192 commit) before copying these to the existing *-open.webp paths.
    endpoints=ROOT/'endpoints';endpoints.mkdir(exist_ok=True)
    for i,frames in enumerate(allframes):frames[-1].save(endpoints/f'luce-chest{i}-open.webp',lossless=True,method=4,exact=True)
    board=Image.new('RGB',(6*330,3*380),'#392e26');d=ImageDraw.Draw(board)
    for i,frames in enumerate(allframes):
        for j,k in enumerate([0,5,11,18,26,35]):
            im=frames[k].resize((frames[k].width*2,frames[k].height*2));x=j*330;y=i*380
            board.paste(im,(x,y),im);d.text((x+4,y+4),str((i,k)),fill='white')
    board.save(ROOT/'preview.jpg',quality=93)
    # actual scene contact sheet of all three chests in their unchanged native positions
    room=Image.open(D/'luce-room-base-r134.webp').convert('RGBA')
    spots=[(201,655),(442,662),(680,653)]
    for k in [0,11,18,35]:
        v=room.copy()
        for i in range(3):v.alpha_composite(allframes[i][k],spots[i])
        v.thumbnail((500,750));v.save(ROOT/f'room-{k}.png')
