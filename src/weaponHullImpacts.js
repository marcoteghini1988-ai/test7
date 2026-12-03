import {isCoreTargetingKind,coreTargetingHullFrame} from './coreTargetingSpec.js';
import {isWaterWeaponKind,waterWeaponHullFrame} from './waterWeaponSpec.js';
import {isIceWeaponKind,iceWeaponHullFrame,ICE_KINDS} from './iceWeaponSpec.js';
import {isFanFragmentKind,fanFragmentHullFrame} from './fanFragmentSpec.js';
import {isThermalFireKind,thermalFireHullFrame} from './thermalFireSpec.js';
// A hit is an action on a real hull, not just camera shake. These profiles
// describe contact only; HP, targets, salvo counts and timings stay in combat.
import {isProbeHammerKind,probeHammerHullFrame} from './probeHammerSpec.js';
import {COMMAND_LANCE_KIND,commandLanceBattleHullFrame} from './commandLanceSpec.js';
import {STORM_CAPACITOR_KIND,stormBattleHullFrame} from './stormCapacitorSpec.js';
import {isBatchWeaponKind,batchBattleHullFrame} from './weaponBatchSpec.js';
import {clamp01,weaponHullFrame} from './weaponCinematicStyle.js';
import {isWindWeaponKind,windWeaponHullFrame} from './windWeaponSpec.js';
import {isFireOverloadKind,fireOverloadBattleHullFrame} from './fireOverloadSpec.js';
import {isMetalRobotKind,metalRobotHullFrame,RIVET,SHELL,IMPACTOR} from './metalRobotSpec.js';

