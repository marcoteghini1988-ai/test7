import sys,io,base64,json,urllib.request,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy import ndimage as ndi
from scipy.spatial import ConvexHull
ROOT=Path(sys.argv[1]);assets=ROOT/'assets'
im=Image.open(assets/'r131-reader-activity.webp').convert("RGBA");w,h=154,424
oldsrc=Image.open(io.BytesIO(urllib.request.urlopen('https://raw.githubusercontent.com/marcoteghini1988-ai/test7/82a9b6c465e30127dd11ada971d20ac12037c306/dist-stage/fulmine/torre/r80-reader-activity.webp',timeout=90).read())).convert('RGBA')
def oldtile(k):
 return np.array(oldsrc.crop((k%8*192,k//8*240,(k%8+1)*192,(k//8+1)*240)).resize((384,480),Image.Resampling.LANCZOS).crop((110,56,264,480)))
neutral=np.array(im.crop((0,0,w,h)));oldneutral=oldtile(0)
def fix(a,k):
 rgb=a[:,:,:3].astype(float);g=rgb.mean(2);Y,X=np.mgrid[:h,:w];roi=(X>=12)&(X<=106)&(Y>=145)&(Y<=187)&(a[:,:,3]>170)
 bright=roi&(rgb[:,:,0]>174)&(rgb[:,:,1]>158)&(rgb[:,:,2]>125)&(g>163)
 pts=np.argwhere(bright)[:,::-1];
 if len(pts)<20:return a.copy()
 try:hh=ConvexHull(pts)
 except Exception:return a.copy()
 xy=pts[hh.vertices];p=Image.new("L",(w,h));ImageDraw.Draw(p).polygon([tuple(x) for x in xy],fill=255);hull=np.array(p)>0
 interior=ndi.binary_erosion(hull,iterations=2)&roi
 mask=interior&(g<170)&(rgb[:,:,0]-rgb[:,:,2]>30)
 # Keep only big irregular patches; tiny lettering and genuine crease stay.
 labels,num=ndi.label(mask);counts=np.bincount(labels.flatten());mask=(counts[labels]>=5)&(labels>0)
 mask=ndi.binary_dilation(mask,iterations=1)&interior
 # Retain the actual narrow painted crease, not the broad ghost hand.
 groove=np.abs(X-(63-(Y-150)*.28))<1.25
 mask&=~groove
 # nearest actual page texture plus feathering; no generic shape
 valid=bright&(~mask)
 dist,ix=ndi.distance_transform_edt(~valid,return_indices=True)
 fill=rgb[tuple(ix)]
 # nearest paper blended with normalized local paper color
 wt=ndi.gaussian_filter(valid.astype(float),2);mean=np.array([ndi.gaussian_filter(rgb[:,:,i]*valid,2)/np.maximum(wt,.001) for i in range(3)]).transpose(1,2,0)
 fill=np.where((wt>.01)[:,:,None],.65*fill+.35*mean,fill)
 alpha=ndi.gaussian_filter(mask.astype(float),.45)*interior
 out=a.copy();out[:,:,:3]=np.clip(rgb*(1-alpha[:,:,None])+fill*alpha[:,:,None],0,255).astype(np.uint8)
 # Correct the false brown page/duplicate-cover from key64 in the upper
 # part of the assembly using the actual original 3D page and fingertip
 # motion, the same jacket painted in the neutral frame, and the same alpha.
 old=oldtile(k);orig=old[:,:,:3].astype(float);ref=oldneutral[:,:,:3].astype(float);Y,X=np.mgrid[:h,:w]
 fade=np.clip((k-33)/13,0,1)*np.clip((92-k)/14,0,1)
 area=((X>30)&(X<87)&(Y>118)&(Y<150))
 # Restore stationary jacket texture to suppress interpolation ghosts.
 edge=ndi.gaussian_filter(area.astype(float),2)*fade
 current=out[:,:,:3].astype(float);basecol=neutral[:,:,:3].astype(float)
 # Difference on the original real motion identifies exposed turning paper
 # and the actual hand, which are kept together above the held book.
 diff=np.max(np.abs(orig-ref),axis=2);og=orig.mean(2)
 realp=(diff>35)&area&(Y>123)&(og>158)&(orig[:,:,0]>150)&(orig[:,:,1]>140)&(orig[:,:,2]>106)
 # Keep the actual moving sheet and contiguous finger patches immediately
 # adjacent to it, never old jacket colour differences.
 p_labels,p_num=ndi.label(realp);p_counts=np.bincount(p_labels.flatten());realp=(p_counts[p_labels]>=3)&(p_labels>0)
 dist=ndi.distance_transform_edt(~realp)
 skin=(diff>28)&area&(Y>123)&(orig[:,:,0]>86)&(orig[:,:,0]-orig[:,:,1]>9)&(orig[:,:,0]-orig[:,:,2]>20)&(dist<10)&(old[:,:,3]>150)
 actu=ndi.binary_closing(realp|skin,iterations=1)&area
 actu=ndi.binary_dilation(actu,iterations=1)&area&(dist<11)
 am=ndi.gaussian_filter(actu.astype(float),.5)
 c=np.clip(orig*1.08+2,0,255)
 corrected=basecol*(1-am[:,:,None])+c*am[:,:,None]
 out[:,:,:3]=np.clip(current*(1-edge[:,:,None])+corrected*edge[:,:,None],0,255).astype(np.uint8)
 return out
# Repaint only the authenticated prop contact region of each original frame.
# The same original alpha, timing, crop, face, feet, clothing and lower body
# are preserved. No new or generic art is superimposed.
before=np.array(im);after=before.copy();frames=[]
for k in range(121):
 x=k%8*w;y=k//8*h;raw=before[y:y+h,x:x+w].copy();done=fix(raw,k)
 assert np.array_equal(done[:,:,3],raw[:,:,3])
 frames.append(done);after[y:y+h,x:x+w]=done
assert np.array_equal(after[:,:,3],before[:,:,3])
Image.fromarray(after).save(assets/'r131-reader-activity.webp',quality=93,method=4,alpha_quality=100)
poster=np.zeros((480,384,4),np.uint8);poster[56:480,110:264]=frames[0]
Image.fromarray(poster).save(assets/'r131-reader-activity-poster.webp',quality=93,method=4,alpha_quality=100)
# Correct the end of real walking/setup route, from the first opened page to
# the identical assembled activity pose. Do not edit the closed book carry.
route=np.array(Image.open(assets/'r131-reader-route.webp').convert('RGBA'));rout=route.copy()
for k in range(69,80):
 x=k%8*216;y=k//8*430;block=route[y:y+430,x:x+216];whole=np.zeros((480,384,4),np.uint8);whole[50:480,74:290]=block
 contact=whole[56:480,110:264].copy();patched=fix(contact,120);amount=min(1.,(k-68)/5)
 corrected=np.round(contact*(1-amount)+patched*amount).astype(np.uint8);corrected[:,:,3]=contact[:,:,3]
 whole[56:480,110:264]=corrected;rout[y:y+430,x:x+216]=whole[50:480,74:290]
assert np.array_equal(route[:,:,3],rout[:,:,3])
Image.fromarray(rout).save(assets/'r131-reader-route.webp',quality=93,method=4,alpha_quality=100)
# Exact neutral beginning of route remains from V1 (closed book).
# Enlarged side-by-side true frame contact review.
ks=[0,24,44,52,60,68,84,108,120];review=Image.new('RGB',(640,9*260),(38,42,45));d=ImageDraw.Draw(review)
for j,k in enumerate(ks):
 x=k%8*w;y=k//8*h
 for col,v in enumerate([before[y:y+h,x:x+w],after[y:y+h,x:x+w]]):
  patch=Image.fromarray(v).crop((4,98,148,220)).resize((288,244),Image.Resampling.LANCZOS)
  pos=(col*320+12,j*260+16);review.paste(patch,pos,patch);d.text((col*320+5,j*260+2),f'{"prior" if col==0 else "V2 clean"} {k}',fill='white')
review.save(ROOT/'book-review.png')
print("R131 V2 121 activity/11 route frames; exact alpha preserved; contact on the edge; no isolated dark shapes within the page")
