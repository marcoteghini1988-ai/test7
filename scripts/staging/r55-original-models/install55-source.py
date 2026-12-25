#!/usr/bin/env python3
"""Stage-only real machine presentation. Preserve R40 fitPreview and R53 inventory."""
import os,sys,shutil
from pathlib import Path
assert os.environ.get('ECLISSI_STAGE_ONLY')=='1','solo collaudo'
root=Path(sys.argv[1])/'src'; here=Path(__file__).parent
def one(s,a,b):
 if s.count(a)!=1: raise RuntimeError(('R55 models anchor',a[:100],s.count(a)))
 return s.replace(a,b,1)
p=root/'fleet3dArtModels.js';s=p.read_text()
# Approved registry is authoritative even if the historical manifest misses a newly released edition.
s=one(s,"if(!entries.some(e=>isFusion?e.pair===fileKey:e.id===id&&e.rarity===rarity)&&!(kind==='mother'&&id==='L-GRAVITY'&&hasOfficialMachineModel(kind,id,rarity)))return null;","if(!entries.some(e=>isFusion?e.pair===fileKey:e.id===id&&e.rarity===rarity)&&!((kind==='mother'||kind==='support')&&hasOfficialMachineModel(kind,id,rarity)))return null;")
p.write_text(s)
p=root/'Fleet3DModelSlot.jsx';s=p.read_text()
s=one(s,'fitPreview=false,pauseMotion=false})','fitPreview=false,pauseMotion=false,physicalPreview=false})')
s=one(s,'[ready,setReady]=useState(false),pauseMotionRef','[ready,setReady]=useState(false),[failed,setFailed]=useState(false),pauseMotionRef')
s=one(s,'if(!alive)return;setReady(false);','if(!alive)return;setReady(false);setFailed(false);')
s=one(s,'staticPreview,fitPreview,paused,onReady','staticPreview,fitPreview,physicalPreview,paused,onReady')
s=one(s,'onError:()=>setReady(false)','onError:()=>{setReady(false);setFailed(true)}')
s=one(s,'alive,staticPreview,fitPreview]);','alive,staticPreview,fitPreview,physicalPreview]);')
s=one(s,'{(!ready||!alive)&&art&&','{(!ready||!alive)&&(!physicalPreview||failed)&&art&&')
p.write_text(s)
p=root/'fleet3dSharedRenderer.js';s=p.read_text()
s=one(s,'staticPreview=false,fitPreview=false}','staticPreview=false,fitPreview=false,physicalPreview=false}')
s=one(s,"lift=airborne&&(!detail||(kind==='mother'&&id==='E02'))?","lift=airborne&&(physicalPreview||!detail||(kind==='mother'&&id==='E02'))?")
s=one(s,'pitchAngle,fitPreview,span:size.y','pitchAngle,fitPreview,physicalPreview,span:size.y')
# Project the actual deck centre beneath the 3D feet/hover silhouette. For
# physical installations reserve enough framing so the shadow is never cut off.
s=one(s,'    const fitSize=projected.getSize(new THREE.Vector3()),fitCenter=projected.getCenter(new THREE.Vector3());',"""    if(s.physicalPreview){
     for(const x of [min.x,max.x])for(const z of [min.z,max.z])
      projected.expandByPoint(corner.set(x,0,z).applyMatrix4(s.camera.matrixWorldInverse));
    }
    const fitSize=projected.getSize(new THREE.Vector3()),fitCenter=projected.getCenter(new THREE.Vector3());""")
# Physical placement exposes the actual contact point in canvas coordinates;
# both standalone workshop and Hangar can align that point to authored deck.
s=one(s,'s.scene.updateMatrixWorld(true);s.camera.updateMatrixWorld(true);',"""s.scene.updateMatrixWorld(true);s.camera.updateMatrixWorld(true);
   if(s.physicalPreview){const ground=new THREE.Vector3(s.center.x,0,s.center.z).project(s.camera);
    s.canvas.parentElement.dataset.groundPoint=JSON.stringify([(ground.x+1)*.5,(1-ground.y)*.5]);
    s.canvas.parentElement.style.setProperty('--physical-ground-shift',((.90-(1-ground.y)*.5)*100).toFixed(3)+'%');
    s.canvas.parentElement.dataset.physicalMobility=s.airborne?'airborne':'grounded';
    s.canvas.parentElement.dataset.contactHeight=String(altitude.toFixed(5));}""")