const contacts=Object.freeze({
 [RIVET]:{kind:'peened-rivet',radius:.76,sparks:14,smoke:false},
 [SHELL]:{kind:'local-shard-rain',radius:1,sparks:24,smoke:true},
 [IMPACTOR]:{kind:'crushed-plate',radius:1.1,sparks:21,smoke:true},
 ...Object.fromEntries(ICE_KINDS.map(kind=>[kind,{kind:kind+'-hull-ice-contact',radius:1.15,sparks:0,smoke:false}])),
 'abyssal-compressed-water':{kind:'hydraulic-water-crown',radius:1,sparks:0,smoke:false},
 'twin-folded-water-crest':{kind:'folded-liquid-sheet-slap',radius:.85,sparks:0,smoke:false},
 'dual-feed-helical-water':{kind:'torsional-water-collapse',radius:1,sparks:0,smoke:false},
 'tidal-spreading-water-fan':{kind:'lateral-fanning-water-wash',radius:.9,sparks:0,smoke:false},
 'steering-liquid-water-jet':{kind:'oblique-steering-water-shear',radius:.78,sparks:0,smoke:false},
 'hydraulic-water-ram':{kind:'blunt-hydraulic-sheet-collapse',radius:1.04,sparks:0,smoke:false},
 'receding-low-tide-water':{kind:'receding-hull-wash',radius:.83,sparks:0,smoke:false},
 'floodgate-high-tide-water':{kind:'overturning-hull-surge',radius:1.16,sparks:0,smoke:false},
 'side-channel-water-jet':{kind:'sideways-liquid-shear',radius:.84,sparks:0,smoke:false},
 'isobaric-water-pressure-pulse':{kind:'compressed-water-splash',radius:.94,sparks:0,smoke:false},
 'incandescent-core-orb':{kind:'rising-furnace-deflagration',radius:1,sparks:15,smoke:true},
 'pyroclastic-targeting-bolt':{kind:'tangential-pyroclastic-flame-crest',radius:.7,sparks:11,smoke:true},
 'continuous-fire-curtain':{kind:'continuous-flame-hull-wash',radius:.85,sparks:12,smoke:false},
 'hollow-fire-vortex':{kind:'hollow-vortex-contraction',radius:1,sparks:16,smoke:false},
 'thermal-triple-bolt':{kind:'directional-fire-fan',radius:.85,sparks:12,smoke:false},
 'pyroballistic-spindle':{kind:'concentrated-pressure-collapse',radius:1,sparks:18,smoke:false},
 'binary-overload-plasma':{kind:'twin-plasma-pressure-burst',radius:1.1,sparks:18,smoke:false},
 'thermophagic-needle':{kind:'localized-thermal-needle',radius:.5,sparks:8,smoke:false},
 'crucible-shell':{kind:'ballistic-casing-detonation',radius:1.15,sparks:22,smoke:true},
 'temporal-judgment':{kind:'three-rings-concentrated-discharge',radius:1,sparks:18,smoke:false},
 'magmatic-mortar':{kind:'basalt-magma-splash',radius:1,sparks:24,smoke:true},
 'rotating-incinerator':{kind:'helical-plasma-contact',radius:.85,sparks:16,smoke:false},
 'plasma-burn':{kind:'locked-burn-tick',radius:.55,sparks:9,smoke:false},
 'storm-capacitor-cloud':{kind:'compressed-thundercloud-contact',radius:1,sparks:15,smoke:false},
 'ionic-command-lance':{kind:'command-lance-branched-contact',radius:.85,sparks:18,smoke:false},
 'ionic-probe':{kind:'probe-electric-contact',radius:.5,sparks:9,smoke:false},
 'thunder-hammer':{kind:'crescent-electric-detonation',radius:1.05,sparks:30,smoke:false},
 'growing-thunder-core':{kind:'electric-core-bloom',radius:1,sparks:26,smoke:false},
 'ionic-comb':{kind:'electric-grid',radius:.85,sparks:14,smoke:false},
 'ionic-dart':{kind:'helix-discharge',radius:.85,sparks:14,smoke:false},
 'ionic-whip':{kind:'electric-snap',radius:.85,sparks:14,smoke:false},
 'ionic-flash':{kind:'white-discharge',radius:.8,sparks:14,smoke:false},
 'gravity-maul':{kind:'compression-detonation',radius:1.13,sparks:18,smoke:true},
 'steel-rail':{kind:'armor-punch',radius:.85,sparks:17,smoke:false},
 'thermal-reclaimer':{kind:'plasma-bloom',radius:1.17,sparks:13,smoke:true},
 'magnetic-grapple':{kind:'jaw-bite',radius:.73,sparks:14,smoke:false},
 induction:{kind:'induction-rupture',radius:.96,sparks:15,smoke:false},
 'cascade-piercer':{kind:'drill-breach',radius:.84,sparks:17,smoke:true},
 'wandering-shrapnel':{kind:'fragmentation-burst',radius:1.04,sparks:20,smoke:true},
 'wind-air-shear':{kind:'localized-air-cut',radius:.55,sparks:0,smoke:false},
 'wind-counter-vortex':{kind:'hollow-air-collapse',radius:.75,sparks:0,smoke:false},
 'wind-air-spike':{kind:'compressed-air-punch',radius:.6,sparks:0,smoke:false},
 'wind-squall-pulse':{kind:'staged-pressure-squall',radius:.9,sparks:0,smoke:false},
 'wind-discard-cyclone':{kind:'cyclone-pressure',radius:1,sparks:0,smoke:false},
 'wind-crosswind-push':{kind:'sideways-air-push',radius:.8,sparks:0,smoke:false},
 'wind-pressure-collision':{kind:'wind-driven-hull-collision',radius:1,sparks:0,smoke:false},
 'wind-recoil-wake':{kind:'recovered-air-pressure',radius:.7,sparks:0,smoke:false},
 'wind-harmonic-pressure':{kind:'standing-pressure-node',radius:.72,sparks:0,smoke:false},
 'wind-venturi-collapse':{kind:'suction-pressure-collapse',radius:.73,sparks:0,smoke:false}
});
export function weaponHullImpactProfile(profile,shot){
 const material=contacts[profile?.kind];
 if(!profile?.approved||!material||!shot?.fires||shot.defenseBlocked)return null;
 const intermediate=(shot.salvoCount||1)>1&&!shot.salvoLast;
 // A real round can receive zero HP from exact integer salvo allocation.
 // It makes a small armor ping, never a fireball or a fictitious hull wound.
 const damaging=shot.actualDamage>0;
 return {...material,tier:profile.tier,damaging,intermediate,
  radius:material.radius*(intermediate?.72:1)*(shot.finisher?1.12:1)*(damaging?1:.40),
  sparks:isWaterWeaponKind(profile.kind)||isWindWeaponKind(profile.kind)?0:damaging?(intermediate?8:material.sparks+profile.tier*3):4,
  smoke:material.smoke&&damaging,
  durationMs:profile.impactMs,
  flashMs:profile.kind==='gravity-maul'?95:profile.kind==='thermal-reclaimer'?165:80,
  version:4};
}
// Live ship motion and the contact canvas consume the same pose, including
// the smaller intermediate salvo kicks. Passing light cannot erase a recoil.
export function weaponImpactHullFrame(profile,shot,age,{reduced=false}={}){
 if(isMetalRobotKind(profile.kind))return metalRobotHullFrame(profile,shot,age,reduced);
 if(isIceWeaponKind(profile.kind))return iceWeaponHullFrame(profile,shot,age,{reduced});
 if(isWaterWeaponKind(profile.kind))return waterWeaponHullFrame(profile,shot,age,{reduced});
 if(isWindWeaponKind(profile.kind))return windWeaponHullFrame(profile,shot,age,{reduced});
 if(isCoreTargetingKind(profile.kind))return coreTargetingHullFrame(profile,shot,age,{reduced});
 if(isFanFragmentKind(profile.kind))return fanFragmentHullFrame(profile,shot,age,{reduced});
 if(isThermalFireKind(profile.kind))return thermalFireHullFrame(profile,shot,age,{reduced});
 if(isFireOverloadKind(profile.kind))return fireOverloadBattleHullFrame(profile,shot,age,{reduced});
 if(isBatchWeaponKind(profile.kind))return batchBattleHullFrame(profile,shot,age,{reduced});
 if(profile.kind===STORM_CAPACITOR_KIND)return stormBattleHullFrame(profile,shot,age,{reduced});
 if(profile.kind===COMMAND_LANCE_KIND)return commandLanceBattleHullFrame(profile,shot,age,{reduced});
 if(isProbeHammerKind(profile.kind))return probeHammerHullFrame(profile,shot,age,{reduced});
 const pose=weaponHullFrame(profile.kind,age,profile.impactMs,{tier:profile.tier,
  direction:shot.who==='A'?-1:1,reduced,blocked:!!shot.defenseBlocked||!shot.fires,coreStage:shot.coreChargeStage||1});
 if(shot.jawPhase==='tear'&&shot.fires&&!reduced){pose.y*=1.4;pose.roll*=1.35;}
 if((shot.salvoCount||1)>1&&!shot.salvoLast){
  for(const k of ['x','y','roll','pitch','lift','thrust'])pose[k]*=.5;
  pose.light*=.7;
 }
 if(shot.fires&&shot.actualDamage<=0){
  for(const k of ['x','y','roll','pitch','lift','thrust'])pose[k]=0;
  pose.light*=.3;
 }
 return pose;
}
export function weaponHullContactPoint(point,pose){
 return {...point,x:point.x+pose.x,y:point.y+pose.y+pose.lift};
}
// Readable local explosions. Size follows the measured ship, not the screen
// or the amount of HP; a stronger rarity never hides the entire fleet.
export function weaponHullImpactRadius(point,contact){
 const hull=Math.max(17,Math.min(38,Number(point.radius)||25));
 return Math.min(52,hull*contact.radius*(1+contact.tier*.045));
}
export const hullImpactEnvelope=(age,duration)=>age<0||age>=duration?0:
 Math.min(1,age/12+.25)*(1-clamp01(age/duration))**1.25;

