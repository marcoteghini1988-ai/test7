import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {Group,Mesh,BoxGeometry,MeshStandardMaterial,Box3,Vector3,OrthographicCamera} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {selectMotherEmissionAnchors} from './overhaul/motherEmissionSelection.js';
import {worldEmissionPoint,projectedEmissionPoint} from './overhaul/motherEmissionAnchors.js';
import {corvoWear,createCorvoWear} from './overhaul/corvoWear.js';
import {createFleetNextBattle} from './fleetNext/combat.js';
import {HP_SYNC_RULESET} from './fleetNext/hpSynchronization.js';
import {officialMachineModelPath,guardianEchoModelPath,streamedMachineFile,RELEASE_MACHINE_FILES} from './overhaul/officialMachineModels.js';
const rarities=['Comune','Rara','Epica','Leggendaria'];
const hashes=['5088f554fca1e1ad946fae00f30c72595661ff0ea0efcfefe993d2fa2154161f','75718bd936303e029883cb7536032c164469a2d8d4f8b6668d8467f8bd0020fd','75a5e57684c522652321fb7a3ebb003d166459a5e962c5b95fb784049bf53f88','f33d74b8e40f44939b62e7c7c179bad1db0f978fd6ad4abf5fa54ec2f1d3baf2'];
test('Corvo wear follows genuine battle HP of both fighters',()=>{
 for(const rarity of rarities){
  const battle=createFleetNextBattle({shipA:'C03',shipB:'C03',raritaA:rarity,raritaB:rarity,ruleset:HP_SYNC_RULESET,newGeneratorCombat:true,strategicNoDeterioration:true});
  for(const s of Object.values(battle.sides)){const m=s.ships[0];for(const hp of [100,75,50,25,0,100])assert.equal(corvoWear('mother',m.id,m.rarita,m.maxHp*hp/100,m.maxHp),1-hp/100)}
 }
 assert.equal(corvoWear('support','C03','Comune',0,100),null);
 assert.equal(corvoWear('mother','C01','Comune',0,100),null);
});
test('Corvo damage is independent and repair returns the exact surface',()=>{
 const base=new MeshStandardMaterial({roughness:.66,metalness:.14}),group=new Group();
 group.add(new Mesh(new BoxGeometry(),base));const other=group.clone(),a=createCorvoWear(group),b=createCorvoWear(other);
 for(const level of [.25,.5,.75,1]){a.update(level);assert.ok(group.children[0].material.color.r<base.color.r);assert.equal(other.children[0].material.color.r,1)}
 b.update(.75);a.update(0);assert.deepEqual(group.children[0].material.color,base.color);assert.equal(group.children[0].material.roughness,.66);assert.ok(other.children[0].material.color.r<1);
 a.dispose();b.dispose();
});
test('All four exact new meshes stream only in light release and Guardian/Support remain original',()=>{
 for(let i=0;i<rarities.length;i++){
  const rarity=rarities[i],file='corvo-to3d/C03-'+rarity+'.glb',bytes=readFileSync('public/world2475/assets/'+file);
  assert.equal(bytes.subarray(0,4).toString(),'glTF');assert.equal(createHash('sha256').update(bytes).digest('hex'),hashes[i]);
  assert.ok(officialMachineModelPath('mother','C03',rarity).endsWith('/'+file)); assert.ok(RELEASE_MACHINE_FILES.includes(file)); assert.ok(streamedMachineFile(file,true)); assert.ok(!streamedMachineFile(file,false));
  assert.ok(officialMachineModelPath('support','C03',rarity).includes('support-art-compact/'));
 }
 assert.equal(guardianEchoModelPath('C03'),'/world2475/assets/mother-art-compact/C03-Leggendaria.glb');
 assert.ok(RELEASE_MACHINE_FILES.includes('mother-art-compact/C03-Leggendaria.glb'));
});
test('Smoke at first frame tolerates negative RAF time and stops when fully destroyed',()=>{
 const group=new Group();group.add(new Mesh(new BoxGeometry(),new MeshStandardMaterial()));
 const wear=createCorvoWear(group),ctx={canvas:{width:316,height:206},save(){},restore(){},translate(){},scale(){},fillRect(){},createRadialGradient(x,y,r0,x1,y1,r1){assert.ok(r1>=0);return {addColorStop(){}}}};
 const camera={matrixWorldInverse:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]},projectionMatrix:{elements:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]}};
 wear.update(.75);wear.smoke(ctx,-1,100,false,camera);
 wear.update(1);ctx.createRadialGradient=()=>{throw new Error('smoke at zero HP')};wear.smoke(ctx,1,100,false,camera);wear.dispose();
});

test('Each new Corvo mesh has independently sampled visual points; the older Guardian uses old calibration only',async()=>{
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:1,height:1});
 globalThis.ProgressEvent??=class ProgressEvent {constructor(type,values={}){Object.assign(this,values);this.type=type;}};
 const calibrations=JSON.parse(readFileSync('src/overhaul/motherEmissionCalibrations.json','utf8')),newCal=JSON.parse(readFileSync('src/overhaul/corvoEmissionCalibrations.json','utf8'));
 for(const rarity of rarities){
   const key='C03-'+rarity,asset='/world2475/assets/corvo-to3d/'+key+'.glb',input={kind:'mother',id:'C03',rarity,authored:true,artAssetPath:asset};
   const anchors=selectMotherEmissionAnchors(input,calibrations,null,newCal);
   assert.equal(anchors.length,2);assert.notDeepEqual(anchors,calibrations[key]);
   assert.deepEqual(selectMotherEmissionAnchors({...input,artAssetPath:'/world2475/assets/mother-art-compact/'+key+'.glb'},calibrations,null,newCal),calibrations[key]);
   assert.equal(selectMotherEmissionAnchors({...input,artAssetPath:'/unknown/'+key+'.glb'},calibrations,null,newCal),null);
   assert.equal(selectMotherEmissionAnchors({...input,kind:'support'},calibrations,null,newCal),null);
   const b=readFileSync('public'+asset),f=await new GLTFLoader().parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
   const group=f.scene;group.updateMatrixWorld(true);
   const bounds=new Box3().setFromObject(group),size=bounds.getSize(new Vector3()),center=bounds.getCenter(new Vector3()),scale=Math.max(size.x,size.y,size.z),width=scale*1.3,height=width*480/560;
   const camera=new OrthographicCamera(-width/2,width/2,height/2,-height/2,.001,scale*20);camera.position.copy(center).add(new Vector3(0,1.3,2.7).multiplyScalar(scale));camera.lookAt(center);camera.updateMatrixWorld(true);
   const pts=anchors.map(a=>{assert.ok(worldEmissionPoint(group,a));return projectedEmissionPoint(group,camera,a)});
   assert.ok(pts[0][0]>.25&&pts[0][0]<.40);assert.ok(pts[1][0]>.60&&pts[1][0]<.75);
   for(const p of pts)assert.ok(p[1]>.32&&p[1]<.65);
 }
});
