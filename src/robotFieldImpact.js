import {reviewedNineDamage,preloadReviewedNine} from './robotNineMedia.js';
import {paintReviewedNineField} from './robotNineField.js';
// Authored raster field response. Presentation only: one pulse on a real
// damaging, non-combo contact, never a new target or extra gameplay event.
import {reviewedFulmineDamage,reviewedFulmineKey} from './fulmineReviewedPolicy.js';
import {fulmineFieldArt,preloadReviewedFulmine} from './fulmineReviewedEffects.js';
export const ROBOT_FIELD_MATERIALS=Object.freeze({
 fulmine:{el:'fulmine',files:['impact1','chain','ring','arc'],label:'Scarica che attraversa la plancia',col:[110,181,255],shake:9,mode:'electric'},
 metallo:{el:'metallo',files:['impact-2','impact-3','impact-1'],label:'Pressione e schegge di lega',col:[239,218,170],shake:12,mode:'metal'},
 fuoco:{el:'fuoco',files:['impact','01','getto-singolo'],label:'Onda termica, fiamme e brace',col:[255,134,59],shake:10,mode:'fire'},
 acqua:{el:'acqua',files:['impact','03','08','07'],label:'Ondata si allarga lungo la plancia',col:[85,205,255],shake:7,mode:'water'},
 ghiaccio:{el:'ghiaccio',files:['impact','05','04'],label:'Cristalli e brina ai bordi',col:[165,229,255],shake:7,mode:'ice'},
 terra:{el:'terra',files:['impact-2','impact-1','impact-3','02'],label:'Scossa del terreno e polvere',col:[204,150,94],shake:13,mode:'earth'},
 vento:{el:'vento',files:['impact-2','04','impact-3','01'],label:'Spazzata laterale di pressione',col:[168,242,225],shake:9,mode:'wind'},
 luce:{el:'luce',files:['15','02','04','06'],label:'Raggiera fotonica radiante',col:[255,232,158],shake:6,mode:'light'},
 ombra:{el:'ombra',files:['15','02','04','06'],label:'Ombre ai bordi, chiusura verso il centro',col:[118,68,181],shake:5,mode:'shadow'},
 gravita:{el:'gravita',files:['15','05','03','02'],label:'Implosione e distorsione centripeta',col:[203,133,223],shake:8,mode:'gravity'},
});
let urls={};try{urls=import.meta.glob('./assets/robot-attack-vfx/*/*.webp',{eager:true,query:'?url',import:'default'});Object.assign(urls,import.meta.glob('./assets/fulmine-vfx/*.webp',{eager:true,query:'?url',import:'default'}));}catch{/* Node tests */}
const images=new Map();
export function preloadRobotFieldMaterial(element){
 const m=ROBOT_FIELD_MATERIALS[element];if(!m||typeof Image==='undefined')return [];if(element==='fulmine')preloadReviewedFulmine();
 return m.files.map(file=>{const key='./assets/'+(element==='fulmine'?'fulmine-vfx':'robot-attack-vfx/'+element)+'/'+file+'.webp',url=urls[key];if(!url)return null;if(!images.has(url)){const im=new Image();im.decoding='async';im.src=url;images.set(url,im);}const im=images.get(url);return im.complete&&im.naturalWidth?im:null;});
}
const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
function layer(ctx,im,x,y,w,h,alpha,rot=0,mode='screen',flip=false){
 if(!im||alpha<=.005||w<=0||h<=0)return;ctx.save();ctx.globalCompositeOperation=mode;ctx.globalAlpha=Math.min(1,alpha);ctx.translate(x,y);ctx.rotate(rot);if(flip)ctx.scale(-1,1);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();
}
export function paintRobotFieldImpact(ctx,el,to,ms,{who='A',allowFlash=true}={}){
 if(ms<0||ms>530)return;
 const m=ROBOT_FIELD_MATERIALS[el];if(!m||!to)return;const a=preloadRobotFieldMaterial(el),dir=who==='A'?1:-1,u=ease(ms/480),fade=(1-u),b=Math.min(1,.4+ms/30)*fade,z=to.y,x=to.x;
 // The approved transparent raster materials move across the real board as a single contact response:
 // each element has a different visual motion, never an additional hit or projectile.
 ctx.save();ctx.beginPath();ctx.rect(0,42,450,576);ctx.clip();
 switch(m.mode){
  case 'electric':
   layer(ctx,a[0],x,z,260+580*u,233+480*u,b*.62,u*.23);
   layer(ctx,a[1],x,z+dir*185*u,310+310*u,71+95*u,b*.65,.16);
   layer(ctx,a[2],x,z+dir*220*u,210+480*u,80+160*u,b*.45,0);
   layer(ctx,a[3],64,z+dir*205*u,240+80*u,225+120*u,b*.52,-.72);
   layer(ctx,a[3],386,z+dir*205*u,240+80*u,225+120*u,b*.52,.72,'screen',true);break;
  case 'fire':
   layer(ctx,a[0],x,z-35*u,270+575*u,230+420*u,b*.76,u*.18);
   layer(ctx,a[1],x,z+85-135*u,170+330*u,155+280*u,b*.42,-u*.2);
   layer(ctx,a[2],45,z+180-115*u,115,300+80*u,b*.62,-.52);
   layer(ctx,a[2],405,z+180-115*u,115,300+80*u,b*.58,.52,'screen',true);break;
  case 'water':
   layer(ctx,a[0],x,z+35*u,275+390*u,195+165*u,b*.75);
   layer(ctx,a[1],x,z+dir*315*u,260+350*u,115+165*u,b*.9,.02,'source-over');
   layer(ctx,a[2],72,z+dir*232*u,250,155,b*.56,.75,'screen');
   layer(ctx,a[2],378,z+dir*232*u,250,155,b*.56,-.75,'screen',true);
   layer(ctx,a[3],x,z+dir*255*u,450,185,b*.25,1.57);break;
  case 'ice':
   layer(ctx,a[0],x,z,260+360*u,235+315*u,b*.74,u*.12);
   layer(ctx,a[1],55,z+dir*240*u,195,345+55*u,b*.65,.05);
   layer(ctx,a[1],395,z+dir*240*u,195,345+55*u,b*.65,-.05,'screen',true);
   layer(ctx,a[2],32,z+dir*155*u,170+100*u,185+90*u,b*.58,u*.5);
   layer(ctx,a[2],420,z+dir*155*u,170+100*u,185+90*u,b*.58,-u*.5);break;
  case 'earth':
   layer(ctx,a[0],x,z+35+75*u,300+490*u,145+160*u,b*.82,.05,'source-over');
   layer(ctx,a[1],x,z+dir*270*u,280+440*u,130+95*u,b*.64,.02,'source-over');
   layer(ctx,a[2],78,z+dir*135*u,225,230,b*.42,.29);
   layer(ctx,a[3],382,z+dir*170*u,205,115,b*.52,-.6,'source-over',true);break;
  case 'metal':
   layer(ctx,a[0],x,z,250+450*u,230+260*u,b*.77,u*.21);
   layer(ctx,a[1],75-45*u,z+dir*(95+112*u),220+90*u,145+85*u,b*.76,.78);
   layer(ctx,a[1],375+45*u,z+dir*(95+112*u),220+90*u,145+85*u,b*.76,-.78,'screen',true);
   layer(ctx,a[2],x,z+dir*(95+220*u),340+170*u,190+70*u,b*.45,.09);break;
  case 'wind':
   layer(ctx,a[0],x,z+dir*180*u,215+510*u,96+95*u,b*.8,.04);
   layer(ctx,a[1],x+115-230*u,z+dir*140*u,520,215,b*.83,.18);
   layer(ctx,a[2],x-100+200*u,z+dir*285*u,263,246,b*.54,-u*.6);
   layer(ctx,a[3],x+100-200*u,z+dir*220*u,315,200,b*.52,.65);break;
  case 'shadow':
   // A shadow response contracts rather than explodes outward: the board darkens briefly,
   // purple material drifts in from left/right and folds into the contact point.
   ctx.fillStyle='rgba(12,5,28,'+(b*.23)+')';ctx.fillRect(0,42,450,576);
   layer(ctx,a[1],45+140*u,z+dir*170*(1-u),340-85*u,390-100*u,b*.80,.30,'source-over');
   layer(ctx,a[1],405-140*u,z+dir*170*(1-u),340-85*u,390-100*u,b*.80,-.30,'source-over',true);
   layer(ctx,a[3],x,z,430-250*u,360-175*u,b*.55,-u*.85);
   layer(ctx,a[0],x,z,325-180*u,310-170*u,b*.76,u*.8);break;
  case 'light':
   layer(ctx,a[0],x,z,260+655*u,245+535*u,b*.68,-u*.12);
   layer(ctx,a[1],x,z+dir*185*u,380+180*u,420+100*u,b*.6,who==='A'?Math.PI:0);
   layer(ctx,a[2],x,z+dir*60*u,200+485*u,185+370*u,b*.38,u*.18);
   layer(ctx,a[3],x,z+dir*150*u,450,390,b*.36,who==='A'?Math.PI:0);break;
  case 'gravity':
   ctx.fillStyle='rgba(18,9,25,'+(b*.19)+')';ctx.fillRect(0,42,450,576);
   layer(ctx,a[0],x,z+dir*110*(1-u),780-535*u,645-465*u,b*.75,-u*1.1);
   layer(ctx,a[1],x,z+dir*160*(1-u),520-350*u,460-300*u,b*.68,u*1.4);
   layer(ctx,a[2],x,z+dir*210*(1-u),435-265*u,460-250*u,b*.54,Math.PI/2);
   layer(ctx,a[3],x,z+dir*145*(1-u),320-165*u,380-200*u,b*.48,-u*1.2);break;
 }
 // Only a single elemental exposure pulse, not a recurrent full-screen flash.
 if(allowFlash&&ms<160&&!['shadow','gravity'].includes(m.mode)){const f=Math.exp(-ms/62)*(['light','electric'].includes(m.mode)?.15:.09);ctx.fillStyle='rgba('+m.col.join(',')+','+f+')';ctx.fillRect(0,42,450,576);}
 ctx.restore();
}
// User accessibility: full-board pulse rate capped below three per second.
// The local hit and its sound still show on every resolved contact.
export const ROBOT_FIELD_MIN_INTERVAL=350,ROBOT_FIELD_DURATION=530;
export function isRobotFieldDamage(shot,element){return element==='fulmine'?!!reviewedFulmineDamage(shot):reviewedNineDamage(shot,element);}
export const robotFieldContactKey=(shot,phase,group)=>[phase,shot?.who,shot?.cardId,group??shot?.visualGroupId??shot?.activationId??shot?.machineId??shot?.cardId].join('|');
export function robotFieldCamera(element,ms,who='A'){
 const m=ROBOT_FIELD_MATERIALS[element];if(!m||ms<0||ms>ROBOT_FIELD_DURATION)return {x:0,y:0,zoom:1};
 const k=Math.exp(-ms/(m.mode==='water'?190:135))*(1-ms/540),a=m.shake,dir=who==='A'?1:-1;
 if(m.mode==='gravity')return{x:2*Math.sin(ms*.014)*k,y:-7*dir*k,zoom:1+.075*k};
 if(m.mode==='water')return{x:a*Math.sin(ms*.019)*k,y:2*Math.sin(ms*.027)*dir*k,zoom:1+.024*k};
 if(m.mode==='wind')return{x:a*Math.cos(ms*.028)*k,y:1.5*Math.sin(ms*.035)*dir*k,zoom:1+.030*k};
 if(m.mode==='earth')return{x:3*Math.sin(ms*.045)*k,y:-a*Math.cos(ms*.037)*k,zoom:1+.040*k};
 if(m.mode==='shadow')return{x:3*Math.sin(ms*.019)*k,y:-3*dir*k,zoom:1+.047*k};
 return{x:k*(a*Math.cos(ms*.047)+2*Math.sin(ms*.078)),y:-a*.85*k*Math.cos(ms*.039)*dir,zoom:1+.035*k};
}
const roots=new WeakMap();
const worldSelectors=['.live-background','.f3d-terrain-environment','.live-fighter','.f3d-slot-field','.weapon-cinema-floor','.weapon-cinema-air','.earth-battle-materials canvas','.gravity-vfx canvas','.shadow-battle-layer canvas'];
const activeFor=root=>root?.isConnected&&root.closest('.live-viewport')?.getAttribute('aria-busy')!=='false';
function snapshotStyle(node){return ['translate','scale'].map(k=>[k,node.style.getPropertyValue(k),node.style.getPropertyPriority(k)]);}
function restoreStyle(node,rows){for(const [key,value,priority]of rows){if(value)node.style.setProperty(key,value,priority);else node.style.removeProperty(key);}}
function clearState(state){if(state.frame)cancelAnimationFrame(state.frame);state.frame=0;state.canvas?.remove();state.canvas=null;for(const [el,rows]of state.nodes)restoreStyle(el,rows);state.nodes.clear();delete state.root.dataset.robotField;delete state.root.dataset.robotFieldCamera;document.removeEventListener('visibilitychange',state.hide);}
function poseWorld(state,pose){
 // The root transform, controllers and player/opponent console are untouched.
 // CSS individual translation composes with authored hull/perspective transforms.
 for(const node of state.root.querySelectorAll(worldSelectors.join(','))){
  if(!state.nodes.has(node))state.nodes.set(node,snapshotStyle(node));
  node.style.setProperty('translate',pose.x.toFixed(2)+'px '+pose.y.toFixed(2)+'px');
  if(node.matches('.live-background,.f3d-terrain-environment'))node.style.setProperty('scale',pose.zoom.toFixed(4));
 }
 // Light's original contact canvas is in the viewport, not under board root.
 const light=state.root.closest('.live-viewport')?.querySelector('.f3d-light-vfx canvas');if(light){
  if(!state.nodes.has(light))state.nodes.set(light,snapshotStyle(light));const ratio=(state.root.getBoundingClientRect().width||450)/450;
  light.style.setProperty('translate',(pose.x*ratio).toFixed(2)+'px '+(pose.y*ratio).toFixed(2)+'px');
 }
 state.root.dataset.robotFieldCamera=pose.x.toFixed(2)+','+pose.y.toFixed(2);
}
export function requestRobotFieldImpact(root,shot,element,point,{phase,group,target,reduced=false,age=0,pace=1}={}){
 if(!root||typeof document==='undefined'||!activeFor(root)||!target?.isConnected||!root.contains(target)||!point||!Number.isFinite(point.x)||!Number.isFinite(point.y)||!isRobotFieldDamage(shot,element)||age<0||age>(190*Math.max(1,pace)))return false;
 if(reduced||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||document.hidden)return false;
 let state=roots.get(root);if(!state){state={root,seen:new Set(),nodes:new Map(),last:-Infinity,frame:0,canvas:null};state.hide=()=>{if(document.hidden)clearState(state);};roots.set(root,state);}
 const key=robotFieldContactKey(shot,phase,group??(shot.visualGroupId+'|'+(shot.impactIndex??0)));if(state.seen.has(key))return false;
 state.seen.add(key);while(state.seen.size>160)state.seen.delete(state.seen.values().next().value);
 const now=performance.now();if(now-state.last<ROBOT_FIELD_MIN_INTERVAL)return false;state.last=now;
 if(state.canvas)clearState(state);
 preloadRobotFieldMaterial(element);preloadReviewedNine(shot.cardId);
 const canvas=document.createElement('canvas'),density=Math.max(1,Math.min(1.5,(window.devicePixelRatio||1)*(root.getBoundingClientRect().width||450)/450));
 canvas.width=Math.round(450*density);canvas.height=Math.round(800*density);canvas.className='robot-field-impact';
 canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:absolute;inset:0;width:450px;height:800px;pointer-events:none;z-index:40;max-width:none;overflow:hidden;';
 const ctx=canvas.getContext('2d');if(!ctx)return false;
 root.appendChild(canvas);state.canvas=canvas;state.phase=phase;state.root.dataset.robotField=element;state.root.dataset.robotFieldCount=String((Number(state.root.dataset.robotFieldCount)||0)+1);document.addEventListener('visibilitychange',state.hide);
 function draw(stamp){
  const elapsed=Math.max(0,stamp-now);if(!activeFor(root)||document.hidden||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||elapsed>=ROBOT_FIELD_DURATION){clearState(state);return;}
  ctx.setTransform(density,0,0,density,0,0);ctx.clearRect(0,0,450,800);const pose=robotFieldCamera(element,elapsed,shot.who);poseWorld(state,pose);
  ctx.save();ctx.translate(pose.x,pose.y);if(element==='fulmine')fulmineFieldArt(ctx,point,elapsed,shot);else if(!paintReviewedNineField(ctx,point,elapsed,shot))paintRobotFieldImpact(ctx,element,point,elapsed,{who:shot.who});ctx.restore();state.frame=requestAnimationFrame(draw);
 }
 // Paint on the contact callback, even when the next animation frame is stalled.
 draw(now);return true;
}
export function clearRobotFieldImpact(root,phase){const state=root&&roots.get(root);if(state&&(phase===undefined||state.phase===phase))clearState(state);}
