#!/usr/bin/env python3
"""Replay regional Mother HD only. Asset-map merge preserves unrelated changes."""
from pathlib import Path
import hashlib,json,sys
def blob(b): return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()
base=Path(sys.argv[1] if len(sys.argv)>1 else 'dist-stage')
module=Path(sys.argv[2] if len(sys.argv)>2 else Path(__file__).parent/'candidate/campagna/arene-elementali/machine-raster-hd-r153.mjs')
patches=[('campagna/arene-elementali/encounter-cpu-r3.mjs', 'c68dc9b593f9a7082df641ea7d984d44e5572c27', 'ea82646346b843a00125496944c1df0e9f206873', [('const cap=(x,a,b)', "import {isRegionalHdMother,bakeRegionalHdMother} from './machine-raster-hd-r153.mjs';\nconst cap=(x,a,b)"), ('let disposed=false,layout=null,visible=true,w=0,h=0,ratio=1,sprites=[],scenes=[],lastTarget=null,motherTarget=null,angle=0,queued=0;\n const abort', 'let disposed=false,layout=null,visible=true,w=0,h=0,ratio=1,sprites=[],scenes=[],lastTarget=null,motherTarget=null,angle=0,queued=0,settle=0;\n const regionalHd=isRegionalHdMother(files[1]),rasterApi={Box3,Vector3};\n const paintMother=(scene,angle=0,quality=880)=>{const start=performance.now(),result=bakeRegionalHdMother(scene,rasterApi,files[1],!files[0],angle,quality);canvas.dataset.r153MachineHd=JSON.stringify({maxTexture:result.maxTexture,triangles:result.triangles,pixels:result.rasterPixels,resolution:[result.canvas.width,result.canvas.height],yaw:result.yaw,ms:Math.round(performance.now()-start)});return result;};\n const abort'), ('disposed=true;clearTimeout(queued);', 'disposed=true;clearTimeout(queued);clearTimeout(settle);'), ('scenes[i]=gltf.scene;return bake(gltf.scene,{Box3,Vector3},i===1,file,!files[0]);', 'scenes[i]=gltf.scene;return i===1&&regionalHd?paintMother(gltf.scene):bake(gltf.scene,{Box3,Vector3},i===1,file,!files[0]);'), ('ratio=Math.min(1.6,Math.max(1,px));', 'ratio=regionalHd?Math.min(2.4,2304/Math.max(width,height),Math.max(1,px,devicePixelRatio||1)):Math.min(1.6,Math.max(1,px));'), ('if(queued)return;\n  queued=setTimeout(()=>{queued=0;if(!disposed&&scenes[1]){sprites[1]=bake(scenes[1],{Box3,Vector3},true,files[1],!files[0],angle);draw();}},55);', 'if(regionalHd){clearTimeout(settle);settle=setTimeout(()=>{if(!disposed&&scenes[1]){sprites[1]=paintMother(scenes[1],angle);draw();}},185);}\n  if(queued)return;\n  queued=setTimeout(()=>{queued=0;if(!disposed&&scenes[1]){sprites[1]=regionalHd?paintMother(scenes[1],angle,540):bake(scenes[1],{Box3,Vector3},true,files[1],!files[0],angle);draw();}},55);')]), ('campagna/arena-luce/encounter3d.js', 'e41c0c53d722ef065330a0c2a4b92ff83a9db36e', '17fa05b99e230e1ce22d988c13bdd7d715507548', [('async function makeEncounter(canvas,base,signal,localEncounter){\n let renderer=null', "async function makeEncounter(canvas,base,signal,localEncounter){\n const regionalHdMother=/(?:\\/)(?:C01|C02|C03|R01|E01|E02|L03|L-GRAVITY)-Leggendaria\\.glb$/.test(localEncounter?.models?.[1]||'');\n let renderer=null"), ('key.shadow.mapSize.set(512,512);', 'key.shadow.mapSize.set(regionalHdMother?1024:512,regionalHdMother?1024:512);'), ('if(isMother)for(const m of Array.isArray(obj.material)?obj.material:[obj.material])r143Material(file,m);', 'if(isMother)for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){\n      r143Material(file,m);\n      if(regionalHdMother&&m){for(const tex of [m.map,m.normalMap,m.emissiveMap,m.roughnessMap,m.metalnessMap])if(tex){tex.anisotropy=Math.min(12,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;}}\n    }'), ('renderer.setPixelRatio(Math.min(1.6,ratio));renderer.setSize(width,height,false);draw();', "const pixelRatio=regionalHdMother?Math.min(2.4,2304/Math.max(width,height),Math.max(ratio,devicePixelRatio||1)):Math.min(1.6,ratio);\n  renderer.setPixelRatio(pixelRatio);renderer.setSize(width,height,false);\n  if(regionalHdMother)canvas.dataset.r153MachineGpuHd=JSON.stringify({pixelRatio,resolution:[canvas.width,canvas.height],source:'native-glb-textures',maxAnisotropy:renderer.capabilities.getMaxAnisotropy()});\n  draw();")])]
for path,original,expected,replacements in patches:
    p=base/path; data=p.read_bytes()
    if blob(data)==expected: continue
    base_exact=blob(data)==original
    s=data.decode()
    for old,new in replacements:
        # Exact anchors only; allow unrelated concurrent boss-art changes.
        assert s.count(old)==1, f'conflicting anchor {path}: {old[:90]}'
        s=s.replace(old,new,1)
    output=s.encode()
    if base_exact: assert blob(output)==expected
    p.write_bytes(output);print(path,blob(output))
p=base/'campagna/arene-elementali/machine-raster-hd-r153.mjs';b=module.read_bytes()
assert blob(b)=='673a52dedbb47d30cdbdb8d7fc4f3596b9634bce'
p.write_bytes(b);print(p,blob(b))
map_file=base/'asset-map.json';m=json.loads(map_file.read_text())
key='campagna/arene-elementali/machine-raster-hd-r153.mjs'
assert key not in m['shared']
if key in m['paths']:assert m['paths'][key]=='text/javascript'
else:m['paths'][key]='text/javascript'
map_file.write_text(json.dumps(m,separators=(',',':'),ensure_ascii=False)+'\n')
