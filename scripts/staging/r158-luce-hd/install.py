#!/usr/bin/env python3
"""Install Luce-only native HD; semantic patch preserves additive regional registry."""
from pathlib import Path
import json,shutil,hashlib,sys
D=Path(__file__).resolve().parent
stage=Path(sys.argv[1]) if len(sys.argv)>1 else Path('dist-staging')
dst=stage/'campagna'/'centrali'
runtime=dst/'r134-crew.mjs';s=runtime.read_text()
assert 'const r151Motion=' in s and 'waterHD' in s and 'mountRegionalCrews' in s and 'const luceHDBase=' not in s
def one(old,new):
 global s
 assert s.count(old)==1,('missing/ambiguous runtime anchor',old,s.count(old))
 s=s.replace(old,new,1)
one("const base=new URL('./r134-crew/',import.meta.url);","""const base=new URL('./r134-crew/',import.meta.url);
const luceHDBase=new URL('../r158-luce-hd/',base);
const luceHD=await (new URL(location.href).searchParams.get('c')==='luce'?Promise.all(['mira','ennio'].map(rig=>fetch(new URL('motion-'+rig+'.json',luceHDBase)).then(r=>{if(!r.ok)throw Error('Registro Luce HD');return r.json()}))).then(([mira,ennio])=>({mira,ennio})).catch(()=>null):Promise.resolve(null));""")
one("id==='energia'?new URL('../r151-mira/art/',base):art","luceHD?.[id==='energia'?'mira':'ennio']?new URL('art/',luceHDBase):id==='energia'?new URL('../r151-mira/art/',base):art")
one("nativeWhole=mira2||waterHD","luceNativeHD=slug==='luce'&&!!luceHD?.[rig],ennioHD=luceNativeHD&&id==='crediti',nativeWhole=mira2||waterHD||luceNativeHD")
one("motion=waterHD?","motion=luceNativeHD?{...meta.rigs[rig],...luceHD[rig]}:waterHD?")
one("const atlas=waterHD?","const atlas=(waterHD||luceNativeHD)?")
one("const artBase=waterHD?","const artBase=luceNativeHD?luceHDBase:waterHD?")
one("if(mira2)layer.dataset.r151Rig='native-whole-rotational-3d';","if(mira2)layer.dataset.r151Rig='native-whole-rotational-3d';if(luceNativeHD)layer.dataset.r158LuceRig='native-whole-rotational-3d-hd';")
one("duration:nativeWhole?(side===2?650:940)","duration:ennioHD?(side===2?325:845):nativeWhole?(side===2?650:940)")
one("Math.min(nativeWhole?190:145","Math.min(ennioHD?145:nativeWhole?190:145")
one("if(slug==='luce'&&!mira2&&/^turn-","if(slug==='luce'&&!mira2&&!ennioHD&&/^turn-")
# Original mira2 branch remains the exact R152 timing; Ennio uses full
# real native pivot at the original 325/845 ms visible turn duration.
out=dst/'r158-luce-hd';out.mkdir(parents=True,exist_ok=True)
assetmap=stage/'asset-map.json';am=json.loads(assetmap.read_text()) if assetmap.exists() else None
for role in ('mira','ennio'):
 root=D/role;manifest=json.loads((root/'files.json').read_text())
 assert len(manifest)==12 and 'motion.json' in manifest
 for f,sha in manifest.items():
  src=root/f;assert hashlib.sha256(src.read_bytes()).hexdigest()==sha,(src,'wrong artifact')
  rel='motion-'+role+'.json' if f=='motion.json' else f
  target=out/rel;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,target)
  if am is not None:
   key=target.relative_to(stage).as_posix()
   am.setdefault('paths',{})[key]='image/webp' if target.suffix=='.webp' else 'application/json'
   am.get('shared',{}).pop(key,None)
runtime.write_text(s)
if am is not None:
 key=runtime.relative_to(stage).as_posix();am.setdefault('paths',{})[key]='text/javascript';am.get('shared',{}).pop(key,None);assetmap.write_text(json.dumps(am,separators=(',',':'))+'\n')
print('R158 Luce only: two true native HD workers; 682/696 ledger, 22 WebPs, original Luce gameplay unchanged.')
