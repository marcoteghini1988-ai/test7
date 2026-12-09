// Render-only adapter. All coordinates remain in the village's authored frame.
export const rooms=[
 {id:'Officina',x:-9,z:-303,w:8,d:9,art:'Officina_Strumenti_di_taratura',resident:'Person_mechanic',machine:'C01-Comune',trim:0x92523b,wall:0x756c5a},
 {id:'Archivio',x:30,z:-341,w:9,d:10,art:'Archivio_Catalogo_e_fondi',resident:'Person_archivist',machine:'N00-Comune',trim:0x425b57,wall:0xb6a17f},
 {id:'Consiglio',x:78,z:-386,w:13,d:12,trim:0x94713c,wall:0x9d8970}
];
export function recipe(r,aspect){
 const f=r.d/2, eye=f+4.75,back=-f;
 const boxes=[];
 const add=(name,x,y,z,w,h,d,color)=>boxes.push({name,x,y,z,w,h,d,color});
 // A camera recess closes the visual volume on the entrance side.
 const front=eye+.7,depth=front-back,mid=(front+back)/2;
 add('pavimento',0,-.095,mid,r.w+.2,.15,depth+.3,0x584433);
 add('soffitto',0,3.13,mid,r.w+.22,.19,depth+.3,0x60594a);
 add('parete fondo',0,1.55,back-.015,r.w+.18,3.15,.16,r.wall);
 for(const side of [-1,1]){
  add('parete laterale',side*r.w/2,1.55,mid,.16,3.15,depth,r.wall);
  add('zoccolo',side*(r.w/2-.093),.22,mid,.08,.42,depth,r.trim);
  for(let z=back+.75;z<front;z+=1.55)add('montante',side*(r.w/2-.10),1.55,z,.11,3.05,.09,r.trim);
 }
 add('parete recesso',0,1.55,front,r.w+.18,3.15,.16,r.wall);
 for(let z=back+.55;z<front;z+=2.08){
  add('trave',0,2.99,z,r.w-.16,.12,.16,r.trim);
  add('diffusore',0,2.918,z,r.w*.49,.026,.075,0xffdfa8);
 }
 if(r.id==='Consiglio'){
  for(let i=-5;i<=5;i++){
   const h=1.04+1.02*Math.cos(i*.24);
   add('pannello del consiglio',i*.79,.53+h/2,back+.11,.66,h,.10,0x78684c);
   add('listello ottone',i*.79,.57+h/2,back+.176,.042,h-.17,.034,0xbc965f);
  }
 }
 for(const side of [-1,1])add('guida della soglia',side*1.10,.012,f-.11,.052,.014,.72,r.trim);
 for(let x=-r.w/2+.48;x<r.w/2;x+=.64)add('giunto',x,-.014,mid,.016,.008,depth,0x352e27);
 // Preserve visibility of both feet at the entrance and both sides in portrait.
 return {boxes,...followCamera(r,{x:r.x,z:r.z})};
}
export function followCamera(room,p){
 const x=Math.min(room.x+room.w/2-.25,Math.max(room.x-room.w/2+.25,p.x));
 const eye=[x,1.92,p.z+3.0];
 return {eye,look:[x,eye[1]-.36,eye[2]-1],fov:50};
}

export function createInteriorView(T,{village,avatar,layer}){
 if(!Number.isInteger(layer)||layer<1||layer>31)throw Error('Reserve an exclusive Three.js layer');
 const camera=new T.PerspectiveCamera(),frame=new T.Group(),geo=new T.BoxGeometry();
 const local=new T.Vector3(),mat=new Map(),prior=new Map();
 let room=null,aspect=0,cfg;
 function tag(object){
  object?.traverse(o=>{if(!prior.has(o))prior.set(o,o.layers.mask);o.layers.enable(layer);});
 }
 function leave(){
  for(const [o,mask] of prior)if(!(mask & (1<<layer)))o.layers.disable(layer);
  prior.clear();frame.clear();room=null;aspect=0;
 }
 village.add(frame);
 function open(r){
  room=r;const cfg=recipe(r,1);
  for(const a of cfg.boxes){
   if(!mat.has(a.color))mat.set(a.color,new T.MeshStandardMaterial({color:a.color,roughness:.78}));
   const m=new T.Mesh(geo,mat.get(a.color));m.name=a.name;m.position.set(r.x+a.x,a.y,r.z+a.z);m.scale.set(a.w,a.h,a.d);
   m.layers.set(layer);frame.add(m);
  }
  for(const name of [r.art,r.machine,r.resident,'Walk_'+r.id].filter(Boolean))tag(village.getObjectByName(name));
  // The authored native furnishings are batched across houses. Other rooms lie beyond the enclosed opaque walls.
  for(const name of ['Furniture','Fittings'])tag(village.getObjectByName(name));
  const sky=new T.HemisphereLight(0xffe4bb,0xaca29b,1.3);sky.layers.set(layer);frame.add(sky);
  for(const z of [-r.d*.33,r.d*.07,r.d*.41+1.55]){
   const lamp=new T.PointLight(0xffedce,46,16,2);lamp.position.set(r.x,2.83,r.z+z);
   lamp.layers.set(layer);frame.add(lamp);
  }
 }
 return {
  camera,
  update({owner,worldPosition,width,height}){
   village.updateWorldMatrix(true,false);
   const p=village.worldToLocal(local.copy(worldPosition));
   const r=owner==='village'&&rooms.find(r=>Math.abs(p.x-r.x)<r.w/2&&Math.abs(p.z-r.z)<r.d/2);
   if((r||null)!==room){leave();if(r)open(r);}
   if(!room)return null;
   tag(avatar); // also captures a skinned model loaded after crossing
   const ratio=Math.max(1,width)/Math.max(1,height);
   if(ratio!==aspect){aspect=ratio;camera.aspect=aspect;camera.fov=50;camera.near=.035;camera.far=1000;camera.updateProjectionMatrix();}
   cfg=followCamera(room,p);camera.layers.set(layer);
   camera.position.copy(village.localToWorld(new T.Vector3(...cfg.eye)));
   camera.up.set(0,1,0).transformDirection(village.matrixWorld);
   camera.lookAt(village.localToWorld(new T.Vector3(...cfg.look)));camera.updateMatrixWorld(true);
   return {room:room.id,camera,containsWorldPoint(position){const q=village.worldToLocal(local.copy(position));return Math.abs(q.x-room.x)<=room.w/2+.02&&Math.abs(q.z-room.z)<=room.d/2+.02;}};
  },
  dispose(){leave();village.remove(frame);geo.dispose();for(const m of mat.values())m.dispose();}
 };
}
