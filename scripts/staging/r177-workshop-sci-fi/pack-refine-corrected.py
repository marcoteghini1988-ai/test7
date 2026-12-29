"""Native 672×896 Gravity technician direct phase pages; exact original source rig and pose order. Original pose anchor and pose order."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,numpy as np,sys,os
D=Path(__file__).parent;role=sys.argv[1];_,city,side=role.split('-');assert side in ('mother','support');src=D/('frames-'+role);dst=D/'final'/city/side;dst.mkdir(parents=True,exist_ok=True)
old=D/'original-manifests'/f'{city}.json';oldmeta=json.loads(old.read_text());oldpart=oldmeta['frames'][side];expectedOld=oldpart.get('resolution',oldmeta['resolution']);assert expectedOld in ([504,675],[504,672],[672,896],[672,900])
W,H=(672,900) if city=='acqua' else (672,896);data=[]
for i in range(245):
 im=Image.open(src/f'{i:04d}.png').convert('RGBA');assert im.size==(W,H)
 b=im.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox();assert b and b[0]>1 and b[2]<W-1 and b[1]>2 and b[3]<H-1
 dy=0 if city=='luce' else round(H*(.913 if city=='acqua' else .900924))-b[3];assert abs(dy)<67,(i,b,dy)
 cel=Image.new('RGBA',im.size);cel.paste(im,(0,dy));b=cel.getchannel('A').getbbox();assert b[1]>0 and b[3]<H
 data.append((i,b,cel.crop(b)))
# Smaller sequential pages: limit simultaneous 0/300/800/1500/2300ms prefetch residency.
bounds=[0,27,53,79,105,126,148,171,196,220,245];frames=[None]*245;pages=[]
for n,(start,end) in enumerate(zip(bounds,bounds[1:])):
 group=data[start:end];aw=2048;px=py=3;row=0;slots={}
 for i,b,im in sorted(group,key=lambda d:(-d[2].height,d[0])):
  w,h=im.size
  if px+w+3>aw:px=3;py+=row+6;row=0
  slots[i]=(px,py);px+=w+6;row=max(row,h)
 ah=py+row+3;assert ah<4096,(n,ah)
 atlas=Image.new('RGBA',(aw,ah))
 for i,b,im in group:
  x,y=slots[i];atlas.paste(im,(x,y));frames[i]=[x,y,im.width,im.height,b[0],b[1],n]
 p=dst/(side+'.webp' if n==0 else f'{side}-p{n}.webp');atlas.save(p,quality=97,method=4,alpha_quality=100,exact=True)
 check=Image.open(p).convert('RGBA');assert check.size==(aw,ah)
 for i,b,im in group:
  x,y=slots[i];a=np.array(check.crop((x,y,x+im.width,y+im.height))).astype(np.int32);c=np.array(im).astype(np.int32);assert np.array_equal(a[:,:,3],c[:,:,3]);mask=c[:,:,3]>200;assert np.mean((a[:,:,:3][mask]-c[:,:,:3][mask])**2)<20
 pages.append({'file':p.name,'size':[aw,ah],'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'first':start,'last':end-1});print(n,aw,ah,p.stat().st_size,flush=True)
assert len(frames)==245
# Real technical boots replace civilian heels only for Luce support; re-register
# each entire native cel to its corresponding old normalized floor. No atlas
# pixels, bones, or pose frame order are changed.
if city=='luce' and side=='support':
 for i,(a,b) in enumerate(zip(oldpart['frames'],frames)):
  delta=round((a[3]+a[5])/expectedOld[1]*H)-(b[3]+b[5])
  assert abs(delta)<=4,(i,delta)
  b[5]+=delta
  assert 0<b[5] and b[5]+b[3]<H
meta={'resolution':[W,H],'file':pages[0]['file'],'size':pages[0]['size'],'frames':frames,'sha256':pages[0]['sha256'],'pages':pages}
(dst/f'frames-{side}.json').write_text(json.dumps(meta,separators=(',',':'))+'\n')
p=Image.open(src/'portrait-native.png').convert('RGBA');b=p.getchannel('A').getbbox();p.crop((max(0,b[0]-10),max(0,b[1]-10),min(p.width,b[2]+10),b[3])).save(dst/f'portrait-{side}.webp',quality=97,method=5,alpha_quality=100,exact=True)
# Preserve original native silhouette and floor anchor with minor expected subpixel rasterization differences.
oldframes=oldpart['frames'];deltas=[max(abs(a[j]/expectedOld[j%2]-b[j]/[W,H][j%2]) for a,b in zip(oldframes,frames)) for j in (2,3,4,5)]
fdelta=max(abs((a[3]+a[5])/expectedOld[1]-(b[3]+b[5])/H) for a,b in zip(oldframes,frames));
if city=='luce' and side=='support':
 # Real protective garment replaces civilian blazer/heels. Width/glove silhouette may change without stature, pose or grounding change.
 assert deltas[0]<.045 and deltas[1]<.007 and deltas[2]<.04 and deltas[3]<.007 and fdelta<.004,(deltas,fdelta)
else:assert max(deltas)<.012 and fdelta<.004,(deltas,fdelta)
report={'nativeResolution':[W,H],'poses':245,'portraitNative':[1008,1350 if city=='acqua' else 1344],'boundsNormalizedMax':deltas,'floorMax':fdelta,'pages':len(pages),'assetBytes':sum(f.stat().st_size for f in dst.iterdir()),'pageMaxDecodedBytes':max(p['size'][0]*p['size'][1]*4 for p in pages),'side':side}
(dst/'asset-report.json').write_text(json.dumps(report,indent=2)+'\n');print(report,flush=True)
