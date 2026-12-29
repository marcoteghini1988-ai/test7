"""Repair opaque black atlas gutters and transparent RGB bleed in original F004 hair.
Alpha, mesh topology, head rig and native hairstyle remain unchanged.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
p=Path(__file__).parent/'rocket'
im=Image.open(p/'f004_opacity_color.tga').convert('RGBA');a=np.array(im);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h;l=a[:,:,:3]@np.array([.2126,.7152,.0722]);alpha=a[:,:,3]
hair=(y<.69)|((x>.68)&(y<.86))
valid=hair&(alpha>12)&(l>60)&(a[:,:,0]>a[:,:,2]+12)
_,ind=distance_transform_edt(~valid,return_indices=True)
mask=hair&((l<42)|(alpha<5))
a[:,:,:3][mask]=a[ind[0][mask],ind[1][mask],:3]
assert np.array_equal(a[:,:,3],alpha)
Image.fromarray(a,'RGBA').save(p/'f004-opacity-native-repaired.png')
im=Image.open(p/'f004_head_color.tga').convert('RGB');a=np.array(im);h,w=a.shape[:2];y,x=np.mgrid[0:h,0:w];x=x/w;y=y/h;l=a@np.array([.2126,.7152,.0722]);bun=(x>.62)&(y>.62)
valid=bun&(l>60)&(a[:,:,0]>a[:,:,2]+12)
_,ind=distance_transform_edt(~valid,return_indices=True)
mask=bun&(l<42);a[mask]=a[ind[0][mask],ind[1][mask]]
Image.fromarray(a,'RGB').save(p/'f004-head-native-repaired.png')
