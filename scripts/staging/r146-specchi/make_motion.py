"""Generate intermediate animation cels from the approved original key poses.
Motion-compensated interpolation of premultiplied color and alpha; source feet stay registered.
"""
import numpy as np, cv2
from PIL import Image,ImageDraw
from pathlib import Path
src=Path('candidate/campagna/specchi')
n=10; W,H=232,530; outW,outH=208,475;cols=10;rows=6
xx,yy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
def rgba(im):
 a=np.array(im,dtype=np.float32)/255
 a[:,:,:3]*=a[:,:,3:4];return a
def gray(a):
 col=(a[:,:,:3]+.36*(1-a[:,:,3:4]))*255
 return cv2.cvtColor(col.astype(np.uint8),cv2.COLOR_RGB2GRAY)
def flow(a,b):
 dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
 dis.setUseSpatialPropagation(True);dis.setVariationalRefinementIterations(12)
 return dis.calc(gray(a),gray(b),None)
def sample(a,f,t):
 # approximate inverse mapping through three fixed-point iterations
 mx=xx.copy();my=yy.copy()
 for _ in range(3):
  v=cv2.remap(f,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
  mx=xx-t*v[:,:,0];my=yy-t*v[:,:,1]
 return cv2.remap(a,mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def interp(a,b,f,g,t):
 A=sample(a,f,t);B=sample(b,g,1-t)
 # On a newly revealed silhouette, prefer the contributing opaque sample
 # instead of compositing a faint duplicate with the transparent background.
 wa=(1-t)*A[:,:,3:4];wb=t*B[:,:,3:4]
 alpha=np.clip((1-t)*A[:,:,3:4]+t*B[:,:,3:4],0,1)
 rgb=((1-t)*A[:,:,:3]+t*B[:,:,:3])/np.maximum(alpha,1e-6)
 out=np.concatenate([rgb,alpha],2)
 return Image.fromarray(np.uint8(np.clip(out,0,1)*255+.5),'RGBA')
for name in ['elara','orin','nessa']:
 original=Image.open(src/f'r143-{name}-pose.webp').convert('RGBA')
 keys=[original.crop((i*W,0,(i+1)*W,H)) for i in range(4)]
 order=[0,3,1,2] if name!='orin' else [0,1,2,3]
 frames=[]
 for ii,jj in zip(order,order[1:]):
  a,b=rgba(keys[ii]),rgba(keys[jj]);f,g=flow(a,b),flow(b,a)
  # Nessa's prism and both closed hands move together. The optical flow is
  # ambiguous where the bright prism overlaps the embroidered breastplate.
  # Register the handheld object and wrists as one rigid region to avoid
  # double exposure in the middle of the lift.
  if name=='nessa':
   centers={0:(119,203),3:(119,179),1:(120,140),2:(119,140)}
   def guide(field,fromc,toc):
    cx,cy=fromc;dx,dy=toc[0]-cx,toc[1]-cy
    dist=np.maximum(np.abs(xx-cx)/45,np.abs(yy-cy-5)/24)
    weight=np.clip((1.10-dist)/.35,0,1);weight=weight*weight*(3-2*weight)
    field[:,:,0]=field[:,:,0]*(1-weight)+dx*weight
    field[:,:,1]=field[:,:,1]*(1-weight)+dy*weight
   guide(f,centers[ii],centers[jj]);guide(g,centers[jj],centers[ii])
  for k in range(n):
   if k==0:im=keys[ii]
   else:im=interp(a,b,f,g,k/n)
   frames.append(im.resize((outW,outH),Image.Resampling.LANCZOS))
 frames.append(keys[order[-1]].resize((outW,outH),Image.Resampling.LANCZOS))
 frames=frames+frames[-2:0:-1];assert len(frames)==60
 atlas=Image.new('RGBA',(outW*cols,outH*rows))
 for i,im in enumerate(frames):atlas.paste(im,((i%cols)*outW,(i//cols)*outH))
 atlas.save(src/f'r146-{name}-motion.webp','WEBP',quality=90,method=6,alpha_quality=100)
 # inspect multiple middle interpolation frames at full detail
 sheet=Image.new('RGB',(outW*6,outH+22),(50,47,45));d=ImageDraw.Draw(sheet)
 for k,i in enumerate([0,5,10,15,20,25]):sheet.paste(frames[i],(k*outW,22),frames[i]);d.text((k*outW+5,4),str(i),fill='white')
 sheet.save(name+'-intermediate.jpg',quality=93)
 print(name,len(frames),atlas.size)
