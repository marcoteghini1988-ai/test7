import {pairedComboHas,pairedComboVisual} from './pairedComboMedia.js';
import {ROBOT_COMBO_BY_ID} from './fleetNext/robotComboCards.js';
import {standaloneGlow} from './standaloneComboMedia.js';
import {standaloneComboProfile} from './standaloneComboMedia.js';
import {expansionProfile,expansionCard,expansionSignature} from './robotExpansionVfx.js';
import {lightDescriptor} from './lightBattleSequence.js';
import {lightContactMs} from './lightTimings.js';
import {triphaseProfile,triphaseContributions} from './triphaseSpec.js';
import {earthEffectProfile,earthShotDetails} from './earthBattleSpec.js';
import {gravityEffectKinds,gravityFamily,gravityTimings} from './gravityBattleSequence.js';
import {shadowEffectProfile} from './shadowBatchSpec.js';
import {antilightEffectProfile,antilightVariant} from './antilightPiercerSpec.js';
import {coreTargetingEffectProfile,coreTargetingVariant} from './coreTargetingSpec.js';
import {waterWeaponEffectProfile,waterWeaponVariant,WATER_TWIN_GAP_MS,WATER_TRACKING_GAP_MS} from './waterWeaponSpec.js';
import {iceWeaponEffectProfile,iceWeaponVariant} from './iceWeaponSpec.js';
import {fanFragmentEffectProfile,fanFragmentVariant} from './fanFragmentSpec.js';
import {thermalFireEffectProfile,thermalFireVariant} from './thermalFireSpec.js';
// I colpi visualizzati provengono dal motore: la rarità cambia la finitura,
// mai il numero di danni o di bersagli deciso dalla Carta Arma.
import {projectMachineBerths} from './fleetNext/battlePresentation.js';
import {ALL_WEAPON_BY_ID,CURRENT_WEAPON_BY_ID,WEAPON_NEAR_FINAL_BY_ID} from './fleetNext/weaponRarityEvolutions.js';
import {windWeaponVariant,windWeaponEffectProfile} from './windWeaponSpec.js';
import {metalWeaponEffectProfile} from './metalWeaponBattleVisuals.js';
import {metalRobotKind,metalRobotEffect,RIVET_GAP_MS} from './metalRobotSpec.js';
import {chainWeaponEffectProfile} from './chainWeaponBattleVisuals.js';
import {precisionWeaponEffectProfile,cascadeImpactPresentation} from './precisionWeaponBattleVisuals.js';
import {ionicWeaponEffectProfile} from './ionicWeaponBattleVisuals.js';
import {probeHammerEffectProfile,probeHammerVariant,PROBE_HAMMER_TIMING} from './probeHammerSpec.js';
import {commandLanceEffectProfile,commandLanceVariant} from './commandLanceSpec.js';
import {stormCapacitorEffectProfile,stormCapacitorVariant} from './stormCapacitorSpec.js';
import {batchWeaponEffectProfile,batchWeaponVariant} from './weaponBatchSpec.js';
import {coreThunderEffectProfile} from './coreThunderBattleVisuals.js';
import {approvedWeaponSalvo} from './fleetNext/approvedWeaponSalvos.js';
import {fireOverloadEffectProfile,fireOverloadVariant,FIRE_OVERLOAD_TIMING} from './fireOverloadSpec.js';

