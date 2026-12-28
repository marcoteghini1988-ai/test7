import {reviewedFulmineKey,reviewedFulmineShot} from './fulmineReviewedPolicy.js';
import {fulmineAttack} from './fulmineAttacks.js';
let impacts={},original={};try{impacts=import.meta.glob('./assets/fulmine-reviewed-audio/*.mp3',{eager:true,query:'?url',import:'default'});original=import.meta.glob('./assets/fulmine-vfx/*.mp3',{eager:true,query:'?url',import:'default'});}catch{}
const source={probe:'darts',hammer:'arc','hammer-bonus':'chain','triphase-1':'bolt','triphase-2':'beam','triphase-3':'storm',dart:'darts'};
const keyForId=id=>{const family=String(id).replace(/-rarity-[rel]$/,'');return family==='weapon-designed-ionic-sonda-ionica'?'probe':family==='weapon-designed-ionic-martello-tuono'?'hammer':family.startsWith('weapon-sequence-')?'triphase-'+family.at(-1):fulmineAttack(id)?.vfx;};
// Only invoked on a resolved, reviewed presentation, never on a blocked hull or an unearned bonus.
export function fulmineReviewedAudioUrl(id,phase,shot=null){
 if(shot&&!reviewedFulmineShot(shot))return null;
 const key=shot?reviewedFulmineKey(shot):keyForId(id);if(!key)return null;
 if(phase==='impact')return impacts['./assets/fulmine-reviewed-audio/'+key+'.mp3'];
 const p=phase==='transfer'?'fire':phase;return original['./assets/fulmine-vfx/'+(source[key]||key)+'-'+p+'.mp3'];
}
export function fulmineReviewedAudioPreload(id){const key=keyForId(id);if(!key)return [];return ['charge','fire','impact','block','mark'].map(p=>fulmineReviewedAudioUrl(id,p)).concat(key==='hammer'?['./assets/fulmine-reviewed-audio/hammer-bonus.mp3'].map(k=>impacts[k]):[]).filter(Boolean);}
