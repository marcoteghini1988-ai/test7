#!/usr/bin/env python3
"""R151 stage only: replace Mira's complete rendered poses, not the room or business logic."""
import os,sys,json,hashlib,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
D=Path(__file__).resolve().parent
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
sha=lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
files=json.loads((D/'files.json').read_text())
assert len(files)==5 and set(files)=={'motion.json',*(f'art/luce-energia-{n}.webp' for n in range(4))}
for path,h in files.items(): assert sha(D/path)==h,('wrong asset digest',path)
motion=json.loads((D/'motion.json').read_text());assert len(motion['tips']['work'])==142 and len(motion['tips']['tool'])==148
assert motion['qa']['wholeCels']==682 and motion['qa']['samePoseBoundaries']==8
p=root/'campagna/centrali/r134-crew.mjs';s=p.read_text()
tag='// R151: Mira complete, fixed-scale native rotational rig only.'
if tag not in s:
 assert sha(p)=='e008ecd1a3e69dc278b2dc55f5cfbd2ab2402d7745c5dc7d35854c5f21fd1afb',('R151 native source drift',sha(p))
 patches=[
 ("const RIG={",tag+"\nconst r151Motion="+json.dumps({k:motion[k] for k in ('tips','contacts')},separators=(',',':'))+";\nconst RIG={"),
 ("e=makePage(new URL(key+'.webp',art));luceWarmPages.set(key,e);","e=makePage(new URL(key+'.webp',id==='energia'?new URL('../r151-mira/art/',base):art));luceWarmPages.set(key,e);"),
 ("const rig=RIG[slug]?.[id==='crediti'?0:1],motion=meta.rigs[rig];","const rig=RIG[slug]?.[id==='crediti'?0:1],mira2=slug==='luce'&&id==='energia',motion=mira2?{...meta.rigs[rig],...r151Motion}:meta.rigs[rig];"),
 ("const artBase=slug==='luce'?new URL('../r143-luce/',base):base;if(slug==='luce')layer.dataset.r143Art='native-whole-pose';","const artBase=mira2?new URL('../r151-mira/',base):slug==='luce'?new URL('../r143-luce/',base):base;if(slug==='luce')layer.dataset.r143Art='native-whole-pose';if(mira2)layer.dataset.r151Rig='native-whole-rotational-3d';"),
 ("const cut=side===2?5:rig==='mira'?12:13;","const cut=mira2?23:side===2?5:rig==='mira'?12:13;"),
 ("duration:Math.max(300,Math.round(cut*65)),age:0","duration:mira2?(side===2?650:940):Math.max(300,Math.round(cut*65)),age:0"),
 ("if(slug==='luce'&&/^turn-(?:minus|plus)-3$/.test(name)){","if(slug==='luce'&&!mira2&&/^turn-(?:minus|plus)-3$/.test(name)){"),
 ("const phase=((travel/motion.stride)%1+1)%1,window=Math.min(145,seg.duration*.27)","const phase=((travel/motion.stride)%1+1)%1,window=Math.min(mira2?190:145,seg.duration*.27)")
 ]
 for a,b in patches:
  assert s.count(a)==1,('R151 native source anchor',a)
  s=s.replace(a,b)
 p.write_text(s)
mp=root/'asset-map.json';m=json.loads(mp.read_text())
for path,h in files.items():
 if path=='motion.json':continue
 stage='campagna/centrali/r151-mira/'+path;dst=root/stage
 assert stage not in m['shared']
 dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(D/path,dst);assert sha(dst)==h;m['paths'][stage]='image/webp'
mp.write_text(json.dumps(m,separators=(',',':')))
print(json.dumps({'version':'R151 Mira native whole-body rig','crew':sha(p),'assetMap':sha(mp),'art':files,'qa':motion['qa']},indent=2))