export const MAGLIO_CARD_ID='weapon-confirmed-metallic-maglio';
export const MAGLIO_VARIANTS=Object.freeze([
 {id:MAGLIO_CARD_ID,rarity:'Comune',folder:'',impactScale:1},
 {id:MAGLIO_CARD_ID+'-rarity-r',rarity:'Rara',folder:'rara/',impactScale:1.1},
 {id:MAGLIO_CARD_ID+'-rarity-e',rarity:'Epica',folder:'epica/',impactScale:1.2},
 {id:MAGLIO_CARD_ID+'-rarity-l',rarity:'Leggendaria',folder:'leggendaria/',impactScale:1.34}
].map(Object.freeze));
export const maglioVariant=id=>MAGLIO_VARIANTS.find(v=>v.id===id)||null;
// Volo leggibile dei proiettili approvati; il timer del turno riparte a fine impatto.
export const MAGLIO_FLIGHT_MS=1400;
export const MAGLIO_IMPACT_MS=950;
export const weaponShotStartMs=(revealCount,shots=[])=>shots.length&&((shots.every(s=>s.standaloneCombo)&&revealCount===1)||shots.every(s=>s.pairedCombo))?350:980+revealCount*520;
export const MAGLIO_FX_MS=weaponShotStartMs(1)+MAGLIO_FLIGHT_MS+MAGLIO_IMPACT_MS+150;
export const MAGLIO_SHOT_GAP_MS=260;
const ASSET_ROOT=(import.meta.env?.VITE_ASSET_ROOT||'/assets').replace(/\/+$/,'');
export const MAGLIO_PROJECTILE_ATLAS=ASSET_ROOT+'/fleet-weapons/maglio/projectiles/approved-atlas.png';
export const MAGLIO_ATLAS_SIZE=Object.freeze({width:1922,height:818,cellWidth:480.5});
const RARITY_TIER=Object.freeze({Comune:0,Rara:1,Epica:2,Leggendaria:3});
// Le altre carte mantengono il segnaposto attuale finché fronte, sparo e suono
// non vengono progettati e approvati insieme, per ID di carta e rarità.
const LEGACY_EFFECT=Object.freeze({
 kind:'legacy-pulse',core:'#9deaff',glow:'#8eeaff',secondary:'#ffad48',
 impactCore:'#fff9dc',impactGlow:'#ffab4b',impactSecondary:'#ffad48'
});
const MAGLIO_FINISH=Object.freeze([
 {core:'#ffe2b5',glow:'#ff7b16',secondary:'#ffb34f'},
 {core:'#ffe2b8',glow:'#ff8425',secondary:'#f6be77'},
 {core:'#fff0d2',glow:'#ff8b25',secondary:'#fff4df'},
 {core:'#fff5ff',glow:'#b38aff',secondary:'#7fdfff'}
]);
export function weaponEffectProfile(id,shot){
 const standalone=standaloneComboProfile(id,shot);if(standalone)return standalone;
 if(pairedComboHas(id)){const c=ROBOT_COMBO_BY_ID[id],elementId=shot?.elementId||c.elementId,glow=standaloneGlow[elementId]||'#fff';return {approved:true,kind:'paired-combo',cardId:id,familyId:id,elementId,rarity:c.rarita,tier:c.rarita==='Epica'?2:3,core:glow,glow,secondary:glow,flightMs:shot?.burnTick?1:440,impactMs:420,chargeMs:0,pairedCombo:true};}
 if(expansionCard(id))return expansionProfile(id,shot);
 const definition=WEAPON_NEAR_FINAL_BY_ID[id];
 if(!definition)return null;
 const tier=RARITY_TIER[definition.rarita]??0;
 const light=lightDescriptor(id);
 if(light)return {cardId:id,familyId:definition.weaponFamilyId||id,elementId:definition.elementId,rarity:definition.rarita,
  kind:'light-'+light.kind,tier,approved:true,flightMs:lightContactMs[light.kind],impactMs:950,chargeMs:0,sound:null};
 const triphase=triphaseProfile(id);
 if(triphase)return triphase;
 const earth=earthEffectProfile(id);
 if(earth)return earth;
 const gravity=gravityFamily(id);
 if(gravity)return Object.freeze({cardId:id,familyId:definition.weaponFamilyId||id,elementId:definition.elementId,rarity:definition.rarita,
  kind:gravityEffectKinds[gravity-1],tier,approved:true,flightMs:gravityTimings.flight*gravityTimings.hit,impactMs:gravityTimings.tail,chargeMs:0,sound:null});
 const maglio=!!maglioVariant(id);
 const finish=maglio?MAGLIO_FINISH[tier]:LEGACY_EFFECT;
 const profile={
  cardId:id,familyId:definition.weaponFamilyId||id,
  rarity:definition.rarita,elementId:definition.elementId,
  pattern:definition.effectSpec?.weaponProfile?.pattern||definition.effectSpec?.damageMode,
  kind:maglio?'gravity-maul':LEGACY_EFFECT.kind,
  approved:maglio,tier:maglio?tier:0,
  flightMs:maglio?MAGLIO_FLIGHT_MS:470,impactMs:maglio?MAGLIO_IMPACT_MS:700,
  ...(maglio?{projectileArt:MAGLIO_PROJECTILE_ATLAS,
   spriteCell:tier,spriteSize:142+tier*10}:{}),
  trailBands:maglio?1+tier:1,impactRings:maglio?1+tier:1,
  scale:maglio?1+tier*.12:1,impactScale:maglioVariant(id)?.impactScale||1,
  ...finish,
  ...(maglio?{chargeMs:420,sequence:['piston-pressure','orbital-sling','gravity-well','prismatic-implosion'][tier],
   sound:{charge:'maglio_charge_'+['common','rare','epic','legendary'][tier],
   fire:'maglio_fire_'+['common','rare','epic','legendary'][tier],
   impact:'maglio_impact_'+['common','rare','epic','legendary'][tier]}}:{sound:null}),
  // Arqevrasto reads the playable HP values, including for older replays.
  ...metalRobotEffect(CURRENT_WEAPON_BY_ID[id]||definition,tier,shot),
  ...metalWeaponEffectProfile(id),...chainWeaponEffectProfile(id,shot),...precisionWeaponEffectProfile(id,shot),...ionicWeaponEffectProfile(id),...coreThunderEffectProfile(id,shot),...probeHammerEffectProfile(id,shot),...commandLanceEffectProfile(id),...stormCapacitorEffectProfile(id),...batchWeaponEffectProfile(id,shot),...fireOverloadEffectProfile(id,shot),...thermalFireEffectProfile(id,shot),...fanFragmentEffectProfile(id),...coreTargetingEffectProfile(id,shot),...waterWeaponEffectProfile(id,shot),...windWeaponEffectProfile(id,shot,definition),...iceWeaponEffectProfile(id,tier),...antilightEffectProfile(id),...shadowEffectProfile(id)
 };
 const salvo=approvedWeaponSalvo(id);
 const flight=salvo?.count>1?salvo.flightMs:profile.flightMs;
 const last=!!shot?.salvoCount&&shot.salvoIndex===shot.salvoCount-1;
 const charge=shot?.finisher&&salvo?.style==='six-plus-lance'?360:shot?.salvoIndex>0?0:profile.chargeMs;
 return Object.freeze({...profile,...(salvo?{salvoCount:salvo.count,choreography:salvo.style}:{}),salvoLast:last,
  flightMs:shot?.cascadeTransfer?profile.flightMs:shot?.finisher&&salvo?.style==='six-plus-lance'?1250:flight,
  impactMs:shot?.salvoCount>1&&!last?Math.round(profile.impactMs*.48):profile.impactMs,
  chargeMs:charge,sound:profile.sound?{...profile.sound,charge:charge?profile.sound.charge:null}:profile.sound});
}
// Ancora centrale per i consumatori storici. La scena approvata usa
// weaponLaunchOrigin, con coordinate variabili lungo il bordo corretto.
export function weaponPortalOrigin(who){
 return who==='A'?Object.freeze({x:225,y:812,edge:'bottom-usb'}):
  who==='B'?Object.freeze({x:225,y:-12,edge:'top-opponent'}):null;
}
export function maglioModelPath(id){
 const variant=maglioVariant(id);
 return variant?'/assets/fleet-weapons/maglio/models/'+(variant.folder.slice(0,-1)||'comune')+'.glb':null;
}
export function maglioArtwork(id,side){
 const variant=maglioVariant(id);
 return variant?'/assets/fleet-weapons/maglio/'+variant.folder+
  (side==='enemy'?'enemy':'player')+'.webp':null;
}
export function maglioShots(events=[]){
 return events.filter(e=>e?.kind==='weapon-base-shot'&&maglioVariant(e.cardId)&&
  ['A','B'].includes(e.who)&&[0,1].includes(e.machineSlot)).map((e,index)=>({
   ...e,delayMs:index*MAGLIO_SHOT_GAP_MS,
   fires:!e.blocked&&e.actualDamage>0&&!!e.targetKind&&!!e.targetId
  }));
}
// Le altre Carte Arma usano lo stesso ingresso dal bordo, con impulsi energetici.
// Ogni bersaglio e ogni danno vengono dagli eventi del motore, mai dal renderer.
function weaponEventPresentation(events=[]){
 const shots=[],transfers=[];let reservedUntil=0;
 const sequential=events.some(e=>e.pattern==='elemental-combo'||e.standaloneCombo||metalRobotKind(e.cardId)||triphaseProfile(e.cardId)||earthEffectProfile(e.cardId)||antilightVariant(e.cardId)||iceWeaponVariant(e.cardId)||waterWeaponVariant(e.cardId)||coreTargetingVariant(e.cardId)||fireOverloadVariant(e.cardId)||thermalFireVariant(e.cardId)||fanFragmentVariant(e.cardId)||windWeaponVariant(e.cardId));
 const nextAction=()=>Math.max(reservedUntil,0,...shots.map(s=>{
  const p=weaponEffectProfile(s.cardId,s);return (s.delayMs||0)+(p?.flightMs||470)+(p?.impactMs||700)+(s.projectileHits?.at(-1)?.delayMs||0)+220;
 }));
 for(const [eventIndex,event] of events.entries()){
  if(!['A','B'].includes(event?.who))continue;
  if(event.kind==='weapon-self-cost'&&fireOverloadVariant(event.cardId)&&event.selfDamage>0){
   const delayMs=nextAction();transfers.push({...event,phase:'cost',delayMs,durationMs:FIRE_OVERLOAD_TIMING.returnMs});
   reservedUntil=delayMs+FIRE_OVERLOAD_TIMING.returnMs+220;continue;
  }
  if(['weapon-base-shot','weapon-cryo-shot','strategy-weapon-shot'].includes(event.kind)){
   shots.push({...event,delayMs:sequential?nextAction()+(weaponEffectProfile(event.cardId)?.chargeMs||0):shots.length*MAGLIO_SHOT_GAP_MS,
    fires:(earthEffectProfile(event.cardId)||waterWeaponVariant(event.cardId)||coreTargetingVariant(event.cardId))&&event.projectileEmitted!=null?!!event.projectileEmitted:!event.blocked&&event.actualDamage>0&&!!event.targetKind&&!!event.targetId});
  }else if(event.kind==='next-weapon-shot'&&event.elementId==='mineral'){
   // One activation per machine. Area attacks report the actual targets together;
   // unpaid stages and a clamp whose target has disappeared produce no projectile.
   const start=nextAction(),earth=earthShotDetails(events,event,eventIndex);
   for(const [impactIndex,impact] of (event.impacts||[]).entries())shots.push({...event,...impact,
    impactIndex,visualGroupId:event.who+':'+eventIndex,delayMs:start,sharedSweep:true,...earth,
    fires:impact.actualDamage>0&&!!impact.targetKind&&!!impact.targetId});
  }else if(event.kind==='next-weapon-shot'&&windWeaponVariant(event.cardId)){
   const groupStart=nextAction()+(weaponEffectProfile(event.cardId)?.chargeMs||0);
   const count=events.find(e=>e.kind==='next-weapon-vortex'&&e.cardId===event.cardId&&e.who===event.who)?.discardCount||0;
   const area=['squall-pulse','discard-cyclone','crosswind-push','pressure-collision'].includes(windWeaponVariant(event.cardId).slug);
   for(const [impactIndex,hit] of (event.impacts||[]).entries())shots.push({...event,
    visualGroupId:event.who+':'+eventIndex,impactIndex,discardCount:count,sharedSweep:area,
    targetKind:hit.targetKind,targetId:hit.targetId,nominalDamage:hit.nominalDamage,
    actualDamage:hit.actualDamage,defenseBlocked:!!hit.defenseBlocked,allyShipId:hit.allyShipId,
    delayMs:groupStart,fires:hit.actualDamage>0&&!!hit.targetKind&&!!hit.targetId});
  }else if(event.kind==='weapon-designed-shot'&&event.pattern==='elemental-combo'&&pairedComboHas(event.cardId)){
   const start=nextAction();
   const hits=(event.impacts||[]).filter(h=>h.projectileEmitted&&h.targetKind&&h.targetId);
   for(const [impactIndex,h] of hits.entries()){
    const visual=pairedComboVisual(event.cardId,h.phase);if(!visual)continue;
    shots.push({...event,...h,impactIndex,visual,pairedCombo:true,delayMs:start+impactIndex*220,visualGroupId:event.who+':'+eventIndex+':'+impactIndex,fires:!h.defenseBlocked&&h.actualDamage>0,defenseBlocked:!!h.defenseBlocked});
   }
   if(hits.length)reservedUntil=start+(hits.length-1)*220+440+420;
  }else if(event.kind==='robot-combo-burn'&&event.actualDamage>0&&pairedComboHas(event.cardId)){
   const start=nextAction(),visual=pairedComboVisual(event.cardId,'combo');
   shots.push({...event,pairedCombo:true,visual,phase:'combo',burnTick:true,elementId:'plasma',targetId:event.targetKind==='part'?'weapons':event.targetId,delayMs:start,fires:true,defenseBlocked:false});
  }else if(event.kind==='weapon-designed-shot'&&event.standaloneCombo){
   const start=nextAction();for(const [impactIndex,h] of (event.impacts||[]).entries()){if(!h.projectileEmitted||!h.targetKind||!h.targetId)continue;shots.push({...event,...h,impactIndex,activationStartMs:start,visualGroupId:event.activationId,delayMs:start+h.launchMs,fires:!h.defenseBlocked,defenseBlocked:!!h.defenseBlocked});}
   reservedUntil=start+event.durationMs;
  }else if(event.kind==='weapon-designed-shot'&&event.pattern==='robot-expansion-v1'&&expansionCard(event.cardId)){
   // Flatten ONLY engine-emitted actual projectiles. Simultaneous action groups share a clock;
   // sequential contacts get a real distinct time. Zero damage keeps contact, not recoil.
   const emitted=(event.impacts||[]).filter(hit=>hit.projectileEmitted===true&&hit.targetKind&&hit.targetId);
   if(!emitted.length)continue;
   const profile=weaponEffectProfile(event.cardId,event);if(!profile)continue;
   const start=nextAction(),times=new Map();let groupOrder=0;
   for(const [impactIndex,hit] of emitted.entries()){
    const simultaneous=hit.timing==='simultaneous'&&!!hit.groupId;
    const key=simultaneous?hit.groupId+':'+hit.actionIndex:'packet:'+impactIndex;
    if(!times.has(key))times.set(key,groupOrder++);
    const visualGroupId=event.who+':'+eventIndex+':'+key;
    const areaMotif=new Set(['electric-ring','electric-storm','electric-vortex','low-tide','silica-field','fragment-vortex','seismic-fissure','harmonic-wave','crosswind-thrust','triple-squall','discard-cyclone','piston-wave','polar-fracture','rime-burst','well-release']);
    const sharedSweep=simultaneous&&areaMotif.has(expansionSignature(event)?.flight.mode)&&emitted.filter(q=>q.groupId===hit.groupId&&q.actionIndex===hit.actionIndex).length>1;
    shots.push({...event,...hit,impactIndex,visualGroupId,sharedSweep,sweepLead:!shots.some(s=>s.visualGroupId===visualGroupId),
     delayMs:start+times.get(key)*MAGLIO_SHOT_GAP_MS,fires:!hit.defenseBlocked,defenseBlocked:!!hit.defenseBlocked,
     expansion:true,projectileHits:undefined});
   }
  }else if(metalRobotKind(event.cardId)&&['weapon-designed-shot','weapon-provisional-shot'].includes(event.kind)){
   const start=nextAction()+weaponEffectProfile(event.cardId).chargeMs;
   for(const [impactIndex,hit] of (event.impacts||[]).entries()){
    const emitted=hit.projectileEmitted??(hit.actualDamage>0||hit.defenseBlocked);
    if(!emitted||!hit.targetKind||!hit.targetId)continue;
    shots.push({...event,...hit,impactIndex,visualGroupId:event.who+':'+eventIndex,
     delayMs:start+impactIndex*RIVET_GAP_MS,fires:!hit.defenseBlocked});
   }
  }else if(['weapon-multi-shot','weapon-designed-shot','weapon-provisional-shot'].includes(event.kind)||
   (event.kind==='next-weapon-shot'&&waterWeaponVariant(event.cardId))){
   const earth=earthEffectProfile(event.cardId)?earthShotDetails(events,event,eventIndex):null;
   let groupStart=sequential?nextAction()+(weaponEffectProfile(event.cardId)?.chargeMs||0):shots.length*MAGLIO_SHOT_GAP_MS;
   const windArea=!!windWeaponVariant(event.cardId)&&['squall-pulse','discard-cyclone','crosswind-push','pressure-collision'].includes(windWeaponVariant(event.cardId).slug);
   const pair=probeHammerVariant(event.cardId),lance=commandLanceVariant(event.cardId),preceding=shots.filter(s=>pair||lance||probeHammerVariant(s.cardId)||commandLanceVariant(s.cardId));
   if(preceding.length)groupStart=Math.max(groupStart,...preceding.map(s=>(s.delayMs||0)+(weaponEffectProfile(s.cardId,s)?.flightMs||470)+(s.projectileHits?.at(-1)?.delayMs||0)+PROBE_HAMMER_TIMING.betweenActivations));
   const storm=stormCapacitorVariant(event.cardId)||batchWeaponVariant(event.cardId),stormPreceding=shots.filter(s=>storm||stormCapacitorVariant(s.cardId)||batchWeaponVariant(s.cardId));
   if(stormPreceding.length)groupStart=Math.max(groupStart,...stormPreceding.map(s=>{
    const p=weaponEffectProfile(s.cardId,s),next=weaponEffectProfile(event.cardId);
    return (s.delayMs||0)+p.flightMs+p.impactMs+(next.chargeMs||0)+150;
   }));
   if(event.jawCombo){
    const arrivals=shots.filter(s=>s.who===event.who&&event.jawMachineIds?.includes(s.machineId))
     .map(s=>(s.delayMs||0)+(weaponEffectProfile(s.cardId,s)?.flightMs||1450));
    groupStart=Math.max(groupStart,...arrivals.map(t=>t+630));
   }
   for(const [impactIndex,hit] of (event.impacts||[]).entries())shots.push({...event,
    visualGroupId:event.who+':'+eventIndex,impactIndex,
    defenseBlocked:!!hit.defenseBlocked||event.pattern==='induction'&&hit.actualDamage===0&&
     events[eventIndex-1]?.kind==='block'&&events[eventIndex-1]?.who===event.who,
    targetKind:hit.targetKind,targetId:hit.targetId,actualDamage:hit.actualDamage,
    ...(hit.characterCardId?{characterCardId:hit.characterCardId,characterBonusActive:true}:{}),
    nominalDamage:hit.nominalDamage,appliedPower:hit.appliedPower,characterBonus:!!hit.characterBonus,projectileEmitted:hit.projectileEmitted,projectileHits:hit.projectileHits,destroyed:!!hit.destroyed,
    sharedSweep:windArea||fanFragmentVariant(event.cardId)?.kind==='fan'||waterWeaponVariant(event.cardId)?.kind==='fan',sweepLead:impactIndex===0,
    delayMs:windArea?groupStart:waterWeaponVariant(event.cardId)?.kind==='twin'?groupStart+impactIndex*WATER_TWIN_GAP_MS:waterWeaponVariant(event.cardId)?.kind==='tracking'?groupStart+impactIndex*WATER_TRACKING_GAP_MS:waterWeaponVariant(event.cardId)?groupStart:coreTargetingVariant(event.cardId)?groupStart:fanFragmentVariant(event.cardId)?.kind==='fan'?groupStart:thermalFireVariant(event.cardId)?.kind==='battery'?groupStart+impactIndex*380:fireOverloadVariant(event.cardId)?groupStart:batchWeaponVariant(event.cardId)?.kind==='mortar'?groupStart+impactIndex*480:pair?groupStart+impactIndex*PROBE_HAMMER_TIMING.betweenSlashes:event.jawCombo?groupStart:Math.max(groupStart,shots.length*MAGLIO_SHOT_GAP_MS),
    ...cascadeImpactPresentation(event,impactIndex,events,groupStart),...earth,
    fires:(earthEffectProfile(event.cardId)||waterWeaponVariant(event.cardId)||coreTargetingVariant(event.cardId))&&hit.projectileEmitted!=null?!!hit.projectileEmitted:hit.actualDamage>0&&!!hit.targetKind&&!!hit.targetId});
  }else if(event.kind==='weapon-burn'&&batchWeaponVariant(event.cardId)){
   const delayMs=Math.max(0,...shots.map(s=>{const p=weaponEffectProfile(s.cardId,s);return (s.delayMs||0)+p.flightMs+p.impactMs;}))+150;
   shots.push({...event,who:event.who==='A'?'B':'A',damagedSide:event.who,burnTick:true,targetKind:'part',targetId:'weapons',delayMs,
    fires:event.actualDamage>0,defenseBlocked:false,actualDamage:event.actualDamage});
  }else if(event.kind==='impact'&&event.independentWeaponShot&&event.weaponContributors?.length){
   // Le Armi storiche sommano il danno in un solo impatto: una traiettoria
   // per ogni bersaglio reale, senza inventare proiettili o danni separati.
   const feeds=triphaseContributions(event,events.slice(0,eventIndex)),first=event.weaponContributors[0];
   const lead=feeds.reduce((best,c)=>!best||triphaseProfile(c.cardId).stage>triphaseProfile(best.cardId).stage?c:best,null);
   const selected=event.weaponContributors.find(id=>fanFragmentVariant(id))||
    (lead&&(!weaponEffectProfile(first)?.approved||triphaseProfile(first))?lead.cardId:first);
   const triphase=triphaseProfile(selected),specific=fanFragmentVariant(selected)||triphase;
   const detail=event.weaponChargeContributions?.find(c=>c.cardId===selected);
   const leadFeed=feeds.find(c=>c.cardId===selected);
   const charge=Math.max(weaponEffectProfile(selected)?.chargeMs||0,...feeds.map(c=>triphaseProfile(c.cardId).chargeMs));
   const groupStart=specific||sequential?nextAction()+charge:0;
   for(const hit of (specific?event.weaponContacts||event.targets:event.targets)||[])shots.push({
    who:event.who,kind:'weapon-combined-shot',cardId:selected,
    ...(feeds.length?{triphaseFeeds:feeds,triphaseChained:triphase&&leadFeed?.chained===true}:{}),
    contributors:event.weaponContributors,machineSlot:detail?.machineSlot??leadFeed?.machineSlot??0,machineId:detail?.machineId??leadFeed?.machineId,
    discardCharge:detail?.charge,nominalDamage:detail?.nominalDamage,visualGroupId:event.who+':'+eventIndex,defenseBlocked:!!hit.defenseBlocked,destroyed:!!hit.destroyed,
    targetKind:hit.kind,targetId:hit.id,actualDamage:hit.damage,
    delayMs:specific||sequential?groupStart:shots.length*MAGLIO_SHOT_GAP_MS,
    fires:(triphase?!hit.defenseBlocked:hit.damage>0)&&!!hit.kind&&!!hit.id
   });
  }
 }
 for(const event of events){
  const phase=event.kind==='weapon-enemy-recharge'?'charge':event.kind==='weapon-heal'?'heal':null;
  if(!phase||!fireOverloadVariant(event.cardId)||!(phase==='charge'?event.actualAbsorbed>0:event.actualHealing>0))continue;
  const hit=shots.find(s=>s.cardId===event.cardId&&s.machineId===event.machineId&&s.who===event.who&&s.targetId===event.sourceTargetId&&s.fires&&!s.defenseBlocked);
  if(!hit)continue;
  transfers.push({...event,phase,delayMs:hit.delayMs+weaponEffectProfile(hit.cardId,hit).flightMs+(phase==='charge'?130:260),durationMs:FIRE_OVERLOAD_TIMING.returnMs});
 }
 for(const group of new Set(shots.filter(s=>s.sharedSweep).map(s=>s.visualGroupId))){const lead=shots.find(s=>s.visualGroupId===group&&(s.fires||s.defenseBlocked));for(const s of shots.filter(s=>s.visualGroupId===group))s.sweepLead=s===lead;}
 return {shots,transfers};
}
export const fleetWeaponShots=(events=[])=>weaponEventPresentation(events).shots;
export const fleetWeaponTransfers=(events=[])=>weaponEventPresentation(events).transfers;
// Aggregate weapon activations remain available for rules, HP and combo
// diagnostics. The live scene consumes only projectile packets issued by
// the combat emitter, with exact per-projectile damage attribution.
export function fleetWeaponProjectiles(events=[]){
 return fleetWeaponShots(events).flatMap(shot=>{
  const packets=shot.projectileHits;
  if(!packets?.length)return [shot];
  return packets.map(packet=>({...shot,projectileHits:undefined,
   activationDamage:shot.actualDamage,actualDamage:packet.actualDamage,
   salvoIndex:packet.index,salvoCount:packet.count,finisher:packet.finisher,
   salvoLast:packet.index===packet.count-1,
   visualScale:packet.visualScale,salvoStyle:shot.salvo?.style,
   transferEnergySpent:packet.index===0?(shot.transferEnergySpent||0):0,
   delayMs:(shot.delayMs||0)+packet.delayMs,
   // A zero allocation can still be a real round in an authorized volley.
   // It never claims extra HP; a completely blocked volley stays suppressed.
   fires:shot.fires,defenseBlocked:shot.defenseBlocked}));
 });
}
export function maglioResolutionMs(events=[],selectedCards=[],extraRevealIds=[]){
 return weaponResolutionMs(events,selectedCards,extraRevealIds);
}

