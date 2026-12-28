import {reviewedNine,robotNineRaster,reviewedNineDamage} from './robotNineMedia.js';
export const reviewedJawActive=shot=>{
 const id=String(shot?.cardId||'').replace(/-rarity-[rel]$/,'');
 return ['weapon-designed-metallic-ganasce-magnetiche','weapon-designed-metallic-collassatore-lega'].includes(id)&&!!reviewedNine(id);
};
export const jawHapticPhase=phase=>['onActualPullTurn','onActualFinalTear','onActualPairCollisionOnly','onActualFloorCollisionOnly'].includes(phase)?'impact':phase==='onActualTensionTransit'?'fire':phase==='releaseNoNewDamage'?'release':phase;
export function jawPhasePlan(shot,profile,start,collisionSeen=new Set(),releaseDelay=75){
 const out=[],emit=(phase,time)=>out.push({phase,time});
 if(!reviewedJawActive(shot)||!profile)return null;
 const actual=reviewedNineDamage(shot,'metallo');
 if(shot.jawCombo){
  const key=shot.visualGroupId||[shot.who,shot.machineId||shot.machineSlot,shot.cardId,shot.delayMs||0,shot.contactMode].join(':');
  if(collisionSeen.has(key)||!actual||!['pair','floor'].includes(shot.contactMode))return out;
  collisionSeen.add(key);
  emit(shot.contactMode==='floor'?'onActualFloorCollisionOnly':'onActualPairCollisionOnly',start+profile.flightMs);
  emit('releaseNoNewDamage',start+profile.flightMs+releaseDelay);return out;
 }
 if(shot.defenseBlocked){emit('block',start+profile.flightMs);return out;}
 if(!actual)return out;
 if(shot.jawPhase==='latch'&&!shot.jawWasLatched){
  emit('charge',Math.max(0,start-profile.chargeMs));emit('fire',start);emit('impact',start+profile.flightMs);
 }else if(shot.jawWasLatched&&['pull','tear','release'].includes(shot.jawPhase)){
  emit('onActualTensionTransit',start);emit(shot.jawPhase==='pull'?'onActualPullTurn':'onActualFinalTear',start+profile.flightMs);
  if(['tear','release'].includes(shot.jawPhase)&&!shot.jawReleaseAfterCombo)emit('releaseNoNewDamage',start+profile.flightMs+420);
 }
 return out;
}
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{const x=clamp(v);return x*x*(3-2*x)};
const mix=(a,b,u)=>({x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u});
const angle=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
const finite=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y);
function stamp(ctx,im,p,size,a=1,rot=0,squash=1){
 if(!im||!finite(p)||a<=.005||size<=0)return false;
 const scale=size/Math.max(im.naturalWidth,im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale*squash;
 ctx.save();ctx.globalAlpha*=clamp(a);ctx.translate(p.x,p.y);ctx.rotate(rot);ctx.drawImage(im,-w/2,-h/2,w,h);ctx.restore();return true;
}
const active=shot=>!!shot&&!shot.counterPrevented&&!!(shot.fires||shot.projectileEmitted===true||shot.defenseBlocked);
// Authored mineral material animation only. Every target, related return and slot comes from
// groupsFor()'s real engine events. No state/damage/target creation or duplicate native paint.
export function drawReviewedEarthGroup(ctx,group,age,{reduced=false}={}){
 const first=group?.targets?.[0]?.shot,row=reviewedNine(first?.cardId),v=row?.visual,art=v?.rasters||row?.flight?.rasters;
 if(!row||row.element!=='terra'||!v||!art)return false;
 const {profile,from,to,stage=1,captured,returns=[],returnHits=[],lock}=group;
 if(!profile||!finite(from)||!finite(to)||age<0)return false;
 const list=group.targets.filter(p=>active(p.shot));if(!list.length)return true;
 const damaging=list.filter(p=>reviewedNineDamage(p.shot,'terra'));
 const kind=v.kind, projectile=robotNineRaster(art.projectile),contact=robotNineRaster(art.impact);
 if(!projectile||!contact)return false;
 const get=k=>robotNineRaster(art[k]),extra=get('supplementary1'),extra2=get('supplementary2');
 if(kind==='strata-clamp'&&(!extra||!extra2))return false;
 if((kind==='boulder-return'||kind==='fragment-vortex')&&returns.length&&!extra)return false;
 const flight=Math.max(1,profile.flightMs),impact=Math.max(1,profile.impactMs),ms=age-flight,u=ease(age/flight),q=clamp(ms/impact),fade=1-q,tier=profile.tier||0,s=1+tier*.10,dir=angle(from,to);
 // Allow the native shield-only path if there is no real damage and contact is blocked.
 // No reviewed damaging burst/return is painted for a zero-hit defense.
 if(ms>=0&&!damaging.length)return false;
 if(ms<0){
  if(reduced)return true;
  if(kind==='flint-cluster'){
   const p=mix(from,to,u);for(let n=0;n<5+tier*2;n++){const f=(n-(4+tier*2)/2);stamp(ctx,projectile,{x:p.x+f*10*u,y:p.y+Math.sin(n*2)*16*u},(48+8*(n===2))*s,.88,dir+.55+f*.08)}
  }else if(kind==='magnetite-mass')stamp(ctx,projectile,mix(from,to,u),120*s,1,dir-.18);
  else if(kind==='shell-open'){
   const p=mix(from,to,u);stamp(ctx,projectile,p,105*s,1,dir+.78);for(const side of [-1,1])stamp(ctx,projectile,{x:p.x+side*42*u,y:p.y+6*Math.sin(u*Math.PI)},55*s,.86,dir+.78+side*.6*u);
  }else if(kind==='sirio-crystal')stamp(ctx,projectile,mix(from,to,u),112*s,1,dir+.60);
  else if(kind==='seismic-fissure'){
   const junction=mix(from,to,.60),count=6,reach=u*count,short=stage>1?.75:1;
   for(let j=0;j<count;j++){if(j>=reach)break;const z=Math.min(j/count,u);stamp(ctx,projectile,mix(from,junction,z),148*s*short,.75,dir+.60,.58)}
   if(u>.42)for(const p of list){const r=ease((u-.42)/.58);for(let j=0;j<4;j++){if(j/4>r)break;stamp(ctx,projectile,mix(junction,p.to,j/4),145*s*short,.76,angle(junction,p.to)+.60,.55)}}
  }else if(kind==='silica-field'){
   const center=mix(from,{x:list.reduce((n,p)=>n+p.to.x,0)/list.length,y:list.reduce((n,p)=>n+p.to.y,0)/list.length},u);
   for(let j=0;j<3;j++)stamp(ctx,projectile,{x:center.x+(j-1)*110+Math.sin(u*7+j)*32,y:center.y+12*j},(235+30*(stage-1))*s,.76,0,.68);
  }else if(kind==='boulder-return'){
   const p=mix(from,to,u);p.x+=35*Math.sin(u*Math.PI);stamp(ctx,projectile,p,145*s,1,dir+.55);
  }else if(kind==='fragment-vortex'){
   const p=mix(group.caught&&group.hub?group.hub:from,to,u);stamp(ctx,projectile,p,122*s,1,u*Math.PI*2);stamp(ctx,projectile,p,77*s,.68,-u*Math.PI*1.6);
  }else if(kind==='strata-clamp'){
   const center=stage===2?to:mix(from,to,ease(u/.84)),gap=13+100*Math.sin(Math.PI*u);
   stamp(ctx,extra,{x:center.x,y:center.y-gap/2},196*s,.96,0,.58);stamp(ctx,extra2,{x:center.x,y:center.y+gap/2},196*s,.96,0,.58);
  }else if(kind==='quartz-growth'){
   for(let j=0;j<6;j++){if(j/5>u+.03)break;stamp(ctx,projectile,mix(from,to,j/5),96*s,1,dir+.6,.75)}
  }else return false;
  return true;
 }
 if(ms>=impact)return true;
 // local real damage only; full-board layer separately uses one approved contact-group callback.
 for(const path of damaging){
  const p=path.to;if(!finite(p))continue;
  if(kind==='flint-cluster'){stamp(ctx,contact,p,(102+54*q)*s,.82*fade,0,.7);for(let j=0;j<6;j++){const a=j*Math.PI/3;stamp(ctx,projectile,{x:p.x+Math.cos(a)*q*95,y:p.y+Math.sin(a)*q*56},34*s,.78*fade,a)}}
  else if(kind==='magnetite-mass'){stamp(ctx,contact,{x:p.x,y:p.y+20},(160+75*q)*s,fade,0,.48);stamp(ctx,projectile,p,110*s,.7*fade,dir,.55)}
  else if(kind==='shell-open'){stamp(ctx,contact,p,108*s,.66*fade);for(let j=0;j<4;j++){const a=j*Math.PI/2+.5;stamp(ctx,projectile,{x:p.x+Math.cos(a)*q*95,y:p.y+Math.sin(a)*q*86},(80-45*q)*s,.83*fade,a)}}
  else if(kind==='sirio-crystal'){stamp(ctx,contact,p,154*s,.88*fade);if(lock)stamp(ctx,projectile,mix(p,lock,ease(q)),72*s,.77*fade,angle(p,lock)+.60)}
  else if(kind==='seismic-fissure'){stamp(ctx,projectile,{x:p.x,y:p.y+36},195*s,.85*fade,0,.55);stamp(ctx,contact,p,100*s,.40*fade,0,.25)}
  else if(kind==='silica-field'){stamp(ctx,projectile,p,(220+36*(stage-1))*s,.88*fade,q*.2,.75)}
  else if(kind==='boulder-return'){stamp(ctx,contact,p,(205+70*q)*s,.94*fade,0,.68);if(extra)for(const end of returns)stamp(ctx,extra,mix(p,end,ease(q/.73)),48*s,.95*fade,angle(p,end)+.6);}
  else if(kind==='fragment-vortex'){stamp(ctx,projectile,p,(120+125*q)*s,.87*fade,q*Math.PI);stamp(ctx,contact,p,98*s,.63*fade,0,.7)}
  else if(kind==='strata-clamp'){const gap=14+22*q;stamp(ctx,extra,{x:p.x,y:p.y-gap/2},210*s,.90*fade,0,.55);stamp(ctx,extra2,{x:p.x,y:p.y+gap/2},210*s,.90*fade,0,.55);stamp(ctx,contact,p,178*s,.46*fade,0,.23)}
  else if(kind==='quartz-growth'){for(let j=0;j<5;j++)stamp(ctx,projectile,mix(from,p,j/4),100*s,.8*fade,angle(from,p)+.6,.8);stamp(ctx,contact,p,148*s,.75*fade)}
 }
 // Recoil arrivals on actual loss entries only. Actual collector receives fragments, not damage.
 if(kind==='boulder-return'&&!captured&&q>.73)for(const h of returnHits)if(h.damage>0)stamp(ctx,contact,h.pos,92*s,1-clamp((q-.73)/.27),0,.64);
 return true;
}
