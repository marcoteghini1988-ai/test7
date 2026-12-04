"""Original Counter FX sprites, generated from 3-D optical density + disk emission.
No game/card art is baked into overlays. Run from any path with Pillow, numpy, scipy.
"""
from pathlib import Path
import numpy as np
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
P=Path(__file__).resolve().parents[2]/'public/assets/counter-vfx/b'
P.mkdir(exist_ok=True,parents=True)
rng=np.random.default_rng(1081)
L=rng.random((64,64,64), dtype=np.float32)
def n3(x,y,z):
    a=np.broadcast_arrays(x,y,z)
    return map_coordinates(L,np.stack(a),order=1, mode='grid-wrap',prefilter=False)
def fb(x,y,z):
    return .52*n3(x,y,z)+.26*n3(x*2.08+13,y*2.08+3,z*2.08-11)+.13*n3(x*4.22-7,y*4.22+6,z*4.22+4)+.065*n3(x*8.6,y*8.6,z*8.6)+.025*n3(x*17.4,y*17.4,z*17.4)
def save(a,fn,quality=91):
    Image.fromarray((np.clip(a,0,1)*255).astype('uint8'),'RGBA').save(P/fn,quality=quality,method=6,alpha_quality=100)
def volume():
    N=140; Q=42
    g=np.linspace(-1.25,1.25,N,dtype=np.float32)
    z,y,x=np.meshgrid(np.linspace(-1.1,1.1,Q,dtype=np.float32),g,g,indexing='ij')
    atlas={key:np.zeros((2*N,4*N,4),np.float32) for key in ['billows','vapor','darkmatter']}
    for i in range(8):
        s=rng.uniform(-15,15,3)
        f=fb(x*3+s[0],y*3+s[1],z*3+s[2])
        warp=n3(x*2+2+s[0],y*2+s[1],z*2+s[2])-.5
        r=np.sqrt((x+.22*warp)**2+(y+.2*np.sin(3*x+s[0]))**2+(z+.2*warp)**2)
        d=np.clip((.65-r+(f-.48)*1.95)*4,0,1)*(.18+.82*f)
        # Approximate single scattering by integrating optical depth from upper left.
        light_d=np.zeros_like(d)
        for k in [1,2,4,7,10]:
            light_d+=np.roll(d,(k,2*k,k),axis=(0,1,2))*.54
        direct=np.exp(-light_d*1.35)
        edge=np.clip(-np.gradient(d,axis=1)*3.2-np.gradient(d,axis=2)*1.4-d*.13,0,1)
        alpha=np.exp(-d*.31)
        through=np.cumprod(alpha,axis=0)
        transmit=np.concatenate([np.ones_like(through[:1]),through[:-1]],axis=0)
        w=(1-alpha)*transmit
        A=w.sum(axis=0)
        I=(w*(.10+.76*direct+.31*edge+.09*f)).sum(axis=0)/np.maximum(.00001,A)
        I=np.clip((I-.09)*1.8,0,1)
        for k,(lo,hi) in dict(billows=([.16,.22,.24],[.92,.94,.87]),vapor=([.31,.24,.14],[1.,.92,.64]),darkmatter=([.022,.013,.047],[.59,.48,.74])).items():
            col=np.array(lo)+(np.array(hi)-lo)*np.power(I[...,None],.8)
            im=np.dstack((col,np.minimum(A,.993)))
            atlas[k][i//4*N:(i//4+1)*N,i%4*N:(i%4+1)*N]=im
    for k in atlas:save(atlas[k],k+'.webp',91)
def disks():
    W,H=304,164; frames=16
    x,y=np.meshgrid(np.linspace(-2.02,2.02,W),np.linspace(-1.1,1.1,H))
    atlas=np.zeros((H*4,W*4,4),np.float32)
    for k in range(frames):
        t=k/frames*np.pi*2
        # Camera-space sheet tilted toward viewer. Gravitationally lensed upper & lower
        # images of far hemisphere are attenuated against the direct foreground disk.
        col=np.zeros((H,W,3)); alpha=np.zeros((H,W))
        def emit(radius,phi,mask,amp,variant):
            nonlocal col, alpha
            az=phi + 1.65*np.log(np.maximum(radius,.25))
            n=fb(np.cos(az)*5.4+t*0+radius*8,np.sin(az)*5.4+radius*4,np.cos(t)*1.2+np.sin(t+az)*1.3+variant*9)
            stripe=.40+.36*np.cos(radius*56+4*np.sin(az*2+t)+7*(n-.5))+.17*np.cos(radius*105+az*3+t+4*n)
            env=np.exp(-((radius-1.11)/.34)**2)*np.clip((radius-.68)/.16,0,1)
            dop=.50+.5*(.5+.5*np.cos(phi+2.55))**2
            val=mask*env*amp*dop*(.27+.85*np.maximum(0,stripe))*(.60+.75*n)
            heat=np.clip((1.28-radius)*2.1+dop*.39+stripe*.3,0,1)
            c=np.stack((.32+heat*.66,.14+.72*heat**2,.75+.24*heat),axis=-1)
            col+=c*val[...,None];alpha=np.maximum(alpha,np.clip(val*1.8,0,.98))
        r=np.hypot(x,y)
        horizon=.395
        # Background Einstein image with anisotropic brightness, dark recess, no uniform circle.
        for sign,flatten,strength in [(-1,.74,.98),(1,.35,.29)]:
            v=y*sign; radius=np.hypot(x/.86,v/flatten)
            emit(radius,np.arctan2(v/flatten,x/.86),np.clip(v*20+0.07,0,1),strength,1+sign)
        inside=np.clip((horizon+.04-r)/.09,0,1)**1.4
        col*=1-inside[...,None]; alpha=np.maximum(alpha,inside*.94)
        rr=np.hypot(x,(y-.115)/.15)
        emit(rr,np.arctan2((y-.115)/.15,x),np.clip((y+.03)*13+.35,0,1)+.09*(1-inside),1.35,4)
        photon=np.exp(-((r-horizon)/.019)**2)*(.09+.2*(.5+.5*np.sin(np.arctan2(y,x)-2)))
        col+=photon[...,None]*np.array([.68,.37,1])
        bloom=gaussian_filter(col,(4.1,4.1,0))*.78+gaussian_filter(col,(12,12,0))*.32
        col+=bloom; alpha=np.maximum(alpha,np.max(bloom,axis=2)*1.4)
        # RGB straight-alpha; preserve linear-light bloom on the bright board.
        alpha=np.maximum(alpha,np.clip(np.max(col,axis=2)*.85,0,1))
        C=np.clip(col/(alpha[...,None]+.0001),0,1)**.78
        alpha*=np.clip((1.10-abs(y))/.13,0,1)**1.25
        atlas[k//4*H:(k//4+1)*H,k%4*W:(k%4+1)*W]=np.dstack((C,alpha))
    save(atlas,'lensing-disk.webp',92)
def light():
    # Projector beam uses turbulent suspended dust and independent aperture blades.
    W,H=240,320
    y,x=np.meshgrid(np.linspace(0,1,H),np.linspace(-1,1,W),indexing='ij')
    width=.025+.81*y
    side=x/width; angle=np.arctan2(x,y*1.5+.025)
    beams=.55+.23*np.cos(angle*22+.3)+.19*np.sin(angle*58-.8)+.11*np.cos(angle*101)
    dust=fb(x*3.2+5,y*6+19,3.8)*.8+.28
    alpha=(np.clip(1-abs(side)**2,0,1)**1.7)*np.clip(y*16,0,1)*(1-y**2.5)**1.5*beams*dust
    rgb=np.zeros((H,W,4)); rgb[:,:,:3]=np.stack((.68-.14*y,.86-.12*y,1.-.05*y),-1);rgb[:,:,3]=np.clip(alpha*1.78,0,1)
    save(rgb,'photonic-volume.webp')
if __name__=='__main__':volume();disks();light()