p.write_text(s)
p=root/'overhaul/VillagePanels.jsx';s=p.read_text()
s=one(s,"import {motherMachineBattleArt} from '../motherMachineArt.js';","import {motherMachineBattleArt} from '../motherMachineArt.js';\nimport {officialSupportBattleArt} from './officialSupportBattleArt.js';")
s=one(s,"const art=index?model?.visual?.replace(/^\\/assets/,ASSET_ROOT):unit?motherMachineBattleArt(id,unit.rarita,'enemy',ASSET_ROOT):null;","const art=index?officialSupportBattleArt(id,unit?.rarita,ASSET_ROOT):unit?motherMachineBattleArt(id,unit.rarita,'enemy',ASSET_ROOT):null;")
s=one(s,'side="enemy" detail art={art} name={label}/>','side="enemy" detail fitPreview physicalPreview art={art} name={label}/>')
p.write_text(s)
# Preserve the newly approved two-view sprites in Hangar (same as battle).
# Native flying sprites hover above the platform; terrestrial sprites touch it.
p=root/'FleetSprite25D.css';s=p.read_text()
s+='\n/* R55 physical booth: official sprites have a floor shadow and lift only when airborne. */\n.bay-machine .fleet25d-slot--detail[data-sprite-mobility="airborne"] .fleet25d-body{animation:workshop-sprite-hover55 4.6s ease-in-out infinite}\n@keyframes workshop-sprite-hover55{0%,100%{transform:translateY(-13%)}50%{transform:translateY(-16%)}}\n.bay-machine .fleet25d-slot--detail[data-sprite-mobility="grounded"] .fleet25d-body{animation:none;transform:none}\n@media (prefers-reduced-motion:reduce){.bay-machine .fleet25d-slot--detail[data-sprite-mobility="airborne"] .fleet25d-body{animation:none;transform:translateY(-13%)}}\n'
p.write_text(s)
p=root/'overhaul/Hangar.css';s=p.read_text()
s+='\n/* R55: the actual projected contact point is aligned to the painted deck. */\n.machine-bay .bay-machine:has([data-physical-mobility]){transform:translate(-50%,-90%)!important}\n.machine-bay .bay-machine:has([data-physical-mobility]):before{display:none!important}\n.machine-bay .bay-machine [data-physical-mobility]{transform:translateY(var(--physical-ground-shift,0%))!important}\n'
p.write_text(s)
p=root/'overhaul/cryptGallery.js';s=p.read_text()
s=one(s,"import {nativeMotherRarity} from '../fleetNext/shipRarity.js';","import {nativeMotherRarity} from '../fleetNext/shipRarity.js';\nimport {fleet3DMobility} from '../fleet3dMobility.js';")
# Scale the true official sculpture; bottom of its bounds is the true contact
# plane. Native flying types receive a visible separation from the stone pedestal.
s=one(s,'model.scale.multiplyScalar(k);model.position.set(-center.x*k,(.88)-box.min.y*k,z-center.z*k);',"""const mobility=fleet3DMobility('mother',id);
   const lift=mobility==='airborne'?Math.max(.32,Math.min(.62,Math.max(sz.y*k*.24,Math.max(sz.x,sz.z)*k*.13))):0;
   unit.mobility=mobility;unit.contactHeight=lift;unit.modelURL=url;
   model.scale.multiplyScalar(k);model.position.set(-center.x*k,(.88+lift)-box.min.y*k,z-center.z*k);""")
s=one(s,'pivot.position.set(0,.88-box.min.y*k,z);','pivot.position.set(0,.88+lift-box.min.y*k,z);')
s=one(s,"canvas.dataset.motherPreparedKeys=bays.map(b=>b.model?b.modelKey:'-').join('|');","""canvas.dataset.motherPreparedKeys=bays.map(b=>b.model?b.modelKey:'-').join('|');
  canvas.dataset.motherMobility=bays.map(b=>b.model?.visible?b.mobility:'-').join('|');
  canvas.dataset.motherContactHeight=bays.map(b=>b.model?.visible?b.contactHeight.toFixed(4):'-').join('|');
  canvas.dataset.motherModelUrls=JSON.stringify(bays.map(b=>b.model?.visible?b.modelURL:null));""")
p.write_text(s)
shutil.copyfile(here/'officialSupportBattleArt.js',root/'overhaul'/'officialSupportBattleArt.js')
shutil.copyfile(here/'workshopModels55.js',root/'workshopModels55.js')
print('R55: native approved GLBs in Hangar + Crypt; physical contact from approved mobility; support art at actual rarity')
