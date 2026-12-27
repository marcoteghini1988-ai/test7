#!/usr/bin/env python3
"""Check all R128 native frame geometry and motion-compensated temporal consistency."""
import io,sys,json,urllib.request,time,os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
import cv2,numpy as np
cv2.setNumThreads(1)
BASE='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/c9e5316fe311cc575e519bdbe20641225e0d4707/dist-stage/fulmine/torre/'
NEW='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/4e61aa443bdba4829df2bdf1154d619cdc570bc0/scripts/staging/r128-torre/assets/'
OUT=Path(sys.argv[1]);OUT.mkdir(exist_ok=True,parents=True)
def get(url):
 for i in range(7):
  try:return urllib.request.urlopen(url,timeout=70).read()
  except Exception:
   if i==6:raise
   time.sleep(1.5*(i+1))
meta=json.loads(get(NEW+'r128-motion.json'))
X0,Y0=np.meshgrid(np.arange(384,dtype=np.float32),np.arange(480,dtype=np.float32))
def img(url):return np.array(Image.open(io.BytesIO(get(url))).convert('RGBA'))
def features(a):
 gray=a[:,:,:3].astype(np.float32)@np.array([.299,.587,.114],np.float32)/255;alpha=a[:,:,3].astype(np.float32)/255
 return (255*np.clip((.24+.56*gray)*alpha,0,1)).astype(np.uint8)
def warp(a,b,c):
 dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);dis.setVariationalRefinementIterations(5);f=dis.calc(features(a),features(b),None);f=cv2.resize(f,(384,480),interpolation=cv2.INTER_CUBIC)*2
 return cv2.remap(c,X0+f[:,:,0],Y0+f[:,:,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT)
def test(item):
 role,mode,q=item;n=q['count'];old=img(BASE+f'r80-{role}-{mode}.webp');new=img(NEW+f'r128-{role}-{mode}.webp')
 src=[];frames=[];iou=[];alpha_equal=[]
 for k in range(n):
  a=old[k//8*240:(k//8+1)*240,k%8*192:(k%8+1)*192];src.append(a)
  b=np.zeros((480,384,4),np.uint8);tile=new[k//q['cols']*q['h']:(k//q['cols']+1)*q['h'],k%q['cols']*q['w']:(k%q['cols']+1)*q['w']]
  b[q['y']:q['y']+q['h'],q['x']:q['x']+q['w']]=tile;frames.append(b)
  ex=cv2.resize(a,(384,480),interpolation=cv2.INTER_LANCZOS4)[:,:,3]
  aa=ex>32;bb=b[:,:,3]>32
  iou.append(float(np.count_nonzero(aa&bb)/max(1,np.count_nonzero(aa|bb))))
  alpha_equal.append(float(np.mean(ex==b[:,:,3])))
  assert iou[-1]>.997,(role,mode,k,iou[-1])
 res=[];base=[]
 pairs=[(i,i+1) for i in range(n-1)]+([(n-2,0)] if mode!='route' else [])
 for i,j in pairs:
  a=frames[i];b=warp(src[i],src[j],frames[j]);oldi=cv2.resize(src[i],(384,480),interpolation=cv2.INTER_LANCZOS4);oldj=warp(src[i],src[j],cv2.resize(src[j],(384,480),interpolation=cv2.INTER_LANCZOS4))
  mask=(a[:,:,3]>200)&(b[:,:,3]>200);mask=cv2.erode(mask.astype(np.uint8),np.ones((3,3),np.uint8))>0
  if not np.any(mask):continue
  err=np.abs(a[:,:,:3].astype(np.float32)-b[:,:,:3]).mean(2);old_err=np.abs(oldi[:,:,:3].astype(np.float32)-oldj[:,:,:3]).mean(2)
  res.append(float(err[mask].mean()));base.append(float(old_err[mask].mean()))
 worst=int(np.argmax(res));k=pairs[worst][0]
 # Native-size visual neighboring frames around worst residual, not selected flattering poses.
 cols=5;strip=Image.new('RGB',(cols*140,2*245),(40,43,45));d=ImageDraw.Draw(strip)
 ks=[max(0,min(n-1,k+i)) for i in (-2,-1,0,1,2)]
 for idx,f in enumerate(ks):
  for row,arr in enumerate((cv2.resize(src[f],(384,480),interpolation=cv2.INTER_LANCZOS4),frames[f])):
   im=Image.fromarray(arr);im.thumbnail((135,225),Image.Resampling.LANCZOS);strip.paste(im,(idx*140+(140-im.width)//2,row*245+15),im)
  d.text((idx*140+3,2),str(f),fill='white')
 d.text((3,230),'R80 original',fill='white');d.text((3,475),'R128 painted',fill='white')
 strip.save(OUT/f'{role}-{mode}-worst-motion.jpg',quality=90)
 data={'frames':n,'minSilhouetteIoU':min(iou),'minAlphaPixelEqual':min(alpha_equal),'meanResidual':float(np.mean(res)),'p95Residual':float(np.percentile(res,95)),'maxResidual':max(res),'maxFramePair':pairs[worst],'meanBaselineResidual':float(np.mean(base))}
 print(role,mode,data,flush=True)
 return role,mode,data
items=[(r,m,q) for r,ms in meta.items() for m,q in ms.items() if not os.environ.get('QA_ONLY') or r+'-'+m in os.environ.get('QA_ONLY','').split(',')]
with ThreadPoolExecutor(max_workers=2) as ex:done=list(ex.map(test,items))
report={r+'-'+m:d for r,m,d in done};(OUT/'report.json').write_text(json.dumps(report,indent=2))
assert all(d['maxResidual']<25 for d in report.values()),'Temporal residual above visual risk threshold'
print('R128 all silhouette and motion-compensated temporal checks PASS')