// La stessa lista serve a calcolare i tempi e a mostrare le carte. I doppioni
// scelti restano due carte; un'Arma già sul tavolo aggiunge una sola anteprima.
export function weaponVisualCards(shots=[],selectedCards=[],events=[],extraRevealIds=[]){
 const cards=selectedCards.map(c=>typeof c==='string'?{id:c,grade:1}:c);
 const sources=[...shots,...events.filter(e=>e.kind==='weapon-self-cost'&&e.selfDamage>0&&fireOverloadVariant(e.cardId))];
 for(const shot of sources)if(!shot.burnTick&&!cards.some(c=>c.id===shot.cardId))
  cards.push({id:shot.cardId,grade:1});
 for(const id of extraRevealIds)if(id&&!cards.some(c=>c.id===id))cards.push({id,grade:1});
 return cards;
}
export function weaponResolutionMs(events=[],selectedCards=[],extraRevealIds=[]){
 const allShots=fleetWeaponProjectiles(events),shots=allShots.filter(shot=>shot.fires||shot.defenseBlocked);
 const breaks=events.filter(e=>e.kind==='weapon-break-defense'&&chainWeaponEffectProfile(e.cardId));
 const coreExpiry=events.some(e=>e.kind==='weapon-core-expired');
 const coreFeedback=allShots.some(s=>s.coreChargeLost||s.energySpent>0&&coreThunderEffectProfile(s.cardId));
 const transfers=fleetWeaponTransfers(events);
 const windRecoil=events.some(e=>e.kind==='next-weapon-recoil'&&windWeaponVariant(e.cardId)?.slug==='pressure-collision'&&e.selfDamage>0);
 if(!shots.length&&!breaks.length&&!coreExpiry&&!coreFeedback&&!transfers.length&&!windRecoil)return 0;
 const start=weaponShotStartMs(weaponVisualCards(allShots,selectedCards,events,extraRevealIds).length,allShots);
 const end=Math.max(0,...shots.map(shot=>{
  const profile=weaponEffectProfile(shot.cardId,shot);
  return start+(shot.delayMs||0)+(profile?.flightMs||470)+(profile?.impactMs||700)+150;
 }));
 // Conserva l'attesa precedente degli effetti provvisori delle altre Armi.
 const legacy=shots.some(s=>!weaponEffectProfile(s.cardId)?.approved)?4850+(shots.length-1)*MAGLIO_SHOT_GAP_MS:0;
 // La rimozione di una Difesa è un evento autonomo, anche se lo sparo è bloccato.
 const comboEnd=Math.max(0,...shots.filter(s=>s.standaloneCombo).map(s=>start+s.activationStartMs+s.durationMs));
 return Math.max(legacy,end,comboEnd,...transfers.map(t=>start+t.delayMs+t.durationMs+150),windRecoil?start+1290+620:0,breaks.length?start+1100:0,coreFeedback?start+150:0,
  coreExpiry?weaponExpiryStartMs(allShots,start)+720:0);
}
export function weaponExpiryStartMs(shots=[],start=0){
 return Math.max(160,...shots.filter(s=>s.fires||s.defenseBlocked).map(s=>{
  const p=weaponEffectProfile(s.cardId,s);return start+(s.delayMs||0)+(p?.flightMs||470)+(p?.impactMs||700)+150;
 }));
}
// Durante gli effetti la plancia conserva gli HP precedenti. Lo snapshot
// del Maglio risolto mantiene il nome nello slot anche sul lato IA.
export function maglioPresentationBerths(unit,chosenCards,ply,shots=[],resolvedUnit){
 const berths=projectMachineBerths(unit,chosenCards,ply);
 for(const shot of shots){
  if(shot.burnTick)continue;
  if(!weaponEffectProfile(shot.cardId)?.approved)continue;
  const machine=resolvedUnit?.machines?.find(m=>m.id===shot.machineId);
  berths[shot.machineSlot]={...(machine||berths[shot.machineSlot]),
   id:shot.machineId,sourceCardId:shot.cardId,name:WEAPON_NEAR_FINAL_BY_ID[shot.cardId]?.name||expansionCard(shot.cardId)?.name||ROBOT_COMBO_BY_ID[shot.cardId]?.nome||machine?.name,
   pending:false,maglioShot:shot};
 }
 return berths;
}

