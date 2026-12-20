import * as T from 'three';
import idleURL from './residenti/crypt-a.webp?url';
import workURL from './residenti/crypt-b.webp?url';

const step=Math.PI/5, stops=10, radius=19.23, foot=.441;
const height=2.89,width=height*275/768;
const inspectionTime=9400;
const distance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

export function curator(hall,camera,shadeAt,ready){
 const texture=new T.TextureLoader();
 const maps=[idleURL,workURL].map(url=>{
  const m=texture.load(url,ready);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m;
 });
 const material=new T.MeshBasicMaterial({map:maps[0],alphaTest:.47,color:0xf9ead2,fog:true,side:T.DoubleSide});
 const figure=new T.Mesh(new T.PlaneGeometry(width,height),material);
 const shadowPivot=new T.Group();hall.add(shadowPivot,figure);
 const shadow=shadeAt(shadowPivot,0,0,1.14,.63);
 // Re-use the exact little amber window painted in Iva's instrument.
 // The animation changes only this crop's luminosity, never renders a new effect or tool.
 const sourceBox=[[204,114,252,205],[191,164,241,231]];
 const lampMaterial=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,alphaTest:.035,
  blending:T.AdditiveBlending,color:0xc7954e,fog:true,side:T.DoubleSide});
 const lamp=new T.Mesh(new T.PlaneGeometry(1,1),lampMaterial);figure.add(lamp);
 const masks=maps.map((original,i)=>{
  const [l,t,r,b]=sourceBox[i],m=original.clone();
  m.repeat.set((r-l)/275,(b-t)/768);m.offset.set(l/275,1-b/768);
  return m;
 });
 function usePose(i){
  const [l,t,r,b]=sourceBox[i];
  lamp.position.set(((r+l)/550-.5)*width,(.5-(b+t)/1536)*height,.012);
  lamp.scale.set((r-l)/275*width,(b-t)/768*height,1);
  material.map=maps[i];lampMaterial.map=masks[i];
 }
 usePose(0);
 const feet=new T.Vector3(),cam=new T.Vector3(),caster=new T.Raycaster(),ndc=new T.Vector2();
 let elapsed=0,previous=null,visited=0;
 figure.visible=shadow.visible=false;
 function update(now,position,zoom,reveal,reduced){
  const was=figure.visible;
  if(reveal<.78){previous=now;return was;}
  if(!reduced&&!document.hidden)elapsed+=Math.min(90,now-(previous??now));
  previous=now;
  let angle=.147-step*visited;
  let next=.147-step*((visited+1)%stops);
  const phaseAt=a=>distance(a+position*step,0);
  // There are no matching drawn stride poses in the official art. Never
  // slide a planted person in view. Advance only between two off-camera bays.
  if(!reduced&&elapsed>=inspectionTime&&phaseAt(angle)>1.44&&phaseAt(next)>1.44){
   visited=(visited+1)%stops;elapsed=0;angle=next;usePose(visited%2);
  }
  const visible=phaseAt(angle)<1.17;
  figure.visible=shadow.visible=visible;
  if(!visible)return was;
  const x=-Math.sin(angle)*radius,z=-Math.cos(angle)*radius;
  const breathe=reduced?1:1+(.5+.5*Math.sin(elapsed*.0014))*.005;
  feet.set(x,foot,z);
  cam.copy(camera.position);hall.worldToLocal(cam);
  figure.position.set(x,foot+height*breathe/2,z);
  figure.rotation.set(0,Math.atan2(cam.x-x,cam.z-z),0);
  figure.scale.y=breathe;
  const crop=masks[visited%2];
  if(crop.image&&!crop.version)crop.needsUpdate=true;
  const readout=.12+(.5+.5*Math.sin(elapsed*.0022))*.15;
  lampMaterial.opacity=reduced?.17:readout;
  shadowPivot.position.copy(feet);shadowPivot.position.y+=.004;
  shadowPivot.rotation.y=figure.rotation.y;
  return true;
 }
 function hit(x,y,canvas){
  if(!figure.visible||!maps[0].image||!maps[1].image)return false;
  const rect=canvas.getBoundingClientRect();
  ndc.set((x-rect.left)*2/rect.width-1,1-(y-rect.top)*2/rect.height);
  caster.setFromCamera(ndc,camera);
  const mark=caster.intersectObject(figure,false)[0];
  if(!mark)return false;
  const {distance:d}=mark;
  return !caster.intersectObject(hall,true).some(hit=>{
   if(hit.distance>=d-.015||hit.object===figure||hit.object===lamp)return false;
   for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;
   const mat=hit.object.material;
   return !mat?.transparent && mat?.depthWrite!==false;
  });
 }
 return {update,hit,dispose(){[...maps,...masks].forEach(x=>x.dispose())},snapshot:()=>{
  return figure.visible?[feet.x,feet.y,feet.z]:null;
 }};
}
