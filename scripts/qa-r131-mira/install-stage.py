import io, os, sys, pathlib, hashlib, tarfile, urllib.request, json
from PIL import Image, ImageChops
import numpy as np
B="https://raw.githubusercontent.com/marcoteghini1988-ai/test7/"
PIN="82a9b6c465e30127dd11ada971d20ac12037c306"
R80="fab3ef8e105f1f7eb835291e4356227ea33ec79c"
BRIDGE="fulmine/residenti/arte/cf80/mira-cart-bridge.webp"
PUSH="fulmine/residenti/arte/cf79/mira-push-3.webp"
RELEASE="fulmine/residenti/arte/cf79/mira-cart-release.webp"
EXPECTED_BAD="5f73c7d1eb841a87f58425a6ccc618bab7e4393e54581d0a89c64f2147fca5d7"
PUSH_SHA="8616351d8827a4eb01a93476c05282d5487688344a30a0f9de65bf6e7a5d3ec8"
RELEASE_SHA="4eec19b18ae51af5e297b614866f3d0f958798bca2286f8ca1903470c672cd2f"
def download(path):
 for n in range(3):
  try:return urllib.request.urlopen(B+path,timeout=60).read()
  except Exception:
   if n==2:raise
def sha(x):return hashlib.sha256(x).hexdigest()
def get(path,root=None):return (root/path).read_bytes() if root else download(PIN+"/dist-stage/"+path)
def split(data,count):
 im=Image.open(io.BytesIO(data)).convert("RGBA");assert im.size==(1536,((count+7)//8)*230)
 return [im.crop(((i%8)*192,(i//8)*230,(i%8+1)*192,(i//8+1)*230)) for i in range(count)]
def alpha(fr):return np.array(fr.getchannel("A"),dtype=np.float32)/255
def distance(a,b):
 # Intersection/union over the actual anatomical silhouette, not RGB.
 return float(np.abs(a-b).sum()/max(1,np.maximum(a,b).sum()))
def main(root=None):
 bad=get(BRIDGE,root);assert sha(bad)==EXPECTED_BAD and len(bad)==786444, "unexpected bridge anchor"
 push=get(PUSH,root);release=get(RELEASE,root)
 assert sha(push)==PUSH_SHA and sha(release)==RELEASE_SHA, "unexpected motion source"
 raw=download(R80+"/scripts/staging/r80-centrale/bundle.tar.gz")
 assert sha(raw)=="df1c52b872a3204ef1a3de0ec945a7f10f235e8ab83f9b5c545ec87b15f4e6ec"
 tar=tarfile.open(fileobj=io.BytesIO(raw));original=tar.extractfile("./assets/mira-cart-bridge.webp").read()
 assert sha(original)=="767908646a7663c5d3c91e58449eeb6976d894ca903e1ed72ebad5f1bd6c1ad8"
 old=split(original,144); a=split(push,48);b=split(release,96)
 oa=list(map(alpha,old)); pa=list(map(alpha,a)); ra=list(map(alpha,b))
 dst=Image.new("RGBA",(1536,4140));metrics=[]
 for i in range(48):
  release_bin=((i+3)//6)%8;start=release_bin*12
  # The first frame MUST be the currently rendered push pose. The last two
  # frames are complete, same-character captured poses, chosen by comparison
  # with the original 3D bridge silhouette and constrained towards real release.
  # No mesh/image warping, no frame blending, no alpha morph or body resize.
  cand=[("push",(i+j)%48,a[(i+j)%48],pa[(i+j)%48]) for j in [-1,0,1]]+[("release",start+j,b[start+j],ra[start+j]) for j in range(3)]
  best=None
  for c1 in cand:
   for c2 in cand:
    if c1[0]=="release" and c2[0]=="push":continue
    if c2[0]!="release" or c1[0]=="release" and c2[1]<c1[1]:continue
    score=distance(oa[i*3+1],c1[3])+distance(oa[i*3+2],c2[3])+.25*(distance(pa[i],c1[3])+distance(c1[3],c2[3])+distance(c2[3],ra[start+3]))
    if best is None or score<best[0]:best=(score,c1,c2)
  frames=[a[i],best[1][2],best[2][2]]
  for j,im in enumerate(frames):
   n=i*3+j;dst.paste(im,((n%8)*192,(n//8)*230))
  metrics.append({"push":i,"chosen":[[best[1][0],best[1][1]],[best[2][0],best[2][1]]],"err":[distance(oa[i*3+j],alpha(im)) for j,im in enumerate(frames)]})
 buf=io.BytesIO();dst.save(buf,"WEBP",quality=88,method=4,exact=True);data=buf.getvalue()
 assert len(data)<786432
 decoded=Image.open(io.BytesIO(data)).convert("RGBA");decoded.load()
 assert decoded.size==(1536,4140) and decoded.getchannel("A").tobytes()==dst.getchannel("A").tobytes()
 assert all(fr.getchannel("A").getbbox() for fr in split(data,144))
 print(json.dumps({"bytes":len(data),"sha256":sha(data),"blob":hashlib.sha1(b"blob "+str(len(data)).encode()+b"\0"+data).hexdigest(),"metrics":metrics,"maxerr":max(max(v["err"]) for v in metrics)}))
 if root:(root/BRIDGE).write_bytes(data)
 return data
if __name__=="__main__":
 if len(sys.argv)>1:
  assert os.environ.get("ECLISSI_STAGE_ONLY")=="1"
  root=pathlib.Path(sys.argv[1]).resolve();assert "stag" in root.name.lower() or "collaud" in root.name.lower()
  main(root)
 else:main()
