#!/usr/bin/env python3
"""Replay additive R158 regional native-HD registry over final R157 shared loader.
Only complete cities, Acqua/Luce/Fulmine excluded. Existing P sites, rails, work
routes, economy and stage interfaces unchanged. Native rotational turn logic
uses R157 canonical 682-frame clips, per-role measured contacts and 320×384 cels."""
from pathlib import Path
import json,sys,shutil
base=Path(sys.argv[1]);src=Path(sys.argv[2])/'campagna/centrali/r158-native'
root=base/'campagna/centrali';dst=root/'r158-native';dst.mkdir(parents=True,exist_ok=True)
cities=[]
for d in sorted(src.iterdir()):
 if not d.is_dir():continue
 assert d.name in ('ombra','metallo','ghiaccio','vento','fuoco','terra','gravita')
 for side in ('crediti','energia'):
  m=json.loads((d/f'motion-{side}.json').read_text())
  assert m['qa']['wholeCels']==682 and m['qa']['samePoseBoundaries']==8
  assert len(m['tips']['work'])==142 and len(m['tips']['tool'])==148
  assert all((d/'art'/f'{d.name}-{side}-{i}.webp').exists() for i in range(11))
 shutil.copytree(d,dst/d.name,dirs_exist_ok=True);cities.append(d.name)
assert cities
manifest=dst/'manifest.json'
prior=json.loads(manifest.read_text()).get('cities',[]) if manifest.exists() else []
manifest.write_text(json.dumps({'cities':sorted(set(prior+cities))},separators=(',',':'))+'\n')
def once(s,old,new):
 assert s.count(old)==1,old
 return s.replace(old,new)
