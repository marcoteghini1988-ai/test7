// Shared visual + sound/haptic entrypoint. Retains every approved official
// choreography; staged families remain gated by their actual engine events.
import {drawCounterVfxA,COUNTER_VFX_A_ASSETS} from '../counterVfxA.js';
import {drawCounterVfxB,COUNTER_VFX_B_ASSETS} from '../counterVfxB.js';
import {drawCounterVfxGeneric} from '../counterVfxGeneric.js';
import {counterVfxSoundPlan} from '../counterVfxAudio.js';
import {drawRemainderCounterVfx,REMAINDER_COUNTER_VFX,REMAINDER_VFX_ASSETS} from './counterRemainderVfx.js';
import {remainderCounterSoundPlan} from './counterRemainderAudio.js';
import {personalizeCardVibration,cardVariantPitchSemitones} from './cardUtilityAudio.js';
import {COUNTER_FAMILIES} from '../counterBattleVisuals.js';
export const COUNTER_UNIFIED_ASSETS=Object.freeze([...new Set([...COUNTER_VFX_A_ASSETS,...COUNTER_VFX_B_ASSETS,...REMAINDER_VFX_ASSETS])]);
const officialA=new Set(['D06','D07','D08','D09','D10']),officialB=new Set(['D11','D12','D13','D14','D15']);
export function counterVisualRoute(family){return officialA.has(family)?'official-element-a':officialB.has(family)?'official-element-b':COUNTER_FAMILIES[family]==='neutral'?'official-generic':REMAINDER_COUNTER_VFX[family]?'staged-remainder':null;}
export function drawCounterUnified(ctx,event,geometry,t,resources,{allowStaged=false}={}){
 if(!event||event.privateTo)return false;const route=counterVisualRoute(event.family);
 if(route==='official-element-a')drawCounterVfxA(ctx,event,geometry,t,resources);
 else if(route==='official-element-b')drawCounterVfxB(ctx,event,geometry,t,resources);
 else if(route==='official-generic')drawCounterVfxGeneric(ctx,event,geometry,t,resources);
 else if(route==='staged-remainder'&&allowStaged)drawRemainderCounterVfx(ctx,event,geometry,t,resources);
 else return false;
 return true;
}
const OFFICIAL_HAPTICS=Object.freeze({
 D03:[[9,22,7],[16,28,10]],D04:[[8,14,6],[24,18,9]],D05:[[13,36,8],[20,18,12]],D06:[[10,32,6],[22,20,10]],D07:[[6,11,7],[15,12,8]],D08:[[8,42,8],[17,31,7]],D09:[[12,15,9],[24,12,14]],D10:[[22,24,12],[39,26,13]],D11:[[6,22,6],[15,28,7]],D12:[[4,24,5],[7,16,5]],D13:[[19,35,8],[30,22,10]],D14:[[13,14,12],[23,14,10]],D15:[[9,40,6],[20,35,9]],D17:[[8,27,6],[21,17,11]],D18:[[10,26,10],[13,23,8]],D19:[[8,21,8],[14,24,10]],D22:[[7,15,7],[12,16,9]],D23:[[4,26,4],[7,30,5]]
});
export function unifiedCounterSoundType(e,{allowStaged=false}={}){
 if(!e||e.privateTo)return null;const phase=e.phase==='persistent'?null:e.phase;if(!phase)return null;
 const type='counter-vfx-'+e.family+'-'+phase;if(counterVfxSoundPlan(type))return type;
 if(allowStaged){const staged='counter-remainder-'+e.family+'-'+phase;if(remainderCounterSoundPlan(staged))return staged;}
 return null;
}
export function requestUnifiedCounterHaptic(e,{allowStaged=false,nav=globalThis.navigator,doc=globalThis.document,storage=globalThis.localStorage}={}){
 const type=unifiedCounterSoundType(e,{allowStaged});
 const pair=type?OFFICIAL_HAPTICS[e.family]:null,base=type?.startsWith('counter-remainder-')?remainderCounterSoundPlan(type)?.pattern||[]:pair?[...pair[['prevent','destroy','tick','reveal'].includes(e.phase)?1:0]]:[];
 const pattern=personalizeCardVibration(e?.cardId,e?.phase,base),reply=status=>({status,pattern,physicalVerified:false});
 if(!pattern.length)return reply('none');try{if(storage?.getItem('eclissi_haptics_enabled')==='false')return reply('muted');}catch{}
 if(doc?.visibilityState!=='visible')return reply('hidden');if(!nav?.vibrate)return reply('unsupported');if(nav.userActivation?.hasBeenActive===false)return reply('needs-activation');try{return reply(nav.vibrate(pattern)?'requested':'rejected');}catch{return reply('unsupported');}
}

export const unifiedCounterPitch=e=>e?.privateTo?0:cardVariantPitchSemitones(e?.cardId,e?.phase);
