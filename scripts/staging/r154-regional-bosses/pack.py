#!/usr/bin/env python3
"""Pack full-definition, native official boss renders without upscaling or silhouette cuts."""
from pathlib import Path
import json, hashlib
from PIL import Image,ImageChops
D=Path(__file__).resolve().parent
ids=[2,3,6,7,11,14,19]
city={2:'fuoco',3:'acqua',6:'ombra',7:'metallo',11:'ghiaccio',14:'vento',19:'terra'}
out=D/'art';out.mkdir(exist_ok=True)
manifest={};figures=[]
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for id in ids:
 p=D/'renders'/f'boss-{id}.png'
 im=Image.open(p).convert('RGBA');assert im.size==(850,1150)
 bbox=im.getchannel('A').point(lambda a:255 if a>1 else 0).getbbox()
 assert bbox and bbox[0]>7 and bbox[1]>7 and bbox[2]<im.width-7 and bbox[3]<im.height-7,(id,bbox)
 l,t,r,b=bbox;w,h=r-l,b-t
 assert h>=730 and (h>=1000 or w>=790),(id,bbox,'not true HD')
 # Retain exact pixels and native 3D-projected proportions; 4px of alpha around body.
 standing=im.crop((l-4,t-4,r+4,b+4))
 assert standing.getchannel('A').point(lambda a:255 if a>1 else 0).getbbox()==(4,4,w+4,h+4)
 stand=out/f'boss-{id}-standing.webp';standing.save(stand,'WEBP',lossless=True,method=6,exact=True)
 # Dialogue portrait uses actual same model upper-body detail, not the old
 # arena illustration or a fake separate face. Idra keeps its three heads.
 cut=round(h*(.56 if id==11 else .43))
 portrait=im.crop((l-4,t-4,r+4,t+cut))
 port=out/f'boss-{id}-portrait.webp';portrait.save(port,'WEBP',lossless=True,method=6,exact=True)
 manifest['art/'+stand.name]=sha(stand);manifest['art/'+port.name]=sha(port)
 figures.append({'id':id,'city':city[id],'source':sha(D/'source'/f'boss-character-{id}.glb'),'nativeRender':list(im.size),'alphaBounds':list(bbox),'standingSize':list(standing.size),'portraitSize':list(portrait.size)})
(D/'files.json').write_text(json.dumps({'files':manifest,'figures':figures,'gravity':'official boss:null'},separators=(',',':')))
print(json.dumps(figures,indent=2))
