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
s=one(s,'staticPreview,fitPreview,paused,onReady','staticPreview,fitPreview,physicalPreview,paused,onReady')
s=one(s,'canRender,staticPreview,fitPreview]);','canRender,staticPreview,fitPreview,physicalPreview]);')
s=one(s,'{(!ready||!canRender)&&art&&','{(!ready||!canRender)&&(!physicalPreview||failed)&&art&&')
p.write_text(s)
p=root/'fleet3dSharedRenderer.js';s=p.read_text()
s=one(s,'staticPreview=false,fitPreview=false}','staticPreview=false,fitPreview=false,physicalPreview=false}')
s=one(s,'pitchAngle,fitPreview,span:size.y','pitchAngle,fitPreview,physicalPreview,span:size.y')
s=one(s,'    const fitSize=projected.getSize(new THREE.Vector3()),fitCenter=projected.getCenter(new THREE.Vector3());',"""    if(s.physicalPreview){
     for(const x of [min.x,max.x])for(const z of [min.z,max.z])
      projected.expandByPoint(corner.set(x,0,z).applyMatrix4(s.camera.matrixWorldInverse));
    }
    const fitSize=projected.getSize(new THREE.Vector3()),fitCenter=projected.getCenter(new THREE.Vector3());""")
s=one(s,'s.scene.updateMatrixWorld(true);s.camera.updateMatrixWorld(true);',"""s.scene.updateMatrixWorld(true);s.camera.updateMatrixWorld(true);
   if(s.physicalPreview){const ground=new THREE.Vector3(s.center.x,0,s.center.z).project(s.camera);
    s.canvas.parentElement.dataset.groundPoint=JSON.stringify([(ground.x+1)*.5,(1-ground.y)*.5]);
    s.canvas.parentElement.style.setProperty('--physical-ground-shift',((.90-(1-ground.y)*.5)*100).toFixed(3)+'%');
    s.canvas.parentElement.dataset.physicalMobility=s.airborne?'airborne':'grounded';
    s.canvas.parentElement.dataset.contactHeight=String(altitude.toFixed(5));}""")
p.write_text(s)
# The authoritative 3eba WorkshopBay already resolves the real sprite for each
# rarity, applies FleetGroundedSprite and 91% floor anchor. No second hover or
# CSS ground shift in this React bay; the standalone booth uses physicalPreview.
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
