import {shadowHaptic} from './shadowBatchAudio.js';
import {isMetalRobotKind} from './metalRobotSpec.js';
import {metalRobotHaptic} from './metalRobotAudio.js';
import {ANTILIGHT_KIND} from './antilightPiercerSpec.js';
import {antilightHaptics} from './antilightAudio.js';
import {isCoreTargetingKind,CORE_TARGETING_KINDS} from './coreTargetingSpec.js';
import {isWaterWeaponKind,WATER_WEAPON_KINDS} from './waterWeaponSpec.js';
import {isWindWeaponKind} from './windWeaponSpec.js';
import {windWeaponSoundPlan} from './windWeaponAudio.js';
import {waterWeaponCue} from './waterWeaponAudio.js';
import {isIceWeaponKind} from './iceWeaponSpec.js';
import {iceWeaponHaptic} from './iceWeaponAudio.js';
import {coreTargetingCue} from './coreTargetingAudio.js';
import {isFanFragmentKind,FAN_FRAGMENT_KINDS} from './fanFragmentSpec.js';
import {fanFragmentCue} from './fanFragmentAudio.js';
import {isThermalFireKind,THERMAL_FIRE_KINDS} from './thermalFireSpec.js';
import {thermalFireCue} from './thermalFireAudio.js';
// I browser non confermano la presenza di un motore aptico: true = richiesta
// accettata, mai prova di una vibrazione fisica. Preferenza separata dai suoni.
import {probeHammerCue} from './probeHammerAudio.js';
import {isProbeHammerKind} from './probeHammerSpec.js';
import {coreThunderSoundPlan} from './coreThunderAudio.js';
import {commandLanceCue} from './commandLanceAudio.js';
import {stormCue} from './stormCapacitorAudio.js';
import {batchWeaponCue} from './weaponBatchAudio.js';
import {isBatchWeaponKind} from './weaponBatchSpec.js';
import {isFireOverloadKind,FIRE_OVERLOAD_KINDS} from './fireOverloadSpec.js';
import {fireOverloadCue} from './fireOverloadAudio.js';
export const HAPTICS_KEY='eclissi_haptics_enabled';
export function weaponHapticPattern(kind,phase,tier=2,coreStage=1,comboBonus=false,boost=0){
 if(kind==='robot-expansion-v1')return phase==='impact'?[16+3*tier]:phase==='block'?[8]:phase==='fire'?[6]:[];
 if(isMetalRobotKind(kind))return metalRobotHaptic(kind,phase,tier,boost);
 if(kind==='gravity-attack')return phase==='impact'?[14+4*tier]:[];
 if(kind?.startsWith('shadow-'))return shadowHaptic(kind.slice(7),phase,tier);
 if(kind===ANTILIGHT_KIND)return antilightHaptics(phase,tier);
 if(isWindWeaponKind(kind))return windWeaponSoundPlan(`${kind}_${phase}_${tier}`)?.haptic||[];
 if(isIceWeaponKind(kind))return iceWeaponHaptic(kind,phase,tier);
 if(isWaterWeaponKind(kind))return waterWeaponCue(Object.keys(WATER_WEAPON_KINDS).find(k=>WATER_WEAPON_KINDS[k]===kind),phase,tier).haptic;
 if(isCoreTargetingKind(kind))return coreTargetingCue(Object.keys(CORE_TARGETING_KINDS).find(k=>CORE_TARGETING_KINDS[k]===kind),phase,tier).haptic;
 if(isFanFragmentKind(kind))return fanFragmentCue(Object.keys(FAN_FRAGMENT_KINDS).find(k=>FAN_FRAGMENT_KINDS[k]===kind),phase,tier).haptic;
 if(isThermalFireKind(kind))return thermalFireCue(Object.keys(THERMAL_FIRE_KINDS).find(k=>THERMAL_FIRE_KINDS[k]===kind),phase,tier).haptic;
 if(isFireOverloadKind(kind))return fireOverloadCue(Object.keys(FIRE_OVERLOAD_KINDS).find(k=>FIRE_OVERLOAD_KINDS[k]===kind),phase,tier).haptic;
 if(isBatchWeaponKind(kind))return batchWeaponCue(kind,phase,tier)?.haptic||[];
 if(kind==='storm-capacitor-cloud')return stormCue(phase,tier).haptic;
 if(kind==='ionic-command-lance')return commandLanceCue(phase,tier).haptic;
 if(isProbeHammerKind(kind))return probeHammerCue(kind==='ionic-probe'?'probe':'hammer',phase,{bonus:comboBonus}).haptic;
 if(kind==='growing-thunder-core')return coreThunderSoundPlan('thunder-core_'+phase+'_'+['common','rare','epic','legendary'][tier]+'_'+coreStage)?.cue.haptic||[];
 if(kind?.startsWith('ionic-'))return phase==='charge'?[7]:phase==='fire'?[9]:phase==='impact'?[12]:phase==='block'?[7,15,7]:[];
 if(kind?.startsWith('light-')&&phase==='impact')return [12+tier*3];
 if(kind?.startsWith('light-')&&phase==='block')return [8,20,7];
 if(kind?.startsWith('light-')&&phase==='fire'){
  const taps={tracking:[8],fan:[5,23,5,23,5],engraving:[14,32,7],aperture:[6,25,14],solar:[16,45,14],reflection:[8,28,8],replica:[4,24,5],projector:[4,16,4,24,4],deflector:[8,40,10],weave:[5,18,5,24,7]};
  const pattern=taps[kind.slice(6)];return pattern?pattern.map((v,i)=>i%2?v:v+tier):[];
 }
 if(kind==='gravity-maul')return phase==='charge'?[8,65,12]:phase==='fire'?[24+tier*3]:
  phase==='impact'?[[42],[50,28,12],[58,24,18,38,8],[64,25,22,32,12]][tier]||[42]:[];
 if(kind==='steel-rail')return phase==='charge'?[6,45,8]:phase==='fire'?[12]:
  phase==='impact'?[[20],[22,18,8],[25,18,9,24,6],[28,17,10,22,7]][tier]||[20]:[];
 if(kind==='thermal-reclaimer')return phase==='charge'?tier===3?[7,35,9,35,13]:[8,45,10,45,12]:
  phase==='fire'?[22]:phase==='impact'?tier===3?[38,25,18,35,10]:[34,30,16]:[];
 if(kind==='magnetic-grapple')return phase==='charge'?[10,45,10]:
  phase==='fire'?[14]:phase==='release'?[8]:phase==='impact'?tier===3?[24,28,16,28,10]:tier===2?[22,30,14]:[22]:[];
 if(kind==='alloy-collision')return phase==='charge'?[12,65,12]:
  phase==='fire'?[16,70,20,70,24]:phase==='impact'?tier===3?[120,35,45,40,20]:[95,35,32]:phase==='release'?[12]:[];
 if(kind==='induction')return phase==='charge'?tier===3?[8,35,8,35,8,35,12]:[8,45,8,45,8]:
  phase==='fire'?[18]:phase==='impact'?tier===3?[36,25,14,25,8]:[32,30,12]:phase==='defense'?[12,25,18]:phase==='block'?[10]:[];
 if(kind==='cascade-piercer')return phase==='charge'?[8,50,10,45,12]:
  phase==='fire'?[22]:phase==='transfer'?[12,25,9]:phase==='impact'?tier===3?[34,25,12,25,8]:[32,25,12]:[];
 if(kind==='wandering-shrapnel')return phase==='charge'?tier>=2?[8,60,10]:[8]:
  phase==='fire'?[18]:phase==='impact'?tier===3?[32,25,14,25,8]:tier===2?[28,30,10]:[27]:[];
 return [];
}
export function hapticsEnabled(storage=globalThis.localStorage){
 try{return storage?.getItem(HAPTICS_KEY)!=='false';}catch{return true;}
}
export function cancelWeaponHaptics(nav=globalThis.navigator){
 try{nav?.vibrate?.(0);}catch{/* Nessuna conseguenza sul combattimento. */}
}
export function setHapticsEnabled(enabled){
 try{globalThis.localStorage?.setItem(HAPTICS_KEY,String(!!enabled));}catch{/* Sessione privata. */}
 if(!enabled)cancelWeaponHaptics();return !!enabled;
}
export function requestWeaponHaptic(kind,phase,tier,{nav=globalThis.navigator,
 doc=globalThis.document,storage=globalThis.localStorage,salvoCount=1,finisher=false,salvoLast=false,destroyed=false,jawPhase,inductionBonusPercent=0,coreStage=1,comboBonus=false,boost=0}={}){
 let pattern=weaponHapticPattern(kind,phase,tier,coreStage,comboBonus,boost);
 if(salvoCount>1){
  if(['fire','transfer'].includes(phase))pattern=[6+tier];
  if(phase==='impact')pattern=finisher?[40,25,14]:salvoLast?[28,22,10]:[9+tier*2];
 }
 if(destroyed&&!isWindWeaponKind(kind)&&!isFanFragmentKind(kind)&&!isFireOverloadKind(kind)&&!isBatchWeaponKind(kind)&&!isProbeHammerKind(kind)&&kind!=='storm-capacitor-cloud'&&kind!=='ionic-command-lance'&&kind!=='alloy-collision'&&phase==='impact'&&(salvoCount<=1||salvoLast))pattern=[45,20,16];
 if(jawPhase==='tear'&&phase==='impact')pattern=[38,22,15];
 if(inductionBonusPercent&&phase==='impact'&&pattern.length)pattern=[Math.min(60,pattern[0]+Math.round(inductionBonusPercent/5)),...pattern.slice(1)];
 const result=status=>({status,pattern,physicalVerified:false});
 if(!pattern.length)return result('none');
 if(!hapticsEnabled(storage))return result('muted');
 if(doc?.visibilityState!=='visible')return result('hidden');
 if(typeof nav?.vibrate!=='function')return result('unsupported');
 if(nav.userActivation&&nav.userActivation.hasBeenActive===false)return result('needs-activation');
 try{return result(nav.vibrate(pattern)?'requested':'rejected');}
 catch{return result('unsupported');}
}

