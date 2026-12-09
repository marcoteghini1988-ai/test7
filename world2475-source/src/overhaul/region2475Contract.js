import {EXPLORATION_RELICS} from './explorationCampaign.js';
// Lightweight assembly validation. Not a substitute for real visual QA.
export function expectedRegionContract(index){
 if(index===13)return {index,motherId:null,requiredMotherId:'all-12',hidden:true};
 if(!Number.isInteger(index)||index<1||index>12)return null;
 return {index,motherId:EXPLORATION_RELICS[index-1].shipId,requiredMotherId:index===1?null:EXPLORATION_RELICS[index-2].shipId,hidden:false};
}
export function validateRegionDelivery(spec){
 const expected=expectedRegionContract(spec?.index),errors=[];
 if(!expected)return ['invalid-territory'];
 if(spec.motherId!==expected.motherId)errors.push('canonical-mother');
 if(spec.requiredMotherId!==expected.requiredMotherId)errors.push('canonical-predecessor');
 if(!!spec.hidden!==expected.hidden)errors.push('hidden-status');
 if(spec.mainRoute?.teleport||!spec.mainRoute?.physical)errors.push('physical-main-route');
 if(spec.arena?.inVillageSquare)errors.push('separate-arena');
 for(const m of spec.preBossMachines||[]){if(EXPLORATION_RELICS.some(r=>r.shipId===m.id)||!['Comune','Rara','Epica'].includes(m.rarity)||m.evolution||m.explorationAbility)errors.push('noncanonical-preboss-machine');}
 for(const b of spec.optionalBranches||[]){if(b.requiredForMain)errors.push('optional-main-dependency');if(b.rewardFinalized&&!b.rewardApproved)errors.push('unapproved-reward');}
 return errors;
}
