"""Complete the final Luce support technical garment pack verification.

R177 job rendered all 245 actual native whole-body poses and portrait and passed
every WebP exact-alpha / opaque pixel check, but prior civilian heel sole raster
bottom differed by up to 4 pixels at native 896px. Correct each whole-cel
registration to the corresponding original normalized floor. No image pixel,
pose, scene scale or arm position within cel is rescaled or warped.
"""
from pathlib import Path
from PIL import Image
import json,hashlib,sys,numpy as np
D=Path(__file__).parent
dst=Path(sys.argv[1]) if len(sys.argv)>1 else D/'ci-results/luce-support/final/luce/support'
o=json.loads((D/'original-manifests/luce.json').read_text());old=o['frames']['support']['frames'];ow,oh=o['resolution']
p=dst/'frames-support.json';raw=json.loads(p.read_text());w,h=raw['resolution'];assert [w,h]==[672,896] and len(old)==len(raw['frames'])==245 and len(raw['pages'])==10
# Preserve original raw ledger as independently reproducible evidence; no mutation to atlas bytes.
orig=dst/'frames-support-unaligned.json'
if not orig.exists():orig.write_bytes(p.read_bytes())
raw=json.loads(orig.read_text())
pages=[]
for x in raw['pages']:
 f=dst/x['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==x['sha256']
 im=Image.open(f).convert('RGBA');assert list(im.size)==x['size'];pages.append(im)
change=[];new=[]
for i,(a,b) in enumerate(zip(old,raw['frames'])):
 x,y,cw,ch,dx,dy,page=b;im=pages[page].crop((x,y,x+cw,y+ch));assert im.getchannel('A').getbbox()==(0,0,cw,ch)
 target=round((a[3]+a[5])/oh*h);delta=target-(ch+dy);change.append(delta)
 c=b.copy();c[5]+=delta;assert 0<c[5] and c[5]+ch<h and 0<=dx<dx+cw<=w and abs(delta)<=4
 new.append(c)
raw['frames']=new
deltas=[max(abs(a[j]/[ow,oh][j%2]-b[j]/[w,h][j%2]) for a,b in zip(old,new)) for j in (2,3,4,5)]
floor=max(abs((a[3]+a[5])/oh-(b[3]+b[5])/h) for a,b in zip(old,new))
assert deltas[0]<.045 and deltas[1]<.007 and deltas[2]<.04 and deltas[3]<.007 and floor<.001
assert Image.open(dst/'portrait-support.webp').width>=680
p.write_text(json.dumps(raw,separators=(',',':'))+'\n')
report={'nativeResolution':[w,h],'poses':245,'portraitNative':[1008,1344],'boundsNormalizedMax':deltas,'floorMax':floor,'pages':len(pages),'assetBytes':sum(f.stat().st_size for f in dst.glob('*.webp'))+p.stat().st_size,'pageMaxDecodedBytes':max(x['size'][0]*x['size'][1]*4 for x in raw['pages']),'side':'support','sourceArtifact':18140804047,'soleRegistrationMaxPx':max(map(abs,change)),'allAtlasPixelSHAUnchanged':True}
(dst/'asset-report.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
