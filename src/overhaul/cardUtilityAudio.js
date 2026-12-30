import {counterBlockId,counterBlockPlans} from './counterBlockAudio.js';
// Original short synthetic cues for the fictional Energy and Character cards.
// No additional AudioContext: use the existing shared game SFX bus.
// All dispatches come from committed engine events, never a hovered/selected card.
import {ENERGY_CARD_BY_ID,ENERGY_CARDS} from '../fleetNext/energyCards.js';
import {characters,characterList} from '../fleetNext/launchCharacters.js';
import {ELEMENTAL_TERRAIN_BY_ID,ELEMENTAL_TERRAIN_CARDS} from '../fleetNext/elementalTerrainCards.js';
import {ALL_COUNTER_CARDS} from '../fleetNext/counterElementalCards.js';
import {REMAINING_COUNTERS} from './counterRemainderCatalog.js';
import {STRATEGY_CARD_IDS} from './strategyCatalog.js';
import {weaponVisualCards,weaponShotStartMs} from '../maglioBattleVisuals.js';
const ranks=['Comune','Rara','Epica','Leggendaria'];
const tones={
 plasma:[132,'triangle',.25,1.46],refrigerant:[283,'sine',.12,1.34],cryogenic:[558,'triangle',.07,1.68],ionic:[233,'sawtooth',.21,1.56],
 mineral:[87,'triangle',.24,1.38],aerial:[390,'sine',.11,1.27],radiant:[615,'sine',.035,1.50],void:[105,'triangle',.15,1.19],
 metallic:[312,'triangle',.20,1.73],gravity:[72,'sine',.16,1.24]
};
const charMotif={1:'heal',2:'repair',3:'transfer',4:'shield',5:'recover',6:'repair',7:'repair',8:'energy',9:'energy',10:'support',11:'tactic',12:'energy',13:'repair',14:'energy',
31:'heal',32:'boost',33:'shield',34:'tactic',35:'scout',36:'energy',37:'boost',38:'recover',39:'chaos',40:'recover',41:'heal',42:'chaos'};
const charTones={heal:[395,'sine',.025,1.42],repair:[242,'triangle',.10,1.31],transfer:[168,'triangle',.16,1.18],shield:[193,'triangle',.11,1.56],recover:[305,'sine',.09,1.34],energy:[468,'triangle',.11,1.67],support:[350,'triangle',.07,1.44],tactic:[554,'sine',.06,1.25],scout:[705,'sine',.045,1.19],boost:[210,'sawtooth',.16,1.49],chaos:[120,'triangle',.23,1.87]};
const hash=value=>Array.from(String(value)).reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261)>>>0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const TYPES=new Set(['charge','spend','transfer','discard','activate','effect','blocked']);
const EXTRA_UTILITY_PLANS={
 'atk-siphon-e':{category:'strategy',motif:'siphon-split',tier:2,frequency:143,endFrequency:87,wave:'triangle',duration:.46,noise:.16,notes:[1,1.42,2.10],vibration:[19,24,15,28,19]},
 'atk-siphon-l':{category:'strategy',motif:'siphon-each',tier:3,frequency:94,endFrequency:58,wave:'sawtooth',duration:.57,noise:.24,notes:[1,1.67,2.31,2.7],vibration:[29,19,31,27,20]},
 'trap-fusion-denial':{category:'counter',motif:'fusion-denial',tier:3,frequency:286,endFrequency:72,wave:'triangle',duration:.37,noise:.21,notes:[1,1.11,1.89],vibration:[11,17,31,12,8]}
};
const planFor=(id,phase)=>{
 const block=counterBlockPlans[id];
 if(block)return phase==='effect'?Object.freeze({...block,category:'counter',tier:2,vibration:[],id,phase,seed:hash(id+':'+phase)}):null;
 const extra=EXTRA_UTILITY_PLANS[id];if(extra)return phase==='effect'?Object.freeze({...extra,id,phase,seed:hash(id+':'+phase)}):null;

 const en=ENERGY_CARD_BY_ID[id],ch=characters[id];if(!en&&!ch)return null;
 const h=hash(id),tier=Math.max(0,ranks.indexOf((en||ch).rarita)),energy=!!en;
 if(energy&&!['charge','spend','transfer','discard'].includes(phase)||!energy&&!['activate','effect','blocked'].includes(phase))return null;
 const element=en?.elementId||null,motif=energy?element:(charMotif[ch.n]||'tactic'),tone=(energy?tones[element]:charTones[motif])||tones.void;
 const pitch=tone[0]*(1+tier*.091+(h%23)*.0045);
 const direction=phase==='spend'?.62:phase==='discard'?.49:phase==='transfer'?1.27:phase==='blocked'?.71:phase==='activate'?1.34:phase==='effect'?1.16:1.42;
 const duration=energy?(phase==='charge'?.19+tier*.031:phase==='transfer'?.18+tier*.023:.125+tier*.020):phase==='activate'?.36+tier*.045:phase==='blocked'?.16:.28+tier*.026;
 const noise=tone[2]*(['spend','discard','transfer'].includes(phase)?.72:1);
 const notes=energy?[1,tone[3],1.12+tier*.12]:[1,tone[3],1.18+(h%11)*.051,1.04+tier*.19];
 const haptic=energy?(phase==='charge'?[8+tier*3,12+(h%19),8+((h>>>8)%20)]:phase==='transfer'?[8+tier*2,18+(h%13),8+((h>>>8)%11)]:[7+tier*2,8+(h%17),5+((h>>>8)%11)]):
  phase==='blocked'?[7,11+(h%19),9+((h>>>9)%11)]:[12+tier*4,18+(h%24),9+((h>>>8)%17),10+((h>>>16)%13),8+((h>>>22)%15)];
 return Object.freeze({id,phase,category:energy?'energy':'character',motif,tier,frequency:pitch,endFrequency:pitch*direction,wave:tone[1],duration,noise,
  notes:Object.freeze(notes),vibration:Object.freeze(haptic),seed:hash(id+':'+phase)});
};
export function cardUtilityCueSpec(id,phase=null){return planFor(id,phase||(EXTRA_UTILITY_PLANS[id]?'effect':ENERGY_CARD_BY_ID[id]?'charge':'activate'));}
export const CARD_UTILITY_IDS=Object.freeze([...ENERGY_CARDS.map(c=>c.id),...characterList.map(c=>c.id),...Object.keys(EXTRA_UTILITY_PLANS)]);
export const utilitySoundType=(id,phase)=>cardUtilityCueSpec(id,phase)?'card-utility:'+phase+':'+id:null;
export function utilitySoundPlan(type){
 const m=/^card-utility:(charge|spend|transfer|discard|activate|effect|blocked):(.+)$/.exec(type||'');
 return m&&TYPES.has(m[1])?cardUtilityCueSpec(m[2],m[1]):null;
}
function wave(type,phase){return type==='triangle'?2/Math.PI*Math.asin(Math.sin(phase)):type==='sawtooth'?Math.sin(phase)*.75+Math.sin(phase*2)*.20+Math.sin(phase*3)*.05:Math.sin(phase);}
export function synthesizeUtilityCue(spec,sampleRate=22050){
 if(!spec||!Number.isFinite(sampleRate)||sampleRate<8000)return null;
 const length=Math.ceil(spec.duration*sampleRate),data=new Float32Array(length);let seed=spec.seed;
 for(let i=0;i<length;i++){
  const t=i/sampleRate,u=t/spec.duration,env=Math.min(1,t/.014)*Math.pow(Math.max(0,1-u),1.8),f=spec.frequency+(spec.endFrequency-spec.frequency)*u;
  const basePhase=Math.PI*2*t*(spec.frequency+f)*.5;
  let harmonic=0;
  for(let j=0;j<spec.notes.length;j++){
   const onset=j*(spec.category==='energy'?.013:.025),gate=clamp((t-onset)/.012,0,1);
   harmonic+=wave(j? 'sine':spec.wave,basePhase*spec.notes[j])*gate/(j+1);
  }
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const grit=(seed/4294967295*2-1)*spec.noise*(1-u)**2;
  data[i]=clamp((harmonic*.58+grit)*env*.36,-.70,.70);
 }
 return data;
}
const caches=new WeakMap();
// Review settings last for the mounted shell; the saved game keeps its preferences.
let reviewCardFeedback=null;
export function setReviewCardFeedback(muted,haptics){
 const settings={sound:!muted,haptics};
 reviewCardFeedback=settings;
 return ()=>{if(reviewCardFeedback===settings)reviewCardFeedback=null;};
}
export function cardFeedbackEnabled(channel,storage=globalThis.localStorage){
 if(reviewCardFeedback)return reviewCardFeedback[channel];
 try{return channel==='haptics'?storage?.getItem('eclissi_haptics_enabled')!=='false':
  storage?.getItem('eclissi_muted_sfx')!=='true';}catch{return true;}
}
function canPlay({nav=globalThis.navigator,doc=globalThis.document,storage=globalThis.localStorage}={},mute=false){
 if(doc?.visibilityState!=='visible')return 'hidden';
 if(nav?.userActivation?.hasBeenActive===false)return 'needs-activation';
 if(!cardFeedbackEnabled(mute?'haptics':'sound',storage))return 'muted';
 return 'ready';
}
// Call from audio.js with the already running context and SFX gain node.
// Known types return true even when muted/suspended; never fall back to generic.
export function playUtilityCueOnBus(ctx,dest,type,{pitch=1,volume=1,pan=0,timeScale=1,nav,doc,storage}={}){
 const spec=utilitySoundPlan(type);if(!spec)return false;
 if(!ctx||!dest||ctx.state!=='running'||canPlay({nav,doc,storage})!=='ready')return true;
 try{
  let cache=caches.get(ctx);if(!cache){cache=new Map();caches.set(ctx,cache);}
  let buf=cache.get(type);if(!buf){const data=synthesizeUtilityCue(spec,ctx.sampleRate);buf=ctx.createBuffer(1,data.length,ctx.sampleRate);buf.copyToChannel(data,0);cache.set(type,buf);}
  const src=ctx.createBufferSource(),gain=ctx.createGain(),stereo=ctx.createStereoPanner?.();
  src.buffer=buf;src.playbackRate.value=clamp(pitch,.4,2.5)/clamp(timeScale,.4,2.5);gain.gain.value=clamp(volume,0,1)*(['spend','discard','transfer'].includes(spec.phase)?.36:.72);
  src.connect(gain);if(stereo){stereo.pan.value=clamp(pan,-1,1);gain.connect(stereo);stereo.connect(dest);}else gain.connect(dest);
  src.onended=()=>{src.disconnect();gain.disconnect();stereo?.disconnect();};src.start();
 }catch{}
 return true;
}
export function requestUtilityHaptic(type,{nav=globalThis.navigator,doc=globalThis.document,storage=globalThis.localStorage}={}){
 const spec=utilitySoundPlan(type),reply=status=>({status,pattern:spec?[...spec.vibration]:[],physicalVerified:false});
 if(!spec)return reply('unknown');const permission=canPlay({nav,doc,storage},true);if(permission!=='ready')return reply(permission);
 if(!nav?.vibrate)return reply('unsupported');
 try{return reply(nav.vibrate(spec.vibration)?'requested':'rejected');}catch{return reply('unsupported');}
}
// Authoritative event routing. No cue for a selected or secretly viewed card.
// Repeated physical copies remain separate. Unspent contributions do not ring.
export function utilityCuesForEvents(events=[],{viewer='A',directCharacter=false,beforeBattle=null,selectedCards=[]}={}){
 const out=[],selected=new Set(selectedCards.map(c=>typeof c==='string'?c:c?.id));
 const add=(id,phase,e,index,slot=0)=>{
  const type=utilitySoundType(id,phase);if(type)out.push({type,id,phase,who:e.who,eventIndex:index,slot,sourceKind:e.kind,sourceCardId:e.cardId||null});
 };
 for(const [i,e] of events.entries()){
  if(!e||!['A','B'].includes(e.who)||e.privateTo&&e.privateTo!==viewer)continue;
  const blockId=counterBlockId(e);
  if(blockId){
   add(blockId,'effect',e,i);
   out[out.length-1].hapticType=characters[e.cardId]?utilitySoundType(e.cardId,'blocked'):null;
   continue;
  }
  if(e.kind==='siphon-strike'&&e.totalSacrificed>0&&EXTRA_UTILITY_PLANS[e.cardId])add(e.cardId,'effect',e,i);
  if(e.kind==='trap-reveal'&&e.cardId==='trap-fusion-denial'&&e.blockedCardId)add(e.cardId,'effect',e,i);
  if(e.kind==='energy-charge'&&ENERGY_CARD_BY_ID[e.cardId])add(e.cardId,'charge',e,i);
  // Strategy 32 really transfers only the listed revealed Energy cards.
  if(e.kind==='counter-effect'&&e.family==='T09'&&e.phase==='apply'&&e.action==='energy-transfer')add(e.triggerCardId,'transfer',e,i);
  if(e.kind==='strategy'&&/^strategy-38(?:-[crel])?$/.test(e.cardId||'')&&Array.isArray(e.ids))e.ids.forEach((id,k)=>add(id,'discard',e,i,k));
  if(e.kind==='strategy'&&e.cardId==='strategy-32'&&Array.isArray(e.energy))e.energy.forEach((id,k)=>add(id,'charge',e,i,k));
  if(e.kind==='generator-shot'&&Array.isArray(e.spentEnergyIds))e.spentEnergyIds.forEach((id,k)=>add(id,'spend',e,i,k));
  else if(Array.isArray(e.energyContributions))e.energyContributions.filter(c=>c.consumed>0).forEach((c,k)=>add(c.cardId,'spend',e,i,k));
  if(characters[e.cardId]&&['card','character-effect','character-activation'].includes(e.kind)){
   const prior=beforeBattle?.sides?.[e.who]?.commander?.id;
   const blocked=e.blocked||e.phase==='blocked'||String(e.text).includes('Effetto sospeso');
   const authoritativeEffect=e.kind==='character-effect'||e.phase==='effect';
   const isActivation=!authoritativeEffect&&(directCharacter||e.kind==='character-activation'||e.phase==='activate'||selected.has(e.cardId)||(beforeBattle&&prior!==e.cardId));
   add(e.cardId,blocked?'blocked':isActivation?'activate':'effect',e,i);
  }
 }
 return out;
}
export function utilityCuesForFx(fx,options={}){
 if(!fx)return [];const cards=weaponVisualCards(fx.weaponShots||[],fx.ordinaryCards||[],fx.ordinaryEvents||[],fx.extraRevealIds||[]);
 const start=weaponShotStartMs(cards.length,fx.weaponShots||[]),used=new Map();
 return utilityCuesForEvents(fx.events||[],{selectedCards:fx.selectedCards||[],...options}).map(j=>{
  let atMs=120+j.eventIndex*85+j.slot*90;
  if(j.sourceKind==='energy-charge'||j.phase==='activate'){
   const indexes=cards.map((c,i)=>c.id===j.id?i:-1).filter(i=>i>=0),counter=used.get(j.id)||0;
   if(indexes[counter]!=null){atMs=650+indexes[counter]*520+250;used.set(j.id,counter+1);}
  }
  if(j.sourceKind==='generator-shot'&&j.phase==='spend')atMs=(fx.machineStartAt||start)+120+j.slot*90;
  if(j.phase==='spend'&&j.sourceKind!=='generator-shot'){
   const shot=(fx.weaponShots||[]).find(s=>s.cardId===j.sourceCardId&&s.who===j.who);
   if(shot)atMs=start+(shot.delayMs||0)+j.slot*90;
  }
  if(j.sourceKind==='strategy')atMs=1100+j.slot*110;
  return {...j,atMs};
 });
}
export function playUtilityJob(job,{playSound,nav=globalThis.navigator,doc=globalThis.document,storage=globalThis.localStorage}={}){
 if(!job?.type||!utilitySoundPlan(job.type))return {audio:false,haptic:{status:'unknown'}};
 let audio=false;
 if(typeof playSound==='function'&&canPlay({nav,doc,storage})==='ready'){
  try{playSound(job.type,0,job.who==='A'?-.10:.10,['spend','discard','transfer'].includes(job.phase)?.42:.80);audio=true;}catch{}
 }
 return {audio,haptic:requestUtilityHaptic(job.hapticType===undefined?job.type:job.hapticType,{nav,doc,storage})};
}
// Returns cleanup so changing resolution/unmount never plays stale cues.
export function scheduleUtilityJobs(jobs,{playSound,elapsedMs=0,setTimer=globalThis.setTimeout,clearTimer=globalThis.clearTimeout,...env}={}){
 const timers=[];for(const j of jobs||[]){const delay=Math.max(0,(j.atMs||0)-Math.max(0,elapsedMs));
  if(delay===0)playUtilityJob(j,{playSound,...env});else timers.push(setTimer(()=>playUtilityJob(j,{playSound,...env}),delay));}
 return ()=>timers.forEach(t=>clearTimer(t));
}
// Terrain uses existing, single bus route. Apply this adapter to its base
// cue spec; do not schedule a second Terrain sound. Tier changes actual pitch,
// harmonic and vibration so the 4 rarities no longer share the same cue.
export function terrainRarityCueVariant(id,phase,base){
 const c=ELEMENTAL_TERRAIN_BY_ID[id];if(!c||!base)return base;
 const tier=Math.max(0,ranks.indexOf(c.rarita));
 return {...base,rarityTier:tier,frequency:base.frequency*Math.pow(2,(tier*1.5)/12),harmonic:base.harmonic*(1+tier*.035),
  duration:base.duration*(1+tier*.055),vibration:personalizeCardVibration(id,phase,base.vibration||[])};
}
// Apply to existing Strategy and Counter routes, once; never add another cue.
// True card IDs are used only when the event is public/revealed.
const variantTier=id=>{const m=/(?:-rarity-|-)([crel])$/.exec(id||'');return m?'crel'.indexOf(m[1]):0;};
export function cardVariantPitchSemitones(id,phase='effect'){
 if(!id)return 0;const h=hash(id+':'+phase),tier=variantTier(id);
 return tier*1.35+((h%1021)/1020-.5)*.72;
}
let variantOrdinals=null;
function personalizationOrdinal(id){
 if(!variantOrdinals){variantOrdinals=new Map();for(const ids of [STRATEGY_CARD_IDS,[...new Set([...ALL_COUNTER_CARDS,...REMAINING_COUNTERS].map(c=>c.id))],ELEMENTAL_TERRAIN_CARDS.map(c=>c.id)]){
  [...ids].sort().forEach((key,index)=>variantOrdinals.set(key,index));
 }}
 return variantOrdinals.get(id)??(hash(id)%196);
}
export function personalizeCardVibration(id,phase,base=[]){
 if(!id||!base.length)return [...base];const index=personalizationOrdinal(id);
 // Two short terminal timings encode actual catalogue edition independently
 // of the family's motif, without long/continuous vibration.
 return [...base,14+(index%14)*3,7+Math.floor(index/14)*3];
}
export function strategyUtilityCueVariant(id,phase,base){
 if(!id||!base)return base;const factor=Math.pow(2,cardVariantPitchSemitones(id,phase)/12);
 return {...base,frequency:base.frequency*factor,end:base.end*factor,
  motif:base.motif*(1+(hash(id)%17)*.004),haptic:personalizeCardVibration(id,phase,base.haptic)};
}
