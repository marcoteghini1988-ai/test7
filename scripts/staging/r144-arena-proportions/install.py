#!/usr/bin/env python3
"""R144: balance official native preboss presentation without altering combat or camera anchors."""
import os,sys,pathlib,hashlib
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','stage only'
root=pathlib.Path(sys.argv[1])
assert root.name in ('dist-stage','dist-staging','candidate'),root
patches={
'campagna/arena-luce/encounter3d.js':[
("x=isMother?(localEncounter?.models?.[0]===null?0:.145):-.155;", "x=isMother?(localEncounter?.models?.[0]===null?0:.116):-.125;"),
("const scale=isMother ? Math.min((localEncounter?.models?.[0]===null?.29:.236)/frontWidth,.30/size.y) : height/size.y;", "// R144: the Mother shares the scene with its human boss rather than overwhelming it; about one third smaller; balanced with the boss.\n   const scale=isMother ? Math.min((localEncounter?.models?.[0]===null?.205:.160)/frontWidth,.195/size.y) : height/size.y;"),
("canvas.dataset.r143ActorScale=String(focal*.174/(camera.position.z-floorDepth.soreno));", "canvas.dataset.r143ActorScale=String(focal*.174/(camera.position.z-floorDepth.soreno));\n   const projected=(e)=>{if(!e)return null;const box=new Box3().setFromObject(e.root),xs=[],ys=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const p=new Vector3(x,y,z).project(camera);xs.push((p.x+1)*width/2);ys.push((1-p.y)*height/2);}return {width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)};};\n   canvas.dataset.r144Proportions=JSON.stringify({boss:projected(mixers.find(e=>!e.isMother)),mother:projected(mixers.find(e=>e.isMother))});"),
],
'campagna/arene-elementali/encounter-cpu-r3.mjs':[
("scale=mother?Math.min((solo?1.67:1.36)/frontWidth,1.72/sz.y):1/sz.y", "scale=mother?Math.min((solo?1.18:.92)/frontWidth,1.12/sz.y):1/sz.y"),
("offset:i===0?-.80:(sprites[0] ? .63 : 0)", "offset:i===0?-.65:(sprites[0] ? .50 : 0)"),
("(i===1?.70:.32)*H,(i===1?.13:.09)*H", "(i===1?.47:.32)*H,(i===1?.088:.09)*H"),
("canvas.dataset.r143ActorScale=String(H);", "canvas.dataset.r143ActorScale=String(H);canvas.dataset.r144Proportions=JSON.stringify({boss:sprites[0]?{width:sprites[0].w*H,height:sprites[0].h*H}:null,mother:sprites[1]?{width:sprites[1].w*H,height:sprites[1].h*H}:null});")
]}
for rel,pairs in patches.items():
 p=root/rel;s=p.read_text()
 for old,new in pairs:
  assert s.count(old)==1, (rel,old,s.count(old))
  s=s.replace(old,new,1)
 p.write_text(s)
 print(rel,hashlib.sha256(s.encode()).hexdigest())
