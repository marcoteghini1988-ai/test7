"""Experimental front/profile visual-hull head lofts based on reference atlas."""
from pathlib import Path
import numpy as np
from scipy.interpolate import LinearNDInterpolator
from scipy.ndimage import gaussian_filter
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter1d, binary_propagation, distance_transform_edt
p=Path(__file__).parent
out=p/'gusci';out.mkdir(exist_ok=True)
atlases=[np.array(Image.open(p.parent.parent/'finale-volti'/('atlante-riferimento-regia.png' if i==0 else 'atlante-profilo-regia.png')).convert('RGB')).astype(np.float32) for i in range(2)]
U,V=160,108
# Bottom of each head crop, rather than its clothing and shoulders.
ends=[(337,332),(332,330),(317,315),(327,327),(342,338),(348,348),(342,350),(324,330),(335,336)]
tops=[(5,5),(5,5),(5,5),(4,6),(4,4),(8,5),(1,3),(4,4),(10,6)]
cf=[209,207,214,209,221,212,214,204,217]
land=np.load(p/'lineamenti.npz') if (p/'lineamenti.npz').exists() else {}
for i in range(9):
 col,row=i%3,i//3
 images=[a[row*418:(row+1)*418,col*418:(col+1)*418].copy() for a in atlases]
 def profile(place):
  img=images[place]
  border=np.median(np.concatenate([img[:280,3:17],img[:280,401:415]],axis=1),axis=1)
  row_coords=np.linspace(ends[i][place],tops[i][place],V)
  span=[]
  for t,yy in enumerate(row_coords):
   y=round(yy)
   if t<=4:
    extent=43 if place==0 else 51
    mid=cf[i] if place==0 else 196
    span.append([mid-extent,mid+extent]);continue
   bg=border[min(len(border)-1,y)]
   line=np.linalg.norm(img[y]-bg,axis=1)>19
   line[:13]=False;line[-13:]=False
   xs=np.where(line)[0]
   if len(xs)<8:
    if span:span.append(span[-1]);continue
    xs=[200,218]
   # When a dangling curl is separated by empty canvas, prefer the skull-sized component.
   if place==0 and 80<y<310 and xs[-1]-xs[0]>270:xs=xs[(xs>40)&(xs<376)]
   span.append([float(xs[0]),float(xs[-1])])
  span=np.array(span,dtype=np.float32)
  span=gaussian_filter1d(span,1.05,axis=0)
  return row_coords,span
 f,fs=profile(0); q,ps=profile(1)
 angle=np.linspace(-np.pi,np.pi,U,endpoint=False);theta=np.tile(angle,(V,1))
 sn=np.sin(theta);co=np.cos(theta)
 # Keep the cheek and jaw continuous; profile records actual protrusion.
 lr=(fs[:,1]-fs[:,0])*.5;xx=(fs[:,0]+fs[:,1])*.5
 sidew=(ps[:,1]-ps[:,0])*.5;zc=(ps[:,0]+ps[:,1])*.5
 xf=xx[:,None]+sn*lr[:,None]
 xs=zc[:,None]-co*sidew[:,None]
 # Orthographic reference paints front/three-quarter from front, profiles from the side.
 front_range=np.clip((co-.16)/.59,0,1);front_range=front_range*front_range*(3-2*front_range)
 def sample(img,X,Y):
  yi=np.repeat(Y[:,None],U,axis=1)
  return np.stack([map_coordinates(img[:,:,k],[yi,X],order=1,mode='nearest') for k in range(3)],axis=-1)
 front=sample(images[0],xf,f);side=sample(images[1],xs,q)
 # Pull noisy silhouette edges in one pixel to keep backdrop from wrapping onto the head.
 front=sample(images[0],xx[:,None]+sn*lr[:,None]*.979,f)
 side=sample(images[1],zc[:,None]-co*sidew[:,None]*.976,q)
 tex=front*front_range[:,:,None]+side*(1-front_range[:,:,None])
 # Respect asymmetry: a monocle exists only on the correct side, not painted twice.
 if i==1:
  mirror=(sn>.11)&(co<.50)&(q[:,None]>122)&(q[:,None]<192)
  golden=(tex[:,:,0]-tex[:,:,2]>32)&(tex[:,:,0]>110)
  tex[mirror&golden]*=np.array([.78,.78,.85])
 # Graded density geometry, with physically protruding nose/chin copied from profile.
 nose=np.maximum(0,(np.median(ps[34:71,0])-ps[:,0]))
 z=np.linspace(0,1,V)
 levels=[0,.10,.20,.29,.40,.52,.62,.75,.86,.93,1]
 form=[.50,.50,.66,.76,.83,.88,.90,.96,.91,.72,.055]
 depthForm=[.47,.60,.69,.78,.85,.85,.89,.92,.89,.70,.055]
 rx=gaussian_filter1d(np.interp(z,levels,form),1.85)
 rz=gaussian_filter1d(np.interp(z,levels,depthForm),1.85)
 xxShift=gaussian_filter1d((xx-cf[i])/max(lr),7)*.09
 # A loft fitted to a stable jaw and cranium; only sex/age and geometry-specific features vary.
 cx=sn*rx[:,None]+xxShift[:,None]
 cz=co*rz[:,None]
 bump=lambda center,width:np.exp(-.5*((z-center)/width)**2)
 nose=(bump(.47,.043)*.16+bump(.36,.044)*.055-bump(.59,.072)*.06)[:,None]
 cz+=np.maximum(0,co)**15*nose
 cz-=np.maximum(0,co)**2*(bump(.16,.055)*.06)[:,None]
 if str(i) in land:
  n=land[str(i)][:468]
  # Retain the silhouette / hair loft, but correct the depth of skin at the
  # projected pixel it is actually painted from: nose, lips, eye sockets, jaw.
  mid=float(np.median(n[[50,280,187,411,117,346],2]))
  fit=LinearNDInterpolator(n[:,:2],np.clip((mid-n[:,2])/94.,-.22,.39),fill_value=np.nan)
  feat=fit(xf,np.broadcast_to(f[:,None],xf.shape))
  valid=np.isfinite(feat)
  weight=gaussian_filter(valid.astype(float),3.7)*np.clip((co-.25)/.54,0,1)
  feat=gaussian_filter(np.nan_to_num(feat),1.5)
  neutral=co*rz[:,None]
  cz=cz*(1-weight)+(neutral+feat*.40)*weight
 else:
  # Fulmine’s sixth technician is nonhuman and intentionally falls outside
  # the human mesh. Its forehead adds genuine blade profiles.
  k=np.maximum(0,(z-.57)/.43)[:,None]
  shell=(1+.09*np.cos(8*theta+z[:,None]*11))
  cx*=1.+k*.20*shell
  cz*=1.+k*.13*shell
 if i==5:
  cx*=1.05;bump2=bump(.49,.062)
  cz+=np.maximum(0,co)**15*(bump2*.10)[:,None]
 yy=np.tile(z[:,None],(1,U))
 verts=np.stack([cx,cz,yy],axis=-1).reshape(-1,3)
 np.savez(out/f'{i+1:02d}.npz',v=verts)
 # Extend the actual face/hair colors under the projection so grey background
 # at a silhouette (wisps, crown, neck) never becomes a patch on skin.
 for k,img in enumerate(images):
  L=img.shape[0]
  border=np.median(np.concatenate([img[:,3:14],img[:,-14:-3]],axis=1),axis=1)
  bg=np.linalg.norm(img-border[:,None,:],axis=2)<19
  bg[:,10:-10]&=(img[:,10:-10].max(axis=2)-img[:,10:-10].min(axis=2))<24
  seeds=np.zeros(bg.shape,dtype=bool);seeds[0,:]=bg[0,:];seeds[:,0]=bg[:,0];seeds[:,-1]=bg[:,-1]
  mat=binary_propagation(seeds,mask=bg)
  # Neutral photographic backdrop trapped between curls/neck and other edges.
  gray=img.max(axis=2)-img.min(axis=2)
  luma=img.mean(axis=2)
  darkRef=np.median(img[:280,2:15,:],axis=(0,1))
  plate=(np.linalg.norm(img-darkRef,axis=2)<19)&(gray<17)&(luma>62)&(luma<155)
  if i not in (1,4,8):mat |= plate
  else:mat |= plate & (np.linalg.norm(img-darkRef,axis=2)<10)
  # Two extra pixels provide good color continuation for bilinear GL sampling.
  from scipy.ndimage import binary_dilation
  mat=binary_dilation(mat,iterations=2)

  if mat.any():
   _,qidx=distance_transform_edt(mat,return_indices=True)
   img[mat]=img[qidx[0][mat],qidx[1][mat]]
 hu,hv=768,512
 va=np.linspace(0,V-1,hv)
 interp=lambda v:np.interp(va,np.arange(V),v)
 th=np.linspace(-np.pi,np.pi,hu)
 snH=np.sin(th)[None,:];coH=np.cos(th)[None,:]
 srcF=interp(xx)[:,None]+snH*interp(lr)[:,None]*.979
 srcP=interp(zc)[:,None]-coH*interp(sidew)[:,None]*.976
 def sampleH(img,x,rows):
  y=np.repeat(interp(rows)[:,None],hu,axis=1)
  return np.stack([map_coordinates(img[:,:,k],[y,x],order=1,mode='nearest') for k in range(3)],axis=-1)
 hp=np.clip((coH-.30)/.54,0,1);hp=hp*hp*(3-2*hp)
 compact=sampleH(images[0],srcF,f)*hp[:,:,None]+sampleH(images[1],srcP,q)*(1-hp[:,:,None])
 Image.fromarray(np.uint8(np.clip((255.*(np.maximum(0,compact[::-1])/255.)**.86),0,255))).save(out/f'{i+1:02d}.jpg',quality=95)
print('nine looms and atlases')
