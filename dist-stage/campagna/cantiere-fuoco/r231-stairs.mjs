/* Cantiere: a first-person staircase, not a crop/zoom of room artwork.
   The rock, metal and pipe materials are sampled from the original Cantiere
   illustrations. The steps, floor, walls and handrails are continuous meshes. */
import * as T from '../../valigia3d/three/build/three.module.js';

export function makeStairs({host,upper,lower,shaft,upperScene,lowerScene}) {
 const scene=new T.Scene();scene.background=new T.Color(0x1e1714);scene.fog=new T.Fog(0x2a1c17,9,24);
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.setSize(host.parentElement.clientWidth||393,host.parentElement.clientHeight||852,false);renderer.domElement.className='fc-r231-stairs';renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);
 const camera=new T.PerspectiveCamera(54,renderer.domElement.width/renderer.domElement.height,.06,40);
 const disposable=[];
 function crop(img,x,y,w,h,repeatX=1,repeatY=1){
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.drawImage(img,x,y,w,h,0,0,256,256);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(repeatX,repeatY);t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());disposable.push(t);return t;
 }
 const texture=(img)=>{const t=new T.Texture(img);t.needsUpdate=true;t.colorSpace=T.SRGBColorSpace;disposable.push(t);return t};
 const mat=(map,color=0xffffff,roughness=.85,metalness=.1)=>{const m=new T.MeshLambertMaterial({map,color});disposable.push(m);return m};
 const basic=(map,color=0xffffff)=>{const m=new T.MeshBasicMaterial({map,color});disposable.push(m);return m};
 const stone=mat(crop(shaft,0,810,128,160,1,1),0xb9a191);
 const tread=mat(crop(shaft,230,1275,430,45,2,1),0xd9bfa5,.78,.28);
 const floorMap=crop(lower,290,1230,285,225,2,2);floorMap.wrapS=floorMap.wrapT=T.MirroredRepeatWrapping;const floor=mat(floorMap,0xc7b3a5,.78,.15);
 const rust=mat(crop(shaft,40,520,75,90),0xcb9d73,.72,.45);
 const dark=mat(null,0x382317,.65,.45),glow=basic(null,0xffc267);
 function box(x,y,z,w,h,d,m){
  const g=new T.BoxGeometry(w,h,d);const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);disposable.push(g);return o;
 }
 function rail(a,b,r=.04,m=dark){const av=new T.Vector3(...a),bv=new T.Vector3(...b),v=bv.clone().sub(av);const g=new T.CylinderGeometry(r,r,v.length(),10);const o=new T.Mesh(g,m);o.position.copy(av).addScaledVector(v,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());scene.add(o);disposable.push(g);return o}
 // The approved landing art is the stationary vanishing-point scenery.
 // It is never resized, translated or substituted with a legacy room image;
 // only physical meshes in front of it move with the camera.
 function roomTexture(img,room){
  if(!room)return texture(img);
  const c=document.createElement('canvas'),r=room.getBoundingClientRect();
  c.width=Math.min(1080,Math.max(1,Math.round(r.width*1.35)));c.height=Math.min(1920,Math.max(1,Math.round(r.height*1.35)));
  const g=c.getContext('2d'),sx=c.width/r.width,sy=c.height/r.height;
  g.drawImage(img,0,0,c.width,c.height);
  for(const item of room.querySelectorAll('canvas[data-frame],.fc-gem:not([hidden]) img,.r156-fragment-pack:not([hidden]) img')){
   const hidden=item.closest('[hidden]');if(!item.width&&!item.naturalWidth)continue;
   let box=item.getBoundingClientRect();
   const letterChest=item.closest('.fc-chest');
   if(hidden&&letterChest&&item.tagName==='CANVAS'){
    const i=+letterChest.dataset.chest,w=r.width*.21,h=w*item.height/item.width;
    box={x:r.x+r.width*[.182,.50,.818][i]-w/2,y:r.y+r.height*.718-h,width:w,height:h};
   }else if(hidden||!box.width||!box.height)continue;
   g.save();g.translate((box.x-r.x)*sx,(box.y-r.y)*sy);
   if(item.closest('.fc-chest[data-chest="0"]')){g.translate(box.width*sx,0);g.scale(-1,1)}
   try{g.drawImage(item,0,0,box.width*sx,box.height*sy)}catch{}g.restore();
  }
  for(const item of room.querySelectorAll('.fc-letter'))if(item.textContent){
   const b=item.getBoundingClientRect();if(!b.width||!b.height)continue;
   g.font='bold '+Math.max(12,b.height*sy)+'px Georgia';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe8a6';g.shadowColor='#180d08';g.shadowBlur=3;g.fillText(item.textContent,(b.x-r.x+b.width/2)*sx,(b.y-r.y+b.height/2)*sy);
  }
  return texture(c);
 }
 const lowerBackdrop=roomTexture(lower,lowerScene),upperBackdrop=roomTexture(upper,upperScene);
  const N=14,run=.45,rise=.215,z0=2.15,top=N*rise,zEnd=z0-run*N;
 const topFloorMat=floor.clone(),bottomFloorMat=floor.clone();topFloorMat.transparent=bottomFloorMat.transparent=true;topFloorMat.depthWrite=bottomFloorMat.depthWrite=false;disposable.push(topFloorMat,bottomFloorMat);
 box(0,top-.10,3.8,3.05,.20,3.35,topFloorMat);
 box(0,-.10,zEnd-.83,4,.20,1.66,bottomFloorMat);
 // Keep solid surrounding chamber surfaces in the entire return turn, not
 // a blank skybox. Endpoints share the same ironwork and wall material.
 for(const side of [-1,1]){
  box(side*2.08,1.8,zEnd-2.7,.24,3.6,5.9,stone);
  rail([side*1.94,2.36,zEnd-.2],[side*1.94,2.36,zEnd-3.5],.10,rust);
  for(let i=0;i<3;i++){const z=zEnd-.4-i*1.2;box(side*1.93,1.5,z,.12,3,.08,rust)}
  box(side*1.93,1.87,zEnd-.87,.19,.38,.20,rust);box(side*1.82,1.87,zEnd-.87,.045,.30,.15,glow);
  
 }
 
 for(let i=0;i<N;i++){const y=top-rise*(i+1),z=z0-run*(i+.5);box(0,y-.12,z,2.52,.24,run+.009,tread);box(0,y+.004,z+run*.48,2.53,.022,.035,rust);box(0,y-.32,z,2.54,.34,run,stone)}
 // Sidewalls with stone panels and copper horizontal seams. They taper into
 // the lower room, leaving the reward chamber in view.
 for(const side of [-1,1]){
  for(let i=0;i<7;i++){const z=z0-run*(i*2+1),y=top-rise*(i*2+1);box(side*1.50,y+1.50,z,.20,3.8,run*2+.015,stone);box(side*1.39,y+.28,z,.055,.055,run*2,rust);}
  for(let i=0;i<=7;i++){const z=z0-run*i*2,y=top-rise*i*2;rail([side*1.19,y,z],[side*1.19,y+.94,z],.035,rust)}
  rail([side*1.19,top+.94,z0],[side*1.19,.94,zEnd],.048,rust);
  rail([side*1.19,top+.48,z0],[side*1.19,.48,zEnd],.031,dark);
  for(let i=0;i<3;i++){const z=1.30-i*2.15,y=top-rise*((z0-z)/run)+1.55;box(side*1.34,y,z,.105,.29,.12,rust);box(side*1.276,y,z,.04,.205,.075,glow);if(i===1&&side===1){const l=new T.PointLight(0xff9a42,3,5,1.6);l.position.set(side*1.05,y,z);scene.add(l);}}
 }
 // The staircase opens under a high copper arch. No oversized ceiling
 // slabs appear in the player's sightline when they enter the hatch.
 box(0,top+3.38,2.24,3.14,.20,.24,rust);
 box(0,top+3.42,3.38,3.14,.17,2.0,stone);
 box(0,3.18,zEnd-1.10,4.4,.15,.25,rust);
  const ambient=new T.HemisphereLight(0xe4c6a9,0x66412a,1.75);scene.add(ambient);
 const fill=new T.DirectionalLight(0xffc68c,1.2);fill.position.set(-2,6,1);scene.add(fill);
 function draw(t,down){
  const clamp=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
  const moveStart=down?.06:.23,moveEnd=down?.91:.94,p=clamp((t-moveStart)/(moveEnd-moveStart));
  const dist=run*N+1.50,travel=p*dist;
  const z=down?2.85-travel:zEnd-.65+travel;
  const floorY=top-clamp((z0-z)/run/N)*top;
  const foot=travel/run;const pace=Math.sin(foot*Math.PI*2);const active=Math.sin(p*Math.PI)**.5;
  const turn=down?0:Math.PI*sm(t/.23);
  camera.position.set(Math.sin(foot*Math.PI)*.024*active,1.60+floorY+.023*pace*active,z);
  const yaw=turn;
  const pitch=down?-.42*(1-sm((p-.48)/.52)):.14*Math.sin(Math.PI*p);
  camera.lookAt(camera.position.x+Math.sin(yaw)*2,camera.position.y+pitch*2,camera.position.z-Math.cos(yaw)*2);
  if(!down&&t>.92){ // leave the top landing looking forward into the Cantiere
   camera.lookAt(camera.position.x,camera.position.y,camera.position.z+2);
  }
  // The sliver of physical landing floor blends into the identical fixed
  // room floor as the viewer clears the stairs. No rectangular zoom frame.
  bottomFloorMat.opacity=down?1-sm((p-.40)/.28):sm((p+.06)/.22);
  topFloorMat.opacity=down?1-sm(p/.16):1-sm((p-.77)/.22);
  scene.background=down||turn<Math.PI/2?lowerBackdrop:upperBackdrop;renderer.render(scene,camera);
  return {x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:turn,step:foot};
 }
 renderer.compile(scene,camera);
 return {draw,dispose(){for(const o of disposable)o.dispose();renderer.dispose();renderer.domElement.remove();renderer.forceContextLoss?.();}};
}
