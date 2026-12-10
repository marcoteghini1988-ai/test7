import {REMAINDER_COUNTER_VFX} from './overhaul/counterRemainderVfx.js';
// Presentation-only planning for authoritative Counter events. Never compute
// combat state, choose a target, or reveal the hidden D15 selection here.
export const COUNTER_FAMILIES=Object.freeze({
 D06:'fire',D07:'ice',D08:'water',D09:'lightning',D10:'earth',
 D11:'wind',D12:'light',D13:'gravity',D14:'metal',D15:'shadow',D03:'neutral',D04:'neutral',D05:'neutral',D17:'neutral',D18:'neutral',D19:'neutral',D22:'neutral',D23:'neutral'
});
const knownFamily=e=>COUNTER_FAMILIES[e?.family]&&e.element===COUNTER_FAMILIES[e.family];
export const isCounterEvent=e=>e?.kind==='counter-effect'&&(knownFamily(e)||!!REMAINDER_COUNTER_VFX[e.family])&&!e.privateTo;
export const counterEventDuration=e=>e?.phase==='activate'?1050:e?.phase==='release'?1450:
 e.family==='D10'&&['destroy','prevent'].includes(e.phase)?1550:
 e.family==='D08'||e.family==='D15'?1850:e.family==='D06'?1500:1400;
export function counterVisualSequence(events=[],offset=0,contacts=[]){
 let at=Math.max(0,offset),contactEnd=0;
 const used=new Map();
 const actions=events.filter(isCounterEvent).map(event=>{
  const effectDuration=counterEventDuration(event);
  // Show the real source card before each public activation/reaction.
  const revealMs=event.cardId?1500:0,duration=effectDuration+revealMs;
  let start=at,contact=null;
  if(event.attackCardId&&['apply','prevent','destroy'].includes(event.phase)){
   const list=contacts.filter(c=>c.cardId===event.attackCardId&&c.who===otherSide(event.who));
   if(list.length){
    const index=Math.min(used.get(event.attackCardId)||0,list.length-1);
    contact=list[index];used.set(event.attackCardId,index+1);
    start=Math.max(contact.at,contactEnd);contactEnd=start+duration+50;
   }
  }
  if(!contact)at+=duration+90;
  return {...event,at:start,duration,revealMs,effectDuration,contact:contact?.at};
 }).sort((a,b)=>a.at-b.at);
 // Never let two independent Counter reactions overwrite the same visible
 // canvas. Preserve exact contact timing whenever no earlier reaction occupies it.
 let end=0;for(const action of actions){action.at=Math.max(action.at,end);end=action.at+action.duration+45;}
 return {actions,durationMs:actions.length?Math.max(at,contactEnd,end):0};
}
// Full wall/wind mitigation stops the visual projectile at the barrier,
// not at the undamaged hull. Shadow still contacts the replica at the hull.
export function counterContactShots(shots=[],actions=[]){
 const used=new Set();
 return shots.map(shot=>{
  if(shot.actualDamage!==0)return shot;
  const event=actions.find(e=>!used.has(e)&&e.attackCardId===shot.cardId&&e.who===otherSide(shot.who)&&
   ['D10','D11'].includes(e.family)&&['prevent','destroy'].includes(e.phase));
  if(!event)return shot;
  used.add(event);
  return {...shot,counterContact:{family:event.family,owner:event.who},counterPrevented:true};
 });
}
export const counterFamilyFromId=id=>/^counter-(d(?:0[3-9]|1[0-5789]|2[23]))-[crel]$/.exec(id||'')?.[1]?.toUpperCase()||null;
export const otherSide=side=>side==='A'?'B':'A';
