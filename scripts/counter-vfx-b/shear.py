"""Planar slice through an oblique, turbulent air compression front.
Seeds the wind wake with ribbon-like condensation, not an outline mesh.
"""
from optics import *
W,H=316,150
x,y=np.meshgrid(np.linspace(-1.5,1.5,W),np.linspace(-1.,1.,H))
atlas=np.zeros((4*H,4*W,4),np.float32)
for k in range(16):
    t=k/16*2*np.pi
    phi=np.arctan2(y*.83,x)
    theta=phi+.3*np.sin(1.7*x+.5*np.cos(t))
    warp=fb(x*3+13+np.cos(t)*.5,y*4+10,np.sin(t))-.5
    R=np.sqrt(x*x+(y*1.14+.15*x+.14*np.sin(2.4*x))**2)
    envelope=np.clip(1.5-abs(x),0,1)*np.clip(1.6-abs(y),0,1)
    layer=np.sin((R+warp*.18)*73+2*np.sin(t+phi*2)+1.2*np.sin(3*t+phi*8))
    N=fb(x*5+.82*np.cos(t),y*6+.82*np.sin(t)+8,13+np.sin(t)*.35)
    lens=np.exp(-((R-.79+.09*np.cos(2.5*x))/ (.155+.10*N))**2)
    highlight=np.maximum(.0,np.cos(theta*2-1.6)+.25)*(.28+.88*N)
    mist=lens*(.08+np.maximum(0,layer)*.46)*highlight*(.4+N)*envelope
    # Long irregular trailing sheets peeled off the upper surface.
    flow=fb(1.2*x+.5*np.cos(t)+3,9*y+np.sin(2*x+t)*.7+np.sin(t),22)
    mist+=np.exp(-((y+.44-.10*x-.11*np.sin(x*3+t))/.28)**2)*np.maximum(0,(flow-.39)*1.6)*np.clip((x+1.35)*.9,0,1)
    feather=np.clip((1.5-np.abs(x))/.48,0,1)*np.clip((1.-np.abs(y))/.17,0,1)
    mist*=feather**1.45
    hi=np.clip(mist*3.2,0,1)
    col=np.stack((.38+.53*hi,.63+.34*hi,.71+.28*hi),-1)
    atlas[k//4*H:(k//4+1)*H,k%4*W:(k%4+1)*W]=np.dstack((col,np.minimum(1,mist*1.55)))
save(atlas,'pressure-shear.webp',90)
