import * as T from 'three';
import idleURL from './residenti/crypt-a.webp?url';
import workURL from './residenti/crypt-b.webp?url';

const step=Math.PI/5, stops=10, radius=19.65, foot=.441;
const dwell=4300, walk=7300, cycle=dwell+walk;
const clamp=T.MathUtils.clamp;
const distance=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));

export function curator(hall,camera,shadeAt,ready){
 const texture=new T.TextureLoader();
 const maps=[idleURL,workURL].map(url=>{
  const m=texture.load(url,ready);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m;
 });
 const material=new T.MeshBasicMaterial({map:maps[1],alphaTest:.47,color:0xf0e3ca,fog:true,side:T.DoubleSide});
 const figure=new T.Mesh(new T.PlaneGeometry(.80,2.22),material);
 const shadowPivot=new T.Group();hall.add(shadowPivot,figure);
 const shadow=shadeAt(shadowPivot,0,0,.92,.57);
 const feet=new T.Vector3(),cam=new T.Vector3();
 const caster=new T.Raycaster(),ndc=new T.Vector2();
 let elapsed=0,previous=null;
 figure.visible=shadow.visible=false;
 function update(now,position,zoom,reveal,reduced){
  const was=figure.visible;
  if(reveal<.78){previous=now;return was;}
  if(!reduced&&!document.hidden)elapsed+=Math.min(80,now-(previous??now));
  previous=now;
  const span=reduced?0:elapsed%cycle;
  const i=reduced?0:Math.floor(elapsed/cycle)%stops;
  const act=span<dwell;
  const p=clamp((span-dwell)/walk,0,1);
  const ramp=T.MathUtils.smoothstep(p,0,.18)*(1-T.MathUtils.smoothstep(p,.82,1));
  const bias=.131;
  const signed=bias-step*(i+T.MathUtils.smootherstep(p,0,1));
  const phase=p*walk/1000*2.7*Math.PI;
  const x=-Math.sin(signed)*radius, z=-Math.cos(signed)*radius;
  const shown=distance(signed+position*step,0)<1.17;
  figure.visible=shadow.visible=shown;
  if(!shown)return was;
  const bob=act?0:Math.pow(Math.sin(phase),2)*.067*ramp;
  // The target at every stop is the existing lateral brass feed/rail, not a floating control.
  feet.set(x,foot,z);
  cam.copy(camera.position);hall.worldToLocal(cam);
  figure.position.set(x,foot+1.11+bob,z);
  figure.rotation.set(0,Math.atan2(cam.x-x,cam.z-z),act?.013*Math.sin(span/680):ramp*.039*Math.sin(phase));
  const inspect=act&&(reduced||span<2850);
  material.map=maps[inspect?1:0];
  const front=cam.x*Math.cos(signed)-cam.z*Math.sin(signed);
  figure.scale.x=act?(front>.2?-1:1):-1;
  figure.scale.y=1-(act?0:.027*ramp*Math.pow(Math.sin(phase),2));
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
   if(hit.distance>=d-.015||hit.object===figure)return false;
   for(let o=hit.object;o;o=o.parent)if(!o.visible)return false;
   const mat=hit.object.material;
   return !mat?.transparent && mat?.depthWrite!==false;
  });
 }
 return {update,hit,dispose(){maps.forEach(x=>x.dispose())},snapshot:()=>{
  return figure.visible?[feet.x,feet.y,feet.z]:null;
 }};
}
