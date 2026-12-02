import {lightDuration,lightContactMs} from './lightTimings.js';
import {WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
const bases=['weapon-base-radiant-01','weapon-base-radiant-02','weapon-base-radiant-03','weapon-base-radiant-04',...['concentrazione-solare','fotoni-riflessi','replicatore-olografico','proiettore-olografico'].map(s=>'weapon-design-20261126-radiant-'+s),'light-prism-deflector','light-photon-weave'];
const kinds=['tracking','fan','engraving','aperture','solar','reflection','replica','projector','deflector','weave'];
export function lightDescriptor(id){const c=WEAPON_NEAR_FINAL_BY_ID[id],i=c?bases.indexOf(c.weaponFamilyId||c.id):-1;
 return i<0?null:{kind:kinds[i],tier:['Comune','Rara','Epica','Leggendaria'].indexOf(c.rarita)};}
export function lightSequence(events){
 const actions=[],used=new Set();
 const aux=(e,kind)=>events.find(v=>v.kind===kind&&v.cardId===e.cardId&&v.who===e.who&&v.machineId===e.machineId);
 for(const e of events){const d=lightDescriptor(e.cardId);if(!d||!['A','B'].includes(e.who))continue;
 const add=x=>{const action={...e,...d,...x};action.duration=lightDuration(action);actions.push(action);used.add(e);};
 if(e.kind==='weapon-base-shot'||e.kind==='next-weapon-shot'){let hits=e.impacts||[e];
 const decoy=events.find(v=>v.kind==='next-weapon-holo-destroyed'&&v.who!==e.who&&v.targetId===hits[0]?.targetId);
 if(!hits[0]?.targetId||e.absorbed||e.projectileEmitted===false||e.blocked&&!e.defenseBlocked&&!e.projectileEmitted&&!decoy)continue;
 if(decoy)hits=hits.map(h=>h.targetId===decoy.targetId?{...h,hologramDestroyed:true}:h);
 const energy=aux(e,'next-weapon-reflected-energy')?.energyGain||0,veil=aux(e,'light-weave-grant');
 add({phase:'attack',hits,energy,veil});}
 else if(e.kind==='next-weapon-holo-copy')add({phase:'copy'});
 else if(e.kind==='next-weapon-holo-shuffle')add({phase:'shuffle'});
 else if(e.kind==='next-weapon-holo-counter')add({phase:'counter',hits:e.impacts||[],broken:aux(e,'next-weapon-holo-destroyed')});
 else if(e.kind==='light-weave-absorb')add({phase:'absorb'});}
 const isReaction=a=>['absorb','counter'].includes(a.phase);
 const ordered=[],pending=actions.filter(isReaction);
 for(const a of actions.filter(a=>!isReaction(a))){
  ordered.push(a);
  if(a.phase!=='attack')continue;
  const attached=pending.findIndex(r=>r.who!==a.who&&a.hits.some(h=>r.phase==='counter'?
   h.hologramDestroyed&&h.targetId===r.broken?.targetId:h.targetId===r.targetId));
  if(attached<0)continue;
  const [reaction]=pending.splice(attached,1);
  if(reaction.phase==='absorb'){a.absorbingVeil=true;reaction.remainingDamage=a.hits.find(h=>h.targetId===reaction.targetId)?.actualDamage;}
  if(!a.energy&&!a.veil&&a.hits.length===1)a.duration=lightContactMs[a.kind]+70;
  ordered.push(reaction);
 }
 ordered.push(...pending);
 let length=0;
 for(const a of ordered){a.at=length;length+=a.duration;}
 return {actions:ordered,used,length};
}
