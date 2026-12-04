import {createStarterMotherModel} from './overhaul/starterMotherModels.js';
import {STARTER_MOTHER_IDS} from './overhaul/starterMotherData.js';
import {createRisanestroModel} from './risanestro3dModelOptimized.js';
const supportModules=import.meta.glob('./fleet3dSupports*.js',{eager:true});
const motherModules=import.meta.glob('./fleet3dMothers*.js',{eager:true});
export const MOTHER_3D_IDS=Object.freeze(['N00','C01','C02','C03','R01','R02','R04','E01','E02','L01','L03','L04']);
export const SUPPORT_3D_IDS=Object.freeze(['N00','C01','C02','C03','C04','R01','R02','E01','E03','L01','L02','L03','L04']);
export function createRisanestroVariant(T,rarity='Comune'){
 const model=createRisanestroModel(T);if(rarity==='Comune')return model;
 const legend=rarity==='Leggendaria',epic=rarity==='Epica',gold=legend?0xc5a14b:rarity==='Rara'?0x9e5e37:0xafc5d8;
 const seen=new Set();model.group.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||seen.has(m))continue;seen.add(m);if(m.name.includes('pearl titanium')){m.color.setHex(legend?0x887358:0x2c477f);m.metalness=.89;}
  if(m.name.includes('rib metal')||m.name.includes('Machined bevels'))m.color.setHex(gold);if(m.name.includes('Socket rings'))m.color.setHex(gold);}});
 const metal=new T.MeshPhysicalMaterial({color:gold,metalness:.88,roughness:.21,clearcoat:.6}),armor=new T.MeshPhysicalMaterial({color:legend?0x303134:0x41618d,metalness:.83,roughness:.23}),glow=new T.MeshStandardMaterial({color:0x08b9d4,emissive:0x00b4d0,emissiveIntensity:2.5,toneMapped:false,roughness:.3});
 const arms=[],geo=[];const put=(g,m,parent)=>{geo.push(g);const mesh=new T.Mesh(g,m);parent.add(mesh);return mesh;};
 // Curved swept wings follow the approved higher-rarity silhouette, not a hue swap.
 for(const sign of [-1,1])for(let rank=0;rank<(legend?3:1);rank++){
  const wing=new T.Group();model.body.add(wing);wing.position.set(sign*.82,.16-rank*.19,((rank%2)*.32)-.14);wing.rotation.y=sign*(.12-rank*.14);arms.push({wing,sign,rank});
  const shape=new T.Shape();shape.moveTo(0,0);shape.bezierCurveTo(.31,.16,.70,.06,1.18,-.40);shape.bezierCurveTo(.78,-.19,.50,-.21,.15,-.05);shape.closePath();
  const g=new T.ExtrudeGeometry(shape,{depth:.075,bevelEnabled:true,bevelThickness:.025,bevelSize:.022,bevelSegments:2,steps:1,curveSegments:12});const plate=put(g,metal,wing);plate.scale.x=sign;plate.rotation.x=.18;
  const panel=new T.Shape();panel.moveTo(.11,-.005);panel.bezierCurveTo(.40,.10,.67,.025,.95,-.28);panel.bezierCurveTo(.57,-.13,.39,-.145,.14,-.045);panel.closePath();const p=put(new T.ExtrudeGeometry(panel,{depth:.025,bevelEnabled:false,steps:1,curveSegments:10}),armor,wing);p.scale.x=sign;p.position.z=.083;
  const curve=new T.CatmullRomCurve3([new T.Vector3(sign*.12,-.016,.117),new T.Vector3(sign*.48,-.036,.117),new T.Vector3(sign*.84,-.21,.117)]);put(new T.TubeGeometry(curve,16,.016,6,false),glow,wing);
 }
 const halos=[];if(epic||legend){for(let i=0;i<(legend?2:1);i++){const mat=legend?new T.MeshStandardMaterial({color:0xffdc73,emissive:0xf3b136,emissiveIntensity:1.1,toneMapped:false}):glow;const ring=put(new T.TorusGeometry(.66-i*.045,.016,8,64),mat,model.body);ring.rotation.x=Math.PI/2;ring.position.y=1.30+i*.10;halos.push({ring,mat});}}
 const origUpdate=model.update,origDispose=model.dispose;return {...model,update(t,intensity=0){origUpdate(t,intensity);for(const {wing,sign,rank} of arms)wing.rotation.z=sign*(Math.sin(t*1.8+rank*.9)*.035);for(const {ring} of halos)ring.position.y=1.3+(halos.indexOf(halos.find(h=>h.ring===ring))||0)*.10+Math.sin(t*1.1)*.022;glow.emissiveIntensity=1.8+intensity*2.5;},dispose(){origDispose();geo.forEach(g=>g.dispose());metal.dispose();armor.dispose();glow.dispose();for(const {mat} of halos)if(mat!==glow)mat.dispose();}};
}
export function createFleet3DModel(THREE,kind,id,rarity){
 if(kind==='mother'&&STARTER_MOTHER_IDS.includes(id))return createStarterMotherModel(THREE,id,rarity);
 if(kind==='support'&&id==='N00')return createRisanestroVariant(THREE,rarity);
 const modules=kind==='support'?supportModules:motherModules;
 for(const m of Object.values(modules)){const fn=kind==='support'?(m.createSupportA||m.createSupportB):(m.createMotherA||m.createMotherB);if(!fn)continue;const result=fn(THREE,id,rarity);if(result)return result;}
 return null;
}
export function fleet3DModelAvailable(kind,id){if(kind==='mother'&&STARTER_MOTHER_IDS.includes(id))return true;if(kind==='support'&&id==='N00')return true;return (kind==='support'?SUPPORT_3D_IDS:MOTHER_3D_IDS).includes(id);}
