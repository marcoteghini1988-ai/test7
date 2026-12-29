from PIL import Image
from scipy.ndimage import distance_transform_edt,binary_fill_holes,binary_erosion,label
import numpy as np
from pathlib import Path
P=Path('/tmp/r189-reader-tech')
# Crop distinct original generated orthographic views. Texture bleeding beyond
# the precise silhouette is filled from the nearest *on-character* texel.
for role,ranges in {'reader':[(0,560),(590,930),(960,1536)],'tech':[(0,570),(600,940),(960,1536)]}.items():
 a=np.array(Image.open(P/f'{role}-turnaround.png').convert('RGB'))
 for view,(x0,x1) in zip(['front','side','back'],ranges):
  q=a[:,x0:x1,:].copy();mask=(q.min(2)<209)&(q.mean(2)<228)
  cc,num=label(mask);size=np.bincount(cc.ravel());size[0]=0;mask=cc==size.argmax();mask=binary_erosion(binary_fill_holes(mask),iterations=4)
  iy,ix=distance_transform_edt(~mask,return_distances=False,return_indices=True);filled=q[iy,ix]
  Image.fromarray(filled).save(P/f'{role}-{view}-texture.png')
  y,x=np.where(mask);print(role,view,q.shape,'bbox',x.min()+x0,y.min(),x.max()+x0,y.max())
