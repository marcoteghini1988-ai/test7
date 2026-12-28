#!/usr/bin/env python3
'''R147 Luce only — exact native whole-body 2× texture render, packed alpha rectangles.''' 
import os,sys,hashlib,shutil,json
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1'
root=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-staging');assert root.name in ('dist-stage','dist-staging','candidate')
base=Path(__file__).resolve().parent
folder=root/'collaudo/officine/crew-r55'; p=folder/'crew.mjs';s=p.read_text()
patches=[
 ("luce:{support:[20,56.2,80,56.1,1.4,13.6,'tessa','lenti e dispositivi ottici'],mother:[20,56.2,80,56.1,1.4,13.9,'nora','calibrazione e diagnostica']}", "luce:{support:[25,59.2,75,59.1,2.4,13.6,'tessa','lenti e dispositivi ottici'],mother:[25,59.2,75,59.1,2.4,13.9,'nora','calibrazione e diagnostica']}"),
 ("const url=new URL('./r131/portrait-'+s.node.dataset.city+'-'+s.node.dataset.side+'.webp',import.meta.url);", "const url=new URL(s.node.dataset.city==='luce'&&s.node.dataset.r131Art==='r147'?'./r147-luce/portrait-'+s.node.dataset.side+'.webp':'./r131/portrait-'+s.node.dataset.city+'-'+s.node.dataset.side+'.webp',import.meta.url);"),
 ("const cache=new Map(), staff=new Map();", "const cache=new Map(), staff=new Map();\n// R147: two native, whole-body 288x384 renders of the Luce workers. Their trimmed rectangles\n// reassemble the original pose frame exactly, with no interpolation or body-part projection.\nlet luceMeta;\nasync function luceAtlas(side){\n luceMeta??=fetch(new URL('./r147-luce/frames.json',import.meta.url),{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Luce motion manifest');return r.json()});\n const meta=await luceMeta;const part=meta.frames[side];if(!part||part.frames.length!==245||meta.resolution[0]!==288||meta.resolution[1]!==384)throw Error('Luce motion frames');\n const warm=await window.__eclissiR147LuceWorkshopWarm;let img=warm?.[side];if(!img){img=new Image();img.src=new URL('./r147-luce/'+part.file,import.meta.url).href;await img.decode();}\n if(img.naturalWidth!==part.size[0]||img.naturalHeight!==part.size[1])throw Error('Luce motion atlas');\n return {img,factor:2,art:'r147',refined:true,frames:part.frames,resolution:meta.resolution};\n}"),
 ("const load=(async()=>{\n   for(const [path,factor,art]", "const load=(async()=>{\n   if(city==='luce'){try{return await luceAtlas(side)}catch(error){console.warn('Atlante Luce R147 non disponibile',side,error);}}\n   for(const [path,factor,art]"),
 ("s.image=result.img;s.factor=result.factor;s.node.dataset.r128Atlas=", "s.image=result.img;s.factor=result.factor;s.packedFrames=result.frames||null;if(result.resolution){s.canvas.width=result.resolution[0];s.canvas.height=result.resolution[1]}s.node.dataset.r128Atlas="),
 ("c.drawImage(s.image,(q.frame%DATA.atlasCols)*sw,Math.floor(q.frame/DATA.atlasCols)*sh,sw,sh,0,0,w,h);c.restore();", "if(s.packedFrames){const a=s.packedFrames[q.frame];c.drawImage(s.image,a[0],a[1],a[2],a[3],a[4],a[5],a[2],a[3]);}\n  else c.drawImage(s.image,(q.frame%DATA.atlasCols)*sw,Math.floor(q.frame/DATA.atlasCols)*sh,sw,sh,0,0,w,h);c.restore();")]
for old,new in patches:
 if new in s: continue
 assert s.count(old)==1, f'R147 Luce workshop anchor drift: {old[:85]}'
 s=s.replace(old,new)
p.write_text(s);print('crew.mjs',hashlib.sha256(p.read_bytes()).hexdigest())
manifest=json.loads((base/'files.json').read_text());m=json.loads((root/'asset-map.json').read_text());dst=folder/'r147-luce';dst.mkdir(exist_ok=True)
for name,sha in manifest.items():
 src=base/name;assert hashlib.sha256(src.read_bytes()).hexdigest()==sha,(src,'checksum')
 target=dst/name;shutil.copyfile(src,target)
 rel=str(target.relative_to(root));m['paths'][rel]='application/json' if name.endswith('.json') else 'image/webp'; print(rel,sha)
m['paths']=dict(sorted(m['paths'].items()));(root/'asset-map.json').write_text(json.dumps(m,indent=2,ensure_ascii=False)+'\n')
# Preload Luce's exact worker atlases alongside the room art. Keep neutral loading overlay until
# both native workers are painted (bounded; a failed network must leave the existing fallback usable).
p=root/'collaudo/officine/index.html';s=p.read_text();old="  const decoded=await Promise.all(paths.map(async path=>{\n   const picture=new Image();picture.src=path;await picture.decode();return picture;\n  }));";new="""  if(k==='luce'){
   window.__eclissiR147LuceWorkshopWarm??=Promise.all(['support','mother'].map(async side=>{
    const picture=new Image();picture.src=new URL('./crew-r55/r147-luce/'+side+'.webp',document.baseURI).href;await picture.decode();return [side,picture];
   })).then(entries=>Object.fromEntries(entries)).catch(()=>null);
  }
  const decoded=await Promise.all(paths.map(async path=>{
   const picture=new Image();picture.src=path;await picture.decode();return picture;
  }));
  if(k==='luce')await Promise.race([window.__eclissiR147LuceWorkshopWarm,new Promise(resolve=>setTimeout(resolve,4500))]);"""
if new not in s:assert s.count(old)==1,'R147 Luce loader anchor drift';s=s.replace(old,new)
old="  if(embeddedWorkshop&&decoded.every(art=>art.naturalWidth)&&!$('inside').hidden){\n   parent.postMessage({type:'officina-collaudo:ready',city:k},location.origin);";new="""  if(embeddedWorkshop&&k==='luce'){
   const workerDeadline=performance.now()+2200;
   while(id===k&&ticket===territoryToken&&performance.now()<workerDeadline&&document.querySelectorAll('.r55-workshop-technician[data-city="luce"][data-ready="true"]').length<2)await new Promise(resolve=>setTimeout(resolve,40));
   if(id!==k||ticket!==territoryToken)return;
  }
  if(embeddedWorkshop&&decoded.every(art=>art.naturalWidth)&&!$('inside').hidden){
   parent.postMessage({type:'officina-collaudo:ready',city:k},location.origin);"""
if new not in s:assert s.count(old)==1,'R147 Luce ready anchor drift';s=s.replace(old,new)
p.write_text(s);print('index.html',hashlib.sha256(p.read_bytes()).hexdigest())
