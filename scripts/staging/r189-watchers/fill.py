from scipy.ndimage import distance_transform_edt
from PIL import Image
import numpy as np
from pathlib import Path
p=Path('/tmp/r189-watchers')
for role in ['window','roof']:
 a=np.array(Image.open(p/(role+'-turnaround.png')).convert('RGBA')); m=a[:,:,3]>225
 # Edge pad from the nearest fully painted pixel within that projection panel.
 for l,r in [(0,590),(600,940),(950,1536)]:
  sub=a[:,l:r]; mask=m[:,l:r];idx=distance_transform_edt(~mask,return_distances=False,return_indices=True)
  colors=sub[idx[0],idx[1],:3];sub[:,:,:3]=colors;sub[:,:,3]=255
 Image.fromarray(a[:,:,:3]).save(p/(role+'-texture.png'))
