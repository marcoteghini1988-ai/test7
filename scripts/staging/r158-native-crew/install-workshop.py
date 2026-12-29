#!/usr/bin/env python3
"""Add R158 safe native asset registry to existing workshop, preserving city geometry and all mechanics.
Only completed paired native asset cities are registered; Acqua R155/Luce R147 deliberately excluded."""
from pathlib import Path
import json,sys,hashlib,shutil
base=Path(sys.argv[1]);src=Path(sys.argv[2])/'collaudo/officine/crew-r55/r158-native'
root=base/'collaudo/officine/crew-r55';dst=root/'r158-native';dst.mkdir(parents=True,exist_ok=True)
cities=[]
for d in sorted(src.iterdir()):
 if not d.is_dir():continue
 assert d.name not in ('acqua','luce')
 m=json.loads((d/'frames.json').read_text());assert m['resolution']==[336,448] and set(m['frames'])=={'mother','support'}
 assert all((d/p).exists() for p in ['mother.webp','support.webp','portrait-mother.webp','portrait-support.webp'])
 for side,entry in m['frames'].items():
  assert len(entry['frames'])==245 and hashlib.sha256((d/entry['file']).read_bytes()).hexdigest()==entry['sha256']
 shutil.copytree(d,dst/d.name,dirs_exist_ok=True);cities.append(d.name)
assert cities
manifest=dst/'manifest.json'
prior=json.loads(manifest.read_text()).get('cities',[]) if manifest.exists() else []
manifest.write_text(json.dumps({'cities':sorted(set(prior+cities))},separators=(',',':'))+'\n')
def once(s,old,new):
 assert s.count(old)==1,old
 return s.replace(old,new)
f=root/'crew.mjs';s=f.read_text()
if 'R158_NATIVE_WORKSHOP_REGISTRY' not in s:
 # Entry and guide use exactly the same identity; any existing Luce/Acqua branches are untouched.
 old="const url=new URL("
 index=s.index(old,s.index('function portrait(s)'));a=index+len(old)
 s=s[:a]+"s.node.dataset.r131Art==='r158'?'./r158-native/'+s.node.dataset.city+'/portrait-'+s.node.dataset.side+'.webp':"+s[a:]
 anchor="const workFrames=DATA.clips.work.length"
 new="""// R158_NATIVE_WORKSHOP_REGISTRY — whole 336×448 native UV cels; exact historical timeline.
let r158WorkshopManifest;
const r158WorkshopCity=(city)=>city!=='acqua'&&city!=='luce';
async function r158WorkshopAtlas(city,side){
 if(!r158WorkshopCity(city))return null;
 r158WorkshopManifest??=fetch(new URL('./r158-native/manifest.json',import.meta.url),{credentials:'same-origin'}).then(r=>r.ok?r.json():null).catch(()=>null);
 const registry=await r158WorkshopManifest;if(!registry?.cities?.includes(city))return null;
 const folder=new URL('./r158-native/'+city+'/',import.meta.url);
 const meta=await fetch(new URL('frames.json',folder),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Registro tecnico HD');return r.json()});
 const part=meta.frames?.[side];if(!part||part.frames.length!==245||meta.resolution[0]!==336||meta.resolution[1]!==448)throw Error('Cel tecnico HD non valido');
 let img;for(let attempt=0;attempt<3;attempt++){img=new Image();img.src=new URL(part.file,folder).href;try{await img.decode();break}catch(error){if(attempt===2)throw error;await new Promise(r=>setTimeout(r,200*(attempt+1)));}}
 if(img.naturalWidth!==part.size[0]||img.naturalHeight!==part.size[1])throw Error('Atlante tecnico HD non valido');
 return {img,factor:336/DATA.width,art:'r158',refined:true,frames:part.frames,resolution:meta.resolution};
}
"""
 s=once(s,anchor,new+anchor)
 s=once(s,"const load=(async()=>{","const load=(async()=>{\n   try{const native=await r158WorkshopAtlas(city,side);if(native)return native;}catch(error){console.warn('Atlante regionale HD non disponibile',city,side,error);}")
 # Retain old compatibility only after genuine HD load failure (3 retries); no old cel before native decode.
 f.write_text(s)
css=root/'crew.css';s=css.read_text()
if 'R158_NATIVE_WORKSHOP_ANATOMY' not in s:
 s+="""
/* R158_NATIVE_WORKSHOP_ANATOMY — exact original physical anchor, native canvas 3:4.
   No scaleX/Y, frame interpolation or transition can deform whole-body cels. */
#inside .bay-cell[data-element]>.r55-workshop-technician[data-r131-art=r158]{
 aspect-ratio:3/4; width:auto; transition:none!important; animation:none!important;
}
#inside .r55-workshop-technician[data-r131-art=r158] canvas{
 object-fit:contain; transform:none!important; transition:none!important; animation:none!important;
}
"""
 css.write_text(s)
f=base/'asset-map.json';m=json.loads(f.read_text())
for p in dst.rglob('*'):
 if not p.is_file():continue
 key=str(p.relative_to(base));mime='application/json' if p.suffix=='.json' else 'image/webp'
 assert key not in m['shared']
 if key in m['paths']:assert m['paths'][key].split(';')[0]==mime
 else:m['paths'][key]=mime
f.write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n')
print('R158 workshop ready:',cities)
