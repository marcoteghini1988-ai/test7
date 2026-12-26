import {newArenaPainter,loadPic} from './arena-annulus-r18.mjs';
import {REGIONAL_ART} from './arena-art-r18-manifest.mjs';
const directPose=()=>({stage:'swipe',yaw:0,bob:0,center:0,wide:.38});

// No generic backdrop is used: art has a territory-specific authored atlas
// registered by the installer, plus the real existing arena field.
export async function makeInside(canvas,base,slug,onHit){
 const meta=REGIONAL_ART[slug];if(!meta)throw new Error('Missing regional artwork '+slug);
 const art=(path)=>loadPic(new URL(path,base).href);
 const [atlas,field,door]=await Promise.all([art(meta.atlas),art(meta.field),art(meta.door)]);
 canvas.dataset.arenaRenderer='authored-annulus-r18';canvas.dataset.r85ArenaCity=slug;
 let ready=false;
 const room=canvas.closest('dialog');
 const painter=newArenaPainter(canvas,{atlas,field,door},meta,4,box=>{
  ready=!!box;if(room)room.dataset.arenaPortalReady=String(ready);onHit?.(box);
 });
 const draw=(point,phase='aperta',settled=true)=>painter(point,phase,settled,undefined,phase==='aperta'&&!settled?directPose():null);
 Object.assign(draw,{placement:painter.placement,approach:painter.approach,dispose:painter.dispose,ready:()=>ready});
 return draw;
}
export async function regionOrbit(canvas,sky,base,slug,hit){
 const engine=await makeInside(canvas,base,slug,hit);
 const draw=(point,settled=true,phase='aperta')=>engine(point,phase,settled);
 Object.assign(draw,{placement:engine.placement,approach:engine.approach,dispose:engine.dispose,ready:engine.ready});return draw;
}
