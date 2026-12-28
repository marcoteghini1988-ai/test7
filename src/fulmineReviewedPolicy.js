import {fulmineAttack} from './fulmineAttacks.js';
import {preservesOriginalRobotShot} from './robotAttackComboVisualPolicy.js';
const family=id=>String(id||'').replace(/-rarity-[rel]$/,'');
const pair=new Set(['weapon-designed-ionic-sonda-ionica','weapon-designed-ionic-martello-tuono']);
const seq=new Set(['weapon-sequence-1','weapon-sequence-2','weapon-sequence-3']);
// Five specifically reviewed cards use their own presentation. Never turn off the
// shared 24-family guard: a mixed/contributed shot still uses its native pipeline.
export function reviewedFulmineShot(shot){
 if(!shot||!fulmineAttack(shot.cardId)||shot.cascadeTransfer||shot.counterPrevented||shot.burnTick||shot.coreChargeLost)return false;
 const id=family(shot.cardId),contributors=shot.contributors||[];
 if(shot.absorbedCardId||shot.shownId&&family(shot.shownId)!==id||contributors.some(c=>family(c)!==id))return false;
 if(pair.has(id))return !shot.triphaseFeeds?.length&&(shot.kind==='weapon-provisional-shot'||shot.kind==='provisional-shot'||shot.pattern==='ion-probe'||shot.pattern==='thunder-hammer');
 if(seq.has(id))return shot.kind==='weapon-combined-shot'&&contributors.length===1&&shot.triphaseFeeds?.length===1&&family(shot.triphaseFeeds[0].cardId)===id;
 return !preservesOriginalRobotShot(shot);
}
export function reviewedFulmineKey(shot){
 if(!reviewedFulmineShot(shot))return null;
 const id=family(shot.cardId);
 if(id==='weapon-designed-ionic-sonda-ionica')return 'probe';
 if(id==='weapon-designed-ionic-martello-tuono')return shot.impactIndex===1?'hammer-bonus':'hammer';
 if(seq.has(id))return 'triphase-'+id.at(-1);
 return fulmineAttack(id).vfx;
}
export const reviewedFulmineDamage=shot=>reviewedFulmineShot(shot)&&shot.fires&&shot.actualDamage>0&&!shot.defenseBlocked;
