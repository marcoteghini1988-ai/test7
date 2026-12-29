import {schedulePresentation} from './fleetNext/robotPresentationClock.js';
import {elementArtUrl,namedElementalEffect} from './namedElementalVfx.js';
import {CORE_TARGETING_KINDS} from './coreTargetingSpec.js';
import {IMPACTOR,isMetalRobotKind} from './metalRobotSpec.js';
import React,{useEffect,useRef} from 'react';
import {card,cardDisplayFacePath} from './fleetNext/rules.js';
import {isTrapCard} from './fleetNext/simpleEffects.js';
import {weaponEffectProfile} from './maglioBattleVisuals.js';
import './WeaponCardInteractions.css';
import {cardTextName} from './cardTextPresentation.js';
import {COMMAND_LANCE_KIND} from './commandLanceSpec.js';
import {STORM_CAPACITOR_KIND,STORM_TIMING,stormContributionPlan} from './stormCapacitorSpec.js';
import {FAN_FRAGMENT_KINDS} from './fanFragmentSpec.js';
import {BATCH_KINDS} from './weaponBatchSpec.js';
import {WATER_WEAPON_KINDS} from './waterWeaponSpec.js';

export default function WeaponCardInteractions({events,paths,startedAt,originalSides,resolvedSides,pace=1,clock=null}){
 const host=useRef(null);
 useEffect(()=>{
  const root=host.current?.closest('.f3d-approved-layout');if(!root)return;
  const timers=[],restore=new Map(),contributors=new Set();
  const schedule=(time,fn)=>timers.push(schedulePresentation(clock,time,fn,startedAt,pace));
  const mark=(element,key,value)=>{if(!element)return;const attr='data-weapon-'+key;if(!restore.has(element))restore.set(element,new Map());const old=restore.get(element);if(!old.has(attr))old.set(attr,element.getAttribute(attr));element.setAttribute(attr,value);};
  const slots=[...root.querySelectorAll('[data-fleet-card-slot]')];
  // Marea laterale accelerates the Centralina only if the real event exists.
  for(const event of events.filter(e=>e.kind==='next-weapon-command-acceleration')){
   const path=paths.find(p=>p.shot.cardId===event.cardId&&p.shot.who===event.who&&p.shot.actualDamage>0);if(!path)continue;
   const defender=event.who==='A'?'B':'A',timer=root.querySelector('.f3d-vital-strip--'+defender+' [data-counter-component="command"]');
   if(!timer)continue;const at=path.start+path.profile.flightMs;
   schedule(at,()=>{mark(timer,'tide-rate',String(1+event.extraPerSecond));const tag=document.createElement('span');tag.className='weapon-tide-timer';tag.textContent='×'+(1+event.extraPerSecond);timer.append(tag);contributors.add(tag);schedule(at+950,()=>{tag.remove();contributors.delete(tag);mark(timer,'tide-rate','idle');});});
  }
  // High Tide clears the real defenses on both sides before a single hull hit.
  // Never claim a cleared slot when its defense survives the resolved turn.
  for(const path of paths.filter(p=>p.profile.kind===WATER_WEAPON_KINDS.high&&p.shot.fires&&namedElementalEffect(p.shot))){
   if(!originalSides||!resolvedSides)continue;
   const at=Math.max(path.start,path.start+path.profile.flightMs-500),art=elementArtUrl(path.shot.cardId);
   for(const side of ['A','B'])for(const def of originalSides[side]?.defenses||[]){
    if(resolvedSides[side]?.defenses?.some(d=>d.source===def.source))continue;
    const slot=slots.find(s=>s.dataset.fleetCardSlot.startsWith(side+'-')&&s.dataset.cardSource===def.source);if(!slot)continue;
    schedule(at,()=>{mark(slot,'defense','removed');if(!art)return;const img=new Image();img.src=art;img.alt='';img.className='weapon-tide-sweep';slot.append(img);contributors.add(img);schedule(at+650,()=>{img.remove();contributors.delete(img);});});
   }
  }

  for(const p of paths.filter(p=>p.profile.kind===IMPACTOR&&p.profile.boost)){
   const slot=slots.find(s=>s.dataset.fleetCardSlot===p.shot.who+'-0'&&s.dataset.cardId===p.shot.characterCardId);
   schedule(p.start-p.profile.chargeMs,()=>mark(slot,'character','arqevrasto'));
   schedule(p.start+160,()=>mark(slot,'character','idle'));
  }
  for(const p of paths.filter(p=>p.profile.kind===FAN_FRAGMENT_KINDS.fragment&&p.shot.discardCharge)){
   const pile=p.shot.who==='A'?root.querySelector('.fleet-card-pile--discard'):null,charge=p.shot.discardCharge,at=Math.max(0,p.start-p.profile.chargeMs);
   schedule(at,()=>{mark(pile,'discard','counted');mark(pile,'discard-strategies',String(charge.attackCards));mark(pile,'discard-fire',String(!!charge.energyMatched));});
   schedule(p.start,()=>mark(pile,'discard','idle'));
  }
  for(const p of paths.filter(p=>p.profile.kind===STORM_CAPACITOR_KIND)){
   const fleet=root.querySelector('[data-fleet-side="'+p.shot.who+'"]');
   for(const step of stormContributionPlan(p.shot,p.start).filter(s=>s.phase==='support')){
    const support=[...(fleet?.querySelectorAll('.live-escort[data-combat-id]')||[])].find(el=>el.dataset.combatId===step.id);
    schedule(step.at,()=>mark(support,'support','storm-capacitor'));
    schedule(step.at+650,()=>mark(support,'support','idle'));
   }
  }
  for(const p of paths.filter(p=>p.profile.kind===CORE_TARGETING_KINDS.turret&&p.shot.characterBonusActive&&p.shot.characterCardId)){
   const slot=slots.find(s=>s.dataset.fleetCardSlot===p.shot.who+'-0'&&s.dataset.cardId===p.shot.characterCardId),at=Math.max(0,p.start-p.profile.chargeMs);
   schedule(at,()=>mark(slot,'character','core-targeting'));schedule(p.start+350,()=>mark(slot,'character','idle'));
  }
  for(const p of paths.filter(p=>p.profile.kind===COMMAND_LANCE_KIND)){
   const slot=slots.find(s=>s.dataset.fleetCardSlot===p.shot.who+'-0'&&s.dataset.cardId===p.shot.characterCardId);
   const at=Math.max(0,p.start-p.profile.chargeMs);
   schedule(at,()=>mark(slot,'character','command-lance'));
   schedule(at+600,()=>mark(slot,'character','idle'));
  }
  for(const p of paths.filter(p=>p.profile.kind===WATER_WEAPON_KINDS.tracking&&p.shot.characterBonus&&p.shot.characterBonusActive&&p.shot.characterCardId)){
   const slot=slots.find(s=>s.dataset.fleetCardSlot===p.shot.who+'-0'&&s.dataset.cardId===p.shot.characterCardId),at=Math.max(0,p.start-p.profile.chargeMs);
   schedule(at,()=>mark(slot,'character','water-tracking'));schedule(p.start+420,()=>mark(slot,'character','idle'));
  }
  const defendedShots=new Set();
  for(const event of events){
   const sourceId=event.sourceWeaponCardId||event.cardId,placement=['robot-placement-energy','robot-expansion-cost'].includes(event.kind),profile=weaponEffectProfile(sourceId)||(placement?{kind:'placement-energy',chargeMs:0,approved:false}:null);
   const paidTier=card(sourceId)?.effectSpec?.weaponProfile?.energyCostPerTier>0;
   if(!profile||!placement&&!profile.approved&&!paidTier)continue;
   const matching=paths.filter(p=>p.shot.cardId===sourceId&&p.shot.who===event.who);
   const first=matching[0];if(!first&&!placement)continue;
   if(event.energyContributions?.length){
    const transfer=event.kind==='weapon-cascade',leg=transfer?matching.find(p=>p.shot.cascadeIndex===event.cascadeIndex):first;
    if(!leg&&!placement)continue;const at=placement?Math.max(0,(first?.start||0)-(profile.chargeMs||0)):transfer?leg.start:Math.max(0,first.start-(profile.chargeMs||0)+(profile.kind===STORM_CAPACITOR_KIND?STORM_TIMING.energyAt:profile.kind===BATCH_KINDS.mortar?-300:0));
    const slot=slots.find(s=>s.dataset.fleetCardSlot===event.who+'-5');
    const participating=event.energyContributions.map(c=>c.pileIndex).join(','),cards=event.energyContributions.map(c=>c.cardId).join(',');
    const shown=[];
    const spent=event.energyContributions.some(c=>c.consumed>0),duration=profile.kind==='growing-thunder-core'?880:600;
    schedule(at,()=>{mark(slot,'energy',spent?'spent':'counted');mark(slot,'energy-indices',participating);mark(slot,'energy-cards',cards);mark(slot,'energy-amount',String(event.energyContributions.reduce((n,c)=>n+(c.consumed||1),0)));
     if(!slot)return;
     event.energyContributions.forEach((c,i)=>{
      const art=cardDisplayFacePath(c.cardId);
      const face=document.createElement('span');face.className='weapon-energy-contributor';
      face.dataset.cardId=c.cardId;face.dataset.pileIndex=String(c.pileIndex);face.dataset.discarded=String(c.discarded);
      face.dataset.chargesBefore=String(c.beforeCharges);face.dataset.chargesAfter=String(c.afterCharges);
      face.style.setProperty('--contributor-x',((i-(event.energyContributions.length-1)/2)*9)+'px');
      face.style.setProperty('--contributor-duration',duration+'ms');
      if(art){const image=document.createElement('img');image.src=art;image.alt='';image.draggable=false;face.append(image);}
      else{const label=document.createElement('span');label.className='weapon-energy-native';
       label.dataset.element=card(c.cardId)?.effectSpec?.elementId||'';
       const icon=document.createElement('b');icon.textContent=label.dataset.element==='plasma'?'🔥':label.dataset.element==='ionic'?'ϟ':label.dataset.element==='refrigerant'?'💧':'◆';
       const name=document.createElement('small');name.textContent=cardTextName(card(c.cardId))||c.cardId;
       label.append(icon,name);face.append(label);}
      if(c.consumed&&c.afterCharges>0){const charges=document.createElement('span');charges.className='weapon-energy-charges';charges.textContent=String(c.afterCharges);face.append(charges);}
      slot.append(face);shown.push(face);contributors.add(face);
     });
    });
    schedule(at+duration,()=>{mark(slot,'energy','idle');for(const face of shown){face.remove();contributors.delete(face);}});
   }
   if(!profile.approved||!['pierce','block','weapon-break-defense'].includes(event.kind))continue;
   const defender=event.who==='A'?'B':'A',source=event.defenseSource;
   const slot=slots.find(s=>s.dataset.fleetCardSlot.startsWith(defender+'-')&&source&&s.dataset.cardSource===source)||slots.find(s=>s.dataset.fleetCardSlot.startsWith(defender+'-')&&s.dataset.cardId===(event.defenseCardId||event.cardId))||(isTrapCard(card(event.defenseCardId||event.cardId))?slots.find(s=>s.dataset.fleetCardSlot===defender+'-2'):null);
   const phase=event.kind==='pierce'?'bypassed':event.kind==='block'?'protected':'removed';
   let contact=first;
   if(event.kind==='block'&&isMetalRobotKind(profile.kind)){
    contact=matching.find(p=>p.shot.defenseBlocked&&!defendedShots.has(p)&&
      (!event.targetId||p.shot.targetId===event.targetId));
    if(!contact)continue;
    defendedShots.add(contact);
   }
   const at=event.kind==='weapon-break-defense'?first.start-180:contact.start+contact.profile.flightMs;
   schedule(at,()=>mark(slot,'defense',phase));schedule(at+800,()=>mark(slot,'defense','idle'));
  }
  return ()=>{timers.forEach(cancel=>cancel());contributors.forEach(face=>face.remove());for(const [el,attrs]of restore)for(const [key,old]of attrs)old===null?el.removeAttribute(key):el.setAttribute(key,old);};
 },[events,paths,startedAt,originalSides,resolvedSides]);
 return <span ref={host} className="weapon-card-interactions" aria-hidden="true"/>;
}
