import {loadExplorationObstacle,explorationObstacleFor} from './authoredExplorationObstacles.js';
import {playSound} from '../audio.js';
import {triggerExplorationCue} from './explorationAudio.js';
import {loadArtModel} from '../fleet3dArtModels.js';
import {nativeMotherRarity} from '../fleetNext/shipRarity.js';
const root='/assets/authored-exploration/';
const accents={relay:0x72e4f3,thaw:0xffb05d,dive:0x4cb6ff,reflection:0xc394f8,magnet:0xd2e2e8,current:0x48d7d8,stone:0xa4cf78,freeze:0xa6e7ff,flight:0xd7f5dc,light:0xffe4a0,ground:0xd6b47c,prism:0xaab9ff};
const traversal=new Set(['dive','current','flight']);
export function createRegionGateVisuals(T,gates=[],passed=[],cue=null,onCueReady=()=>{}){
 const group=new T.Group();group.name='Environmental relic gates';group.userData.worldExternal=true;let disposed=false,activeModel=null,activeReady=false,started=null,modelsReady=0,beamReady=false;
 const textures=[],materials=[],geometries=[],records=[],motion=[];let traveling=null,travelPending=null,travelGeneration=0;
 const material=(color,opts={})=>{const m=new T.MeshStandardMaterial({color,roughness:.75,metalness:.1,...opts});materials.push(m);return m;};
 const geo=(g)=>{geometries.push(g);return g;};
 const mesh=(g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;group.add(a);return a;};
 const progress=(t)=>Math.max(0,Math.min(1,(t-(started??t))/1.7));
 for(const g of gates){
  const open=passed.includes(g.index),color=accents[g.power]||0x9fcbd2,showArt=!open||traversal.has(g.power),artSize=g.power==='flight'||g.power==='dive'||g.power==='current'?2.8:2.65;
  if(showArt){const m=material(0xffffff,{alphaTest:.04,side:T.DoubleSide,depthWrite:true,transparent:false});const plane=mesh(geo(new T.PlaneGeometry(1,1)),m,g.x,artSize*.44,g.z);plane.scale.set(artSize,artSize,1);plane.rotation.x=-.29;plane.visible=false;const record={g,plane,open,model:null,completed:false};records.push(record);
   new T.TextureLoader().load(root+g.power+'.webp',tex=>{if(disposed){tex.dispose();return;}textures.push(tex);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;m.map=tex;m.needsUpdate=true;const w=tex.image.width,h=tex.image.height;plane.scale.set(artSize,artSize*h/w,1);plane.position.y=artSize*h/w*.45;plane.visible=!explorationObstacleFor(g.power)&&!record.model&&!record.completed;},undefined,()=>{});
   if(explorationObstacleFor(g.power))loadExplorationObstacle(T,g).then(a=>{if(disposed){a?.dispose();return;}if(!a)return;record.model=a;record.base=a.group.position.clone();record.baseScale=a.group.scale.clone();plane.visible=false;a.group.visible=!record.completed;group.add(a.group);modelsReady++;group.userData.obstacleModelsReady=modelsReady;}).catch(e=>{group.userData.obstacleModelError=String(e);});}

  if(open){
   // The environmental route is physically transformed, not a new card or stat.
   const water=traversal.has(g.power)&&g.power!=='flight';const ice=g.power==='freeze';
   if(water||ice){const tile=mesh(geo(new T.PlaneGeometry(2.5,1.45)),material(ice?0xb8ebff:0x2c9dd5,{transparent:true,opacity:ice?.78:.55,metalness:.1,roughness:.14,emissive:color,emissiveIntensity:.12}),g.x,.083,g.z);tile.rotation.set(-Math.PI/2,0,Math.atan2(g.ux,g.uz));}
   else if(g.power==='magnet'||g.power==='stone'||g.power==='ground'){for(let i=0;i<4;i++){const z=(i-1.5)*.34;const o=mesh(geo(new T.BoxGeometry(2.05,.055,.30)),material(g.power==='magnet'?0xa6a7a0:0x9b896b,{metalness:g.power==='magnet'?.6:0}),g.x+g.ux*z,.082,g.z+g.uz*z);o.rotation.y=Math.atan2(g.ux,g.uz);}}
   else{const m=material(color,{emissive:color,emissiveIntensity:.42});for(const sign of [-1,1]){const x=g.x+g.uz*1.08*sign,z=g.z-g.ux*1.08*sign;mesh(geo(new T.CylinderGeometry(.08,.12,.45,10)),m,x,.23,z);}}
  }
 }
 if(cue){
  const g=cue,color=accents[g.power]||0xa0d9ef,glow=material(color,{emissive:color,emissiveIntensity:1.5,transparent:true,opacity:.85,depthWrite:false});
  const beam=mesh(geo(new T.CylinderGeometry(.027,.055,1,10)),glow,0,0,0);beam.visible=false;const beamTarget=new T.Vector3(g.x,.35,g.z),ray=new T.Raycaster(),vertical=new T.Vector3(0,1,0);
  const syncBeam=()=>{if(!activeModel)return;const model=activeModel.group;model.updateMatrixWorld(true);group.updateMatrixWorld(true);const center=new T.Box3().setFromObject(model).getCenter(new T.Vector3()),target=group.localToWorld(beamTarget.clone()),direction=center.clone().sub(target);if(direction.length()<.001)return;const distance=direction.length();ray.set(target,direction.normalize());ray.near=.005;ray.far=distance+10;const hit=ray.intersectObject(model,true).find(h=>h.object.isMesh&&h.object.visible);if(!hit){beam.visible=false;beamReady=false;return;}const a=group.worldToLocal(hit.point.clone()),b=beamTarget,delta=b.clone().sub(a);if(delta.length()<.01){beam.visible=false;beamReady=false;return;}beam.scale.y=delta.length();beam.position.copy(a.clone().add(b).multiplyScalar(.5));beam.quaternion.setFromUnitVectors(vertical,delta.normalize());beam.visible=true;beamReady=true;};motion.push(()=>syncBeam());
  loadArtModel(T,'mother',g.shipId,nativeMotherRarity(g.shipId)).then(a=>{if(disposed){a?.dispose();return;}if(!a){onCueReady(false);return;}activeModel=a;const box=new T.Box3().setFromObject(a.group),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),scale=2.1/Math.max(.01,size.x,size.z);a.group.scale.multiplyScalar(scale);a.group.position.set(g.walkX+g.uz*1.1-center.x*scale,.15-box.min.y*scale,g.walkZ-g.ux*1.1-center.z*scale);group.add(a.group);activeReady=true;triggerExplorationCue(g.power,{playSound});onCueReady(true);}).catch(()=>onCueReady(false));
  if(['thaw','freeze','stone','ground','magnet'].includes(g.power)){
   for(let i=0;i<9;i++){const angle=i*2.399,rad=.55+(i%3)*.3,p=mesh(geo(g.power==='thaw'||g.power==='freeze'?new T.OctahedronGeometry(.18):new T.BoxGeometry(.28,.18,.22)),glow,g.x+Math.cos(angle)*rad,.2,g.z+Math.sin(angle)*rad);motion.push(t=>{const u=progress(t),spread=g.power==='magnet'?1-u:u+1;p.position.set(g.x+Math.cos(angle)*rad*spread,.25+Math.sin(u*Math.PI)*(g.power==='stone'?.9:.5),g.z+Math.sin(angle)*rad*spread);p.rotation.set(u*2+i,u*3,i);p.scale.setScalar(Math.max(.1,g.power==='freeze'?u:1-u*.65));});}
  }else if(['dive','current','flight'].includes(g.power)){
   for(let i=0;i<6;i++){const a=mesh(geo(new T.TorusGeometry(.28+i*.13,.035,7,28)),glow,g.x,.15,g.z);a.rotation.x=Math.PI/2;motion.push(t=>{const u=progress(t);a.scale.setScalar(.5+u*1.2);a.position.y=g.power==='flight'?.2+i*.15+u*1.2:.12+i*.035;});}
  }else{
   for(let i=0;i<(g.power==='prism'?4:3);i++){const a=mesh(geo(new T.CylinderGeometry(.034,.13,1.6,10)),glow,g.x+(i-1)*.42,.8,g.z);a.rotation.z=(i-1)*.24;motion.push(t=>{const u=progress(t);a.scale.y=.2+Math.sin(u*Math.PI)*1.2;a.position.y=.2+a.scale.y*.75;});}
  }
  motion.push(t=>{glow.opacity=.3+.58*Math.sin(progress(t)*Math.PI)});
 }
 function traversalAt(x,z){const g=gates.find(g=>passed.includes(g.index)&&traversal.has(g.power)&&Math.hypot(x-g.x,z-g.z)<1.85);if(!g)return null;const distance=Math.hypot(x-g.x,z-g.z),u=Math.max(0,Math.min(1,1-distance/1.85));return {gate:g,lift:g.power==='flight'?u*1.05:-u*.28,weight:u};}
 function update(t,position){
  if(started==null&&activeReady)started=t;activeModel?.update(t);if(activeReady){motion.forEach(fn=>fn(t));for(const r of records)if(cue&&r.g.index===cue.index){const u=progress(t);r.completed=u>=.95&&!traversal.has(r.g.power);const o=r.model?.group||r.plane;o.visible=!r.completed;if(r.model&&r.base){const ease=u*u*(3-2*u);o.position.copy(r.base);o.scale.copy(r.baseScale);if(['stone','ground','magnet'].includes(r.g.power)){o.position.x+=r.g.uz*ease*2.2;o.position.z-=r.g.ux*ease*2.2;o.rotation.z=ease*.12;}else if(r.g.power==='thaw'){o.scale.multiplyScalar(Math.max(.04,1-ease));}else if(r.g.power==='freeze'){o.scale.y*=Math.max(.08,1-ease*.92);}else if(!traversal.has(r.g.power)){o.position.y+=ease*.35;o.scale.multiplyScalar(Math.max(.05,1-ease));}}}}for(const r of records)if(r.model)r.model.group.visible=!r.completed&&(!position||Math.hypot(position.x-r.g.x,position.z-r.g.z)<23);
  const tr=position&&traversalAt(position.x,position.z);if(tr){if(traveling?.gate.id!==tr.gate.id&&!travelPending){const generation=++travelGeneration;travelPending=tr.gate.id;loadArtModel(T,'mother',tr.gate.shipId,nativeMotherRarity(tr.gate.shipId)).then(a=>{if(disposed||generation!==travelGeneration){a?.dispose();return;}travelPending=null;if(!a)return;if(traveling){traveling.art.group.removeFromParent();traveling.art.dispose();}const box=new T.Box3().setFromObject(a.group),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),scale=1.5/Math.max(.01,size.x,size.z);a.group.scale.multiplyScalar(scale);group.add(a.group);traveling={gate:tr.gate,art:a,base:-box.min.y*scale,centerX:center.x*scale,centerZ:center.z*scale};}).catch(()=>{travelPending=null;});}if(traveling&&traveling.gate.id===tr.gate.id){traveling.art.group.position.set(position.x-traveling.centerX,.09+Math.max(0,tr.lift*.65)+traveling.base,position.z-traveling.centerZ);traveling.art.update(t);}}
  else{if(travelPending){travelGeneration++;travelPending=null;}if(traveling){traveling.art.group.removeFromParent();traveling.art.dispose();traveling=null;}}
  group.userData.explorationCueReady=activeReady;group.userData.explorationBeamReady=beamReady;group.userData.explorationCueShip=cue?.shipId||'';group.userData.explorationTraversal=tr?.gate.power||'';
 }
 return {group,update,traversalAt,dispose(){disposed=true;travelGeneration++;activeModel?.dispose();traveling?.art.dispose();records.forEach(r=>r.model?.dispose());textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());group.clear();}};
}
