import {makeInside} from '../../campagna/arene-elementali/inside-field-r3.mjs';
export async function nativeOrbit(canvas,base){
 const artBase=new URL('../../campagna/arene-elementali/',base);
 const room=canvas.closest('dialog'),door=room.querySelector('.fa-door');
 const engine=await makeInside(canvas,artBase,'fulmine',box=>{
  door.style.visibility=box?'':'hidden';if(!box)return;const [l,t,w,h]=box;
  for(const [key,value] of [['left',l],['top',t],['width',w],['height',h]])door.style.setProperty(key,100*value+'%','important');
  door.style.setProperty('transform','none','important');
 });
 room.dataset.arenaInside='true';
 const draw=(point,phase=room.dataset.fase||'prima',settled=true)=>engine(phase==='aperta'?point-1:0,phase,settled&&Math.abs(point-Math.round(point))<.002);
 Object.assign(draw,{placement:engine.placement,approach:engine.approach,dispose:engine.dispose});return draw;
}
