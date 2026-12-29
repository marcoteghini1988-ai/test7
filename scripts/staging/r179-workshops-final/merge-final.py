"""Merge only final 2040 native role artifacts; preserve untouched exact city bytes and frame ledgers."""
from pathlib import Path
from PIL import Image
import json,hashlib,shutil,sys,subprocess
root=Path(__file__).parent.parent;D=Path(__file__).parent
new_roles={
 'fuoco':{'mother':'r176-fuoco-suit','support':'r176-fuoco-suit'},
 'fulmine':{'support':'r177-workshop-sci-fi'},
 'ghiaccio':{'mother':'r177-workshop-sci-fi','support':'r177-workshop-sci-fi'},
 'vento':{'mother':'r177-workshop-sci-fi'},
 'terra':{'mother':'r177-workshop-sci-fi'},
 'gravita':{'mother':'r178-workshop-tech-jackets','support':'r177-workshop-sci-fi'},
 'ombra':{'mother':'r177-workshop-sci-fi','support':'r178-workshop-tech-jackets'},
 'luce':{'mother':'r178-workshop-tech-jackets','support':'r177-workshop-sci-fi'},
 'acqua':{'mother':'r177-workshop-sci-fi','support':'r178-workshop-tech-jackets'},
 'metallo':{'mother':'r178-workshop-tech-jackets'}}
def gitsha(p):return subprocess.check_output(['git','hash-object',str(p)],text=True).strip()
def oldfolder(c):
 return root/'r165-vento-workshop/final' if c=='vento' else root/'r160-workshop-detail/acqua-native/artifacts-paged/acqua' if c=='acqua' else root/'r160-workshop-detail/artifacts-paged'/c
manifest={};reports={}
for city in (sys.argv[1:] or list(new_roles)):
 old=oldfolder(city);meta=json.loads((old/'frames.json').read_text());prev=json.loads((old/'frames.json').read_text());out=D/'final'/city;out.mkdir(parents=True,exist_ok=True);reports[city]={};blobs={}
 for side,source in new_roles[city].items():
  # Each artifact extracted separately per exact role.
  artifact=root/source/'ci-results'/f'{city}-{side}'/'final'/city/side
  if not artifact.is_dir():raise FileNotFoundError(artifact)
  part=json.loads((artifact/f'frames-{side}.json').read_text());rep=json.loads((artifact/'asset-report.json').read_text());expected=[672,900] if city=='acqua' else [672,896]
  assert part['resolution']==expected and rep['nativeResolution']==expected and len(part['frames'])==245 and rep['poses']==245 and len(part['pages'])==10
  for n,p in enumerate(part['pages']):
   f=artifact/p['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==p['sha256'];assert Image.open(f).size==tuple(p['size']);assert p['first']<=p['last'];shutil.copy2(f,out/f.name);blobs[f.name]=gitsha(out/f.name)
  for frame in part['frames']:
   x,y,w,h,dx,dy,p=frame;aw,ah=part['pages'][p]['size'];assert 0<=p<10 and 0<=x<x+w<=aw and 0<=y<y+h<=ah and dx>=0 and dy>=0 and dx+w<=expected[0] and dy+h<=expected[1]
  portrait=artifact/f'portrait-{side}.webp';assert Image.open(portrait).width>=680;shutil.copy2(portrait,out/portrait.name);blobs[portrait.name]=gitsha(out/portrait.name)
  meta['frames'][side]=part;reports[city][side]=rep
 if city in ('luce','acqua'):meta['resolution']=[672,900] if city=='acqua' else [672,896]
 for side in ('mother','support'):
  if side not in new_roles[city]:assert meta['frames'][side]==prev['frames'][side],(city,side)
 meta['source']='R176/R177/R178 native 2040 workshop costume + face materials on original weighted 245 poses. Per-actor native 672px, original confirmed counterpart unchanged where applicable; alpha exact phased pages.'
 (out/'frames.json').write_text(json.dumps(meta,separators=(',',':'))+'\n');blobs['frames.json']=gitsha(out/'frames.json');manifest[city]=blobs
 print(city,'updated',list(new_roles[city]),'files',len(blobs),'peakPageMiB',max(r['pageMaxDecodedBytes'] for r in reports[city].values())/1048576,flush=True)
for name,data in [('local-blob-manifest.json',manifest),('asset-QA.json',reports)]:
 p=D/name;old=json.loads(p.read_text()) if p.exists() else {};old.update(data);p.write_text(json.dumps(old,indent=2)+'\n')
