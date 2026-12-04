// Translate only public authoritative engine events into visuals. No private trap
// inspection, no damage/stat calculations, no gameplay mutations.
export const opponentSide=w=>w==='A'?'B':'A';
export const SUPPORT_SKILL_BY_MODEL=Object.freeze({N00:'regeneration',C01:'last-shield',C02:'trap-silence',C03:'extra-draw',C04:'terrain-half',R01:'weapon-double',R02:'energy-discount',E01:'terrain-immunity',E03:'death-energy',L01:'sacrifice',L02:'reactive-poison',L03:'death-storm',L04:'capacitor'});
const modelForSkill=Object.fromEntries(Object.entries(SUPPORT_SKILL_BY_MODEL).map(([id,k])=>[k,id]));
const kinds={'support-wind-shear':'wind','support-draw':'scout','support-poison':'poison-cast','support-lightning':'ark','support-sacrifice':'sacrifice'};
const skills={'support-wind-shear':'terrain-half','support-draw':'extra-draw','support-poison':'reactive-poison','support-lightning':'capacitor','support-sacrifice':'sacrifice'};
export function fleet3DCues(events=[],battle=null){
 const cues=[];
 for(const e of events){if(!e||!['A','B'].includes(e.who))continue;
  if(e.kind==='generator-shot'){
   cues.push({kind:'generator',who:e.who,targetWho:opponentSide(e.who),model:battle?.sides?.[e.who]?.ships?.[0]?.id,element:e.elementId,tier:e.generatorTier,amount:e.nominalDamage});
   if(Number.isInteger(e.relaySlot))cues.push({kind:'relay',who:e.who,skill:'energy-discount',model:'R02',slot:e.relaySlot,recovery:e.relayRecovery,tier:e.generatorTier});
  }else if(e.kind==='support-death'){
   const type=({'last-shield':'last-guard','death-energy':'phoenix','death-storm':'storm'})[e.skillId];if(type)cues.push({kind:type,who:e.who,targetWho:type==='storm'?opponentSide(e.who):e.who,skill:e.skillId,model:modelForSkill[e.skillId],slot:e.slot,amount:e.healed??e.charge,cardId:e.cardId,clearedAttacks:e.clearedAttacks,clearedCharacter:e.clearedCharacter});
  }else if(kinds[e.kind]){const skill=skills[e.kind];cues.push({kind:kinds[e.kind],who:e.who,targetWho:e.targetSide||opponentSide(e.who),skill,model:modelForSkill[skill],slot:e.slot,supportId:e.supportId,amount:e.extraSeconds??e.damage??e.motherDamage});}
 }
 return cues;
}