f=root/'r134-crew.mjs';s=f.read_text()
if 'R158_NATIVE_CENTRAL_REGISTRY' not in s:
 anchor="const RIG={"
 code="""// R158_NATIVE_CENTRAL_REGISTRY: lazy per-city native pose assets. Never
// touches the separately approved water or optical paths. Both role ledgers
// decode before creating a regional actor, eliminating old/new image flashes.
const r158Base=new URL('../r158-native/',base);
let r158Registry;
const r158Loads=new Map();
async function loadR158Crew(slug){
 if(!['ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'].includes(slug))return null;
 r158Registry??=fetch(new URL('manifest.json',r158Base)).then(r=>r.ok?r.json():null).catch(()=>null);
 const registry=await r158Registry;if(!registry?.cities?.includes(slug))return null;
 if(!r158Loads.has(slug)){
  const cityRoot=new URL(slug+'/',r158Base);
  r158Loads.set(slug,Promise.all(['crediti','energia'].map(async side=>{
   const m=await fetch(new URL('motion-'+side+'.json',cityRoot)).then(r=>{if(!r.ok)throw Error('Registro tecnico '+slug);return r.json()});
   if(m.qa?.wholeCels!==682||m.tips?.work?.length!==142||m.tips?.tool?.length!==148)throw Error('Registro nativo non valido');
   return [side,m];
  })).then(parts=>Object.fromEntries(parts)).catch(error=>{console.warn('Registro tecnico HD regionale',slug,error);r158Loads.delete(slug);return null;}));
 }
 return r158Loads.get(slug);
}
"""
 s=once(s,anchor,code+anchor)
 s=once(s,"function createCrew(dialog,pane,slug,id,pageCache,disposeList){","function createCrew(dialog,pane,slug,id,pageCache,disposeList,regionalMotion=null){")
 a="waterHD=slug==='acqua'&&!!acquaHD?.[rig],nativeWhole=mira2||waterHD,motion=waterHD?{...meta.rigs[rig],clips:meta.rigs.mira.clips,...acquaHD[rig]}:"
 b="waterHD=slug==='acqua'&&!!acquaHD?.[rig],regionalHD=!!regionalMotion,nativeWhole=mira2||waterHD||regionalHD,motion=regionalHD?{...meta.rigs[rig],clips:meta.rigs.mira.clips,...regionalMotion}:waterHD?{...meta.rigs[rig],clips:meta.rigs.mira.clips,...acquaHD[rig]}:"
 if 'luceNativeHD=' in s:
  a="nativeWhole=mira2||waterHD||luceNativeHD,motion=luceNativeHD?"
  b="regionalHD=!!regionalMotion,nativeWhole=mira2||waterHD||luceNativeHD||regionalHD,motion=regionalHD?{...meta.rigs[rig],clips:meta.rigs.mira.clips,...regionalMotion}:luceNativeHD?"
  s=once(s,a,b)
  s=once(s,"const atlas=(waterHD||luceNativeHD)?","const atlas=(waterHD||luceNativeHD||regionalHD)?")
  s=once(s,"const artBase=luceNativeHD?luceHDBase:","const artBase=regionalHD?new URL(slug+'/',r158Base):luceNativeHD?luceHDBase:")
 else:
  s=once(s,a,b)
  s=once(s,"const atlas=waterHD?","const atlas=(waterHD||regionalHD)?")
  s=once(s,"const artBase=waterHD?acquaBase:","const artBase=regionalHD?new URL(slug+'/',r158Base):waterHD?acquaBase:")
 s=once(s,"if(waterHD)layer.dataset.r157Rig='native-whole-rotational-3d-hd';","if(waterHD)layer.dataset.r157Rig='native-whole-rotational-3d-hd';if(regionalHD)layer.dataset.r158Rig='native-whole-rotational-3d-hd';")
 # Retain exact old routes and P geometry; fix only turn continuity/whole-stature.
 s=once(s,"function turn(desired,next){\n  if(slug==='luce'||waterHD){","function turn(desired,next){\n  if(slug==='luce'||waterHD||regionalHD){")
 s=once(s,"fromTurn=slug!=='luce'&&!waterHD;","fromTurn=slug!=='luce'&&!waterHD&&!regionalHD;")
 s=once(s,"h:(slug==='luce'||waterHD)?a.h:","h:(slug==='luce'||waterHD||regionalHD)?a.h:")
 # Explicit geometry-safe per-native-layer override. Crop/shape cannot animate.
 anchor=".luce-plant .r134-central-worker canvas{object-fit:contain;transform:none!important}"
 s=once(s,anchor,anchor+"\n.r134-crew-layer[data-r158-rig] .r134-central-worker,.r134-crew-layer[data-r158-rig] canvas{transition:none!important;animation:none!important}\n.r134-crew-layer[data-r158-rig] canvas{object-fit:contain;transform:none!important}")
 # Do not destroy/recreate actors or show old first pose during manifest fetch.
 a=""" dialog.dataset.r134Crews='true';const pageCache=new Map(),clean=[];
 for(const p of panes){const id=p.dataset.view;if(id==='crediti'||id==='energia')createCrew(dialog,p,slug,id,pageCache,clean);}
 const dispose=()=>{for(const fn of clean)fn();pageCache.clear();delete dialog.dataset.r134Crews;};
 dialog.addEventListener('close',dispose,{once:true});return {dispose};"""
 b=""" dialog.dataset.r134Crews='true';const pageCache=new Map(),clean=[];let disposed=false;
 const mount=hd=>{if(disposed||!dialog.isConnected)return;for(const p of panes){const id=p.dataset.view;if(id==='crediti'||id==='energia')createCrew(dialog,p,slug,id,pageCache,clean,hd?.[id]||null);}};
 if(['ombra','metallo','ghiaccio','vento','fuoco','terra','gravita'].includes(slug))void loadR158Crew(slug).then(mount);else mount(null);
 const dispose=()=>{disposed=true;for(const fn of clean)fn();pageCache.clear();delete dialog.dataset.r134Crews;};
 dialog.addEventListener('close',dispose,{once:true});return {dispose};"""
 s=once(s,a,b)
 f.write_text(s)
f=base/'asset-map.json';m=json.loads(f.read_text())
for p in dst.rglob('*'):
 if not p.is_file():continue
 key=str(p.relative_to(base));mime='application/json' if p.suffix=='.json' else 'image/webp'
 assert key not in m['shared']
 if key in m['paths']:assert m['paths'][key].split(';')[0]==mime
 else:m['paths'][key]=mime
f.write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n')
print('R158 native regional centrals ready:',cities)
