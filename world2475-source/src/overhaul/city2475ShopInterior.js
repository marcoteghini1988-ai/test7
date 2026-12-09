// Dedicated physical market atrium. Merchandise faces are the actual existing
// official Shop assets and catalog IDs, not a second or invented economy.
import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
import{MeshoptDecoder}from'three/addons/libs/meshopt_decoder.module.js';
import{OFFICIAL_CARD_CATALOG,categoryOf,acquisitionFor}from'./progressionCatalog.js';
import{cardDisplayFacePath}from'../fleetNext/rules.js';
import{SHOP_PLANTERS}from'./city2475ShopLayout.js';
const art='/assets/authored-reward-art/';
export const SHOP_DISPLAY_CARD_IDS=Object.freeze(['Robot Attack','Strategia','Terreno','Energia','Counter'].map(c=>OFFICIAL_CARD_CATALOG.find(q=>categoryOf(q)===c&&q.rarita==='Comune'&&acquisitionFor(q.id)?.kind==='pack')?.id).filter(Boolean));
export const SHOP_DISPLAY_PRODUCTS=Object.freeze([
 ...['common','rare','epic','legendary'].map((grade,i)=>({dept:'packs',id:grade,front:art+'pack-'+grade+'-front.webp',back:art+'pack-'+grade+'-back.webp',x:-5.8,z:-.85+i*.97,yaw:.56,w:.55,h:.81,d:.13})),
 ...SHOP_DISPLAY_CARD_IDS.map((id,i)=>({dept:'singles',id,front:cardDisplayFacePath(id),back:art+'deck-back-preview.webp',x:5.8,z:-1.05+i*.84,yaw:-.56,w:.49,h:.72,d:.032})),
 ...[0,1,2,3,4].map(i=>({dept:'decks',id:'deck-'+i,front:art+'deck-back-preview.webp',back:art+'deck-back-preview.webp',x:-2.23+i*1.12,z:-6.50,yaw:.07*(i-2),w:.58,h:.84,d:.20}))
]);
export function createShop2475Interior(T){
 const group=new T.Group();group.name='2475 indoor market with three physical departments';group.userData.walkSurfaces=[];
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),texloader=new T.TextureLoader();
 const textures=new Map(),materials=[],geometries=[],roots=[],roof=[],productMeshes=[];let disposed=false,architectureReady=false,floraReady=false,pendingImages=0,failedImages=0;
 const edge=new T.MeshStandardMaterial({color:0x65503b,roughness:.48,metalness:.36});materials.push(edge);
 const floorBackdrop=new T.Mesh(new T.PlaneGeometry(34,34),new T.MeshStandardMaterial({color:0x263231,roughness:.95}));
 floorBackdrop.geometry.rotateX(-Math.PI/2);floorBackdrop.position.y=-.07;floorBackdrop.receiveShadow=true;group.add(floorBackdrop);geometries.push(floorBackdrop.geometry);materials.push(floorBackdrop.material);
 function image(url){if(textures.has(url))return textures.get(url);pendingImages++;const t=texloader.load(url,()=>pendingImages--,undefined,()=>{pendingImages--;failedImages++;});t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;textures.set(url,t);return t;}
 const backdropMap=image('/assets/city-2475/materials/museum-charcoal-stone.jpg');backdropMap.wrapS=backdropMap.wrapT=T.RepeatWrapping;backdropMap.repeat.set(10,10);floorBackdrop.material.map=backdropMap;floorBackdrop.material.color.set(0xa8a498);
 function face(url){const m=new T.MeshStandardMaterial({map:image(url),roughness:.42,metalness:.07});materials.push(m);return m;}
 for(const p of SHOP_DISPLAY_PRODUCTS){
  const g=new T.BoxGeometry(p.w,p.h,p.d),m=new T.Mesh(g,[edge,edge,edge,edge,face(p.front),face(p.back)]);geometries.push(g);m.position.set(p.x,1.325+p.h/2,p.z);m.rotation.y=p.yaw;m.castShadow=true;m.receiveShadow=true;m.name='Official shop merchandise '+p.dept+' '+p.id;m.userData.shopProduct=p;group.add(m);productMeshes.push(m);
 }
 function disposeGraph(r){const gs=new Set(),ms=new Set(),ts=new Set();r.traverse(o=>{if(o.geometry)gs.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){ms.add(m);for(const v of Object.values(m))if(v?.isTexture)ts.add(v);}});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());ts.forEach(t=>t.dispose());}
 loader.load('/assets/city-2475/shop-interior.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);a.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(/^ShopWalkable/.test(o.name))group.userData.walkSurfaces.push(o);}if(/^RoofSection/.test(o.name)){const i=Number(o.name.slice(-2));roof.push({o,z:-8.8+i*2.7});}if(/^FrontCutawayWall/.test(o.name))o.visible=false;});group.add(a.scene);architectureReady=true;
 });
 loader.load('/assets/authored-village-props-3d/natural-pilot/magnolia-lod.glb',a=>{
  if(disposed){disposeGraph(a.scene);return;}roots.push(a.scene);const b=new T.Box3().setFromObject(a.scene),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=Math.min(2.7/Math.max(.01,s.y),1.55/Math.max(.01,s.x,s.z));
  for(let i=0;i<SHOP_PLANTERS.length;i++){const p=SHOP_PLANTERS[i],plant=a.scene.clone(true);plant.scale.setScalar(k);plant.position.set(p.x-c.x*k,.52-b.min.y*k,p.z-c.z*k);plant.rotation.y=i*.9;plant.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});group.add(plant);}floraReady=true;
 });
 // A pair of warm local lights gives depth to the bronze/copper fixtures.
 const lights=[[-4.3,3.6,.8],[4.3,3.6,.8],[0,3.8,-5.9]].map(([x,y,z])=>{const l=new T.PointLight(0xffddb0,7.5,9,1.7);l.position.set(x,y,z);group.add(l);return l;});
 function update(t,pos){for(const r of roof)r.o.visible=r.z<(pos?.z??5)-4.3;group.userData.shopArchitectureReady=architectureReady;group.userData.shopDisplayReady=pendingImages===0&&failedImages===0;group.userData.shopReady=architectureReady&&floraReady&&pendingImages===0&&failedImages===0;group.userData.shopProductCount=productMeshes.length;group.userData.shopDepartments=3;group.userData.shopAssetErrors=failedImages;}
 return{group,update,get ready(){return architectureReady&&floraReady&&pendingImages===0&&failedImages===0;},dispose(){disposed=true;roots.forEach(disposeGraph);textures.forEach(t=>t.dispose());materials.forEach(m=>m.dispose());geometries.forEach(g=>g.dispose());group.clear();}};
}
