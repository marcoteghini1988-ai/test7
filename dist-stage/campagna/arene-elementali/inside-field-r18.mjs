import {newArenaPainter,loadPic} from './arena-annulus-r18.mjs';
import {REGIONAL_ART} from './arena-art-r18-manifest.mjs';
import {isRegional,loadRegionalGuides,attachRegionalGuide} from './postboss-guide.mjs';
const directPose=()=>({stage:'swipe',yaw:0,bob:0,center:0,wide:.38});

// No generic backdrop is used: art has a territory-specific authored atlas
// registered by the installer, plus the real existing arena field.
export async function makeInside(canvas,base,slug,onHit){
 const meta=REGIONAL_ART[slug];if(!meta)throw new Error('Missing regional artwork '+slug);
 const art=(path)=>loadPic(new URL(path,base).href);
 const [atlas,field,door]=await Promise.all([art(meta.atlas),art(meta.field),art(meta.door)]);
 canvas.dataset.arenaRenderer='authored-annulus-r18';canvas.dataset.r85ArenaCity=slug;
 let ready=false,pointNow=0,phaseNow='prima',disposed=false,loading=null,guide=null;
 const room=canvas.closest('dialog'),regional=isRegional(slug),workers=[];
 if(regional&&room)room.dataset.r133DoorCount='3';
 const painter=newArenaPainter(canvas,{atlas,field,door},meta,regional?3:4,(box,actorBounds)=>{
  ready=!!box;if(room)room.dataset.arenaPortalReady=String(ready);onHit?.(box);guide?.update(pointNow,phaseNow,ready,box,actorBounds);
 },workers);
 // Guide textures load only when the restored arena is visited. This leaves
 // the approved preboss field/render pipeline and the Home arena untouched.
 const fetchGuides=()=>{if(!regional||loading||disposed)return;loading=loadRegionalGuides(base,slug,loadPic).then(images=>{
  if(disposed||images.length!==3)return;workers.splice(0,workers.length,...images);guide=attachRegionalGuide(room,canvas,slug,workers);painter.invalidate?.();
 }).catch(()=>{if(!disposed&&room)room.dataset.r133Guides='error';});};
 const draw=(point,phase='aperta',settled=true)=>{pointNow=point;phaseNow=phase;if(phase==='aperta')fetchGuides();painter(point,phase,settled,undefined,phase==='aperta'&&!settled?directPose():null);};
 const dispose=()=>{disposed=true;guide?.dispose();painter.dispose()};
 Object.assign(draw,{placement:painter.placement,approach:painter.approach,dispose,ready:()=>ready});
 return draw;
}
export async function regionOrbit(canvas,sky,base,slug,hit){
 const engine=await makeInside(canvas,base,slug,hit);
 const draw=(point,settled=true,phase='aperta')=>engine(point,phase,settled);
 Object.assign(draw,{placement:engine.placement,approach:engine.approach,dispose:engine.dispose,ready:engine.ready});return draw;
}
