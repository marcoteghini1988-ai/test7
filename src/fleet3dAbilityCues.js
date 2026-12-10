import {campaignEncounterMotherById} from './overhaul/campaignEncounterMothers.js';
// The presentation consumes only public authoritative events and already-public
// support statuses. It never changes damage, chooses a gameplay target, or
// inspects an unrevealed card. Both sides use the same geometry and cue mapping.
export const opponentSide=w=>w==='A'?'B':'A';
export const SUPPORT_SKILL_BY_MODEL=Object.freeze({N00:'regeneration',C01:'last-shield',C02:'trap-silence',C03:'extra-draw',C04:'terrain-half',R01:'weapon-double',R02:'energy-discount',E01:'terrain-immunity',E03:'death-energy',L01:'sacrifice',L02:'reactive-poison',L03:'death-storm',L04:'capacitor'});
const modelForSkill=Object.fromEntries(Object.entries(SUPPORT_SKILL_BY_MODEL).map(([id,k])=>[k,id]));
const kinds={'support-wind-shear':'wind','support-draw':'scout','support-poison':'poison-cast','support-lightning':'ark','support-sacrifice':'sacrifice'};
const skills={'support-wind-shear':'terrain-half','support-draw':'extra-draw','support-poison':'reactive-poison','support-lightning':'capacitor','support-sacrifice':'sacrifice'};
export const MOTHER_ABILITY_IDS=Object.freeze(['N00','C01','C02','C03','R01','R02','R04','E01','E02','L01','L03','L04','S01','S02','S03']);
export const publicMachineCue=e=>!!e&&['A','B'].includes(e.who)&&!e.privateTo&&!e.private;
const motherModel=(b,w)=>{const id=b?.sides?.[w]?.ships?.[0]?.id;return campaignEncounterMotherById(id)?.cardId||id;};
export function fleet3DCues(events=[],battle=null){
 const cues=[];
 for(let i=0;i<events.length;i++){
  const e=events[i];if(!publicMachineCue(e))continue;
  if(e.kind==='generator-shot'){
   // The modern Generator resolves its own impact separately from Robot Attack.
   // Contact targets are the *actual* targets committed by the engine, not the
   // selected target nor a random support. Zero actual targets means blocked.
   const contact=events.slice(i+1).find(v=>v.who===e.who&&v.kind==='impact'&&!v.independentWeaponShot);
   const targets=(contact?.targets||[]).filter(h=>h.damage>0&&h.id&&h.kind);
   cues.push({kind:'generator',who:e.who,targetWho:opponentSide(e.who),model:motherModel(battle,e.who),element:e.elementId,tier:e.generatorTier,amount:e.nominalDamage,targets,blocked:targets.length===0,attempted:contact?.targetId?{id:contact.targetId,kind:contact.targetKind,slot:contact.escortSlot??contact.machineSlot}:null});
   if(Number.isInteger(e.relaySlot))cues.push({kind:'relay',who:e.who,skill:'energy-discount',model:'R02',slot:e.relaySlot,recovery:e.relayRecovery,tier:e.generatorTier});
  }else if(e.kind==='support-death'){
   const type=({'last-shield':'last-guard','death-energy':'phoenix','death-storm':'storm'})[e.skillId];if(type)cues.push({kind:type,who:e.who,targetWho:type==='storm'?opponentSide(e.who):e.who,skill:e.skillId,model:modelForSkill[e.skillId],slot:e.slot,supportId:e.supportId,amount:e.healed??e.charge,cardId:e.cardId,clearedAttacks:e.clearedAttacks,clearedCharacter:e.clearedCharacter});
  }else if(kinds[e.kind]){
   const skill=skills[e.kind],kind=kinds[e.kind];
   cues.push({kind,who:e.who,targetWho:kind==='scout'?e.who:e.targetSide||opponentSide(e.who),skill,model:modelForSkill[skill],slot:e.slot,supportId:e.supportId,amount:e.extraSeconds??e.damage??e.motherDamage,supportDamage:e.supportDamage});
  }else if(e.kind==='support-terrain'){
   cues.push({kind:'nebula',who:e.who,targetWho:e.who,model:'E01',skill:'terrain-immunity'});
  }
 }
 return cues;
}
export function machineCueStamp(e){return [e.kind,e.who,e.ply,e.round,e.abilityId,e.supportId,e.slot,e.text,e.cardId,e.skillId].join('|');}

export function machineTailMs(events=[]){return events.some(e=>publicMachineCue(e)&&e.kind==='generator-shot')?1900:0;}
