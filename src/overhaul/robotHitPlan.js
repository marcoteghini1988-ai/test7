// Optional second-stage balance proposal. Unlike visual salvos, these are
// genuinely separate damage/defence checks in the fantasy combat engine.
// Do not activate until the engine branch and matching card text are integrated.
import {robotPlan,robotTurnDamage} from './robotBalance.js';
const pilotFamilies=new Set([
 'weapon-base-mineral-01','weapon-base-aerial-01','weapon-base-radiant-01',
 'weapon-confirmed-plasma-nucleo','weapon-confirmed-refrigerant-compression'
]);
export function robotIndependentHitProposal(id){
 const p=robotPlan(id);if(!p?.enabled||p.mode!=='base-shot'||!pilotFamilies.has(p.familyId))return null;
 return {cardId:id,plannedCount:[2,2,3,4][p.tier],familyId:p.familyId,reason:'independent-defense-check-pilot',risk:'single-hit-blocks-become-weaker; per-hit-reactions-become-stronger'};
}
export function robotIndependentHitParts(id,nominal,effective=nominal){
 const proposed=robotIndependentHitProposal(id),raw=Math.max(0,Math.round(nominal)),power=Math.max(0,Math.round(effective));
 if(!proposed||raw===0||power===0)return [{index:1,count:1,nominalDamage:raw,appliedPower:power}];
 const count=Math.max(1,Math.min(proposed.plannedCount,raw,power));
 const damages=robotTurnDamage(raw,count),powers=robotTurnDamage(power,count);
 return damages.map((v,i)=>({index:i+1,count,nominalDamage:v,appliedPower:powers[i]}));
}
export function robotIndependentHitText(id,locale='en'){
 const p=robotIndependentHitProposal(id);if(!p)return null;
 return String(locale).startsWith('it')?
  'Fino a '+p.plannedCount+' colpi reali indipendenti per turno; danno distribuito. Ogni colpo attiva separatamente difese e reazioni.': 
  'Up to '+p.plannedCount+' independent real hits each turn; divided damage. Every hit resolves defence and reactions separately.';
}

export function robotIndependentLocalizedOverride(id,locale,original,enabled=false){
 const description=enabled&&robotIndependentHitText(id,locale);
 return description&&original?{...original,description:original.description+' '+description,independentHitCount:robotIndependentHitProposal(id).plannedCount}:original;
}
