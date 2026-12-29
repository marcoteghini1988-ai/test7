"""Repair pure-black RGB bleed in actual opacity textures without deleting hair
cards or altering alpha. Preserve original hairstyle and native head geometry."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
D=Path(__file__).parent/'rocket'
for name in ['m009_opacity','f008_opacity']:
 src=D/(name+'_color.tga')
 if not src.exists():continue
 a=np.array(Image.open(src).convert('RGBA'));alpha=a[:,:,3].copy();l=a[:,:,:3]@np.array([.2126,.7152,.0722]);valid=(alpha>14)&(l>15)
 _,indices=distance_transform_edt(~valid,return_indices=True)
 # Exact original narrow opaque-black atlas artifact, not general dark hair.
 bad=((alpha>10)&(l<7))|(alpha<4)
 a[:,:,:3][bad]=a[indices[0][bad],indices[1][bad],:3]
 assert np.array_equal(a[:,:,3],alpha)
 Image.fromarray(a,'RGBA').save(D/(name+'-r172-native-repaired.png'))
