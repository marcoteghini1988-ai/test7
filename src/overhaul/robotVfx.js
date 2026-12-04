import {ROBOT_BALANCE_PLANS,robotPlan} from './robotBalance.js';
import {weaponEffectProfile,weaponShotStartMs,weaponVisualCards} from '../maglioBattleVisuals.js';
import {lightContactMs} from '../lightTimings.js';
import {resolvedShadowTiming} from '../shadowBatchSpec.js';

// A made-up elemental visual language. All geometry is fantasy light, gems,
// ribbons and abstract particles. Rarity increases ornamentation, not HP.
const ELEMENT_STYLE=Object.freeze({
 plasma:{colors:['#ff5d19','#ffd38b','#ff2831'],forms:['comet','orb','petals','spiral'],impact:'embers',tone:'triangle',freq:118,noise:.37},
 refrigerant:{colors:['#19bfff','#d7ffff','#355dda'],forms:['wave','spiral','orb','petals'],impact:'splash',tone:'sine',freq:220,noise:.16},
 cryogenic:{colors:['#91e8ff','#ffffff','#456aff'],forms:['shard','lattice','petals','spiral'],impact:'fracture',tone:'triangle',freq:412,noise:.12},
 ionic:{colors:['#ffec61','#ffffff','#617dff'],forms:['arc','lattice','spiral','beam'],impact:'electric',tone:'sawtooth',freq:380,noise:.27},
 mineral:{colors:['#c27a42','#fff0a5','#744b22'],forms:['fragment','shard','lattice','wave'],impact:'debris',tone:'triangle',freq:84,noise:.45},
 aerial:{colors:['#77ffdf','#d8fff7','#63acff'],forms:['wave','vortex','petals','spiral'],impact:'gust',tone:'sine',freq:160,noise:.29},
 radiant:{colors:['#fff1a7','#ffffff','#ffaf34'],forms:['lattice','beam','petals','orb'],impact:'prism',tone:'sine',freq:590,noise:.06},
 void:{colors:['#ae51ff','#ffabff','#4521ab'],forms:['vortex','shard','orb','spiral'],impact:'eclipse',tone:'triangle',freq:92,noise:.14},
 metallic:{colors:['#becbdc','#ffffff','#8193a6'],forms:['lattice','fragment','spiral','shard'],impact:'spark',tone:'triangle',freq:145,noise:.30},
 gravity:{colors:['#805dfc','#e3c6ff','#2cbcff'],forms:['vortex','orb','lattice','spiral'],impact:'compression',tone:'sine',freq:72,noise:.14}
});
const MOVEMENT=['arc','weave','orbit','rush','swell','fan'];
function semanticForm(p,defaultShape){
 const s=(p.familyId+' '+p.pattern).toLowerCase();
 if(/mortai|inceneritor|plasma-nucleo|piroclastic/.test(s))return 'comet';
 if(/spinta|marea|venturi|pression|cicloreattore|sweep/.test(s))return 'wave';
 if(/ago-|dardi|needle|crioguida|frantumat|cascata|catenaria/.test(s))return 'shard';
 if(/nucleo-folgore|ion|tuono|tempesta/.test(s)&&p.elementId==='ionic')return 'arc';
 if(/olograf|replic|proiett|rifless|deflector|prism/.test(s))return 'lattice';
 if(/condensat|compress|pozzo|massa|binario|accoppiatore/.test(s))return 'orb';
 if(/implos|singolar|vortici|oscurit|eclissi|estrattore|cyclone/.test(s))return 'vortex';
 if(/schegge|macigni|quartz|framment|tettonic|silice/.test(s))return 'fragment';
 if(/lancia|boreale|hammer|maglio/.test(s))return 'beam';
 if(/batteria|ventaglio|fan|multi|spread|gemell|twin/.test(s))return 'petals';
 if(/ganasce|collision|clamp|drone|rota|rivetti/.test(s))return 'spiral';
 return defaultShape;
}
const mix=(h,i)=>((Math.imul(h^(i*0x9e3779b1),2654435761)>>>0)%10000)/10000;
function createProfile(p){
 const e=ELEMENT_STYLE[p.elementId]||ELEMENT_STYLE.void,h=p.familyHash,k=p.hash,t=p.tier;
 const form=semanticForm(p,e.forms[h%e.forms.length]);
 const movement=/sweep|spread|fan/.test(p.pattern)?'fan':form==='vortex'?'orbit':form==='wave'?'swell':MOVEMENT[(h>>>8)%MOVEMENT.length];
 return Object.freeze({id:p.cardId,familyId:p.familyId,element:p.elementId,tier:t,form,movement,impact:e.impact,
   colors:e.colors.slice(),size:5.5+t*.7+mix(h,3)*3.5,segments:3+(h%4)+t,
   petals:3+(h%5)+t,spin:(.7+mix(h,9)*2.2)*(h%2?1:-1),
   twist:.3+mix(h,15)*1.1,trail:5+(k%5)+t,arcBend:(15+mix(h,8)*50)*(h%2?1:-1),
   frequency:e.freq*(.83+mix(k,19)*.37)*Math.pow(2,t/12),tone:e.tone,noise:e.noise,
   rhythm:15+((k>>>12)%45),amplitude:.07+mix(h,7)*.02,flashMs:280+t*45,
   visualSignature:[p.cardId,form,movement,e.impact,(h>>>0).toString(36),(k>>>0).toString(36)].join(':')});
}
export const ROBOT_VFX_PROFILES=Object.freeze(Object.fromEntries(Object.values(ROBOT_BALANCE_PLANS).map(p=>[p.cardId,createProfile(p)])));
export const robotVfxProfile=id=>ROBOT_VFX_PROFILES[id]||null;
export function robotHapticPlan(id,phase,{blocked=false,last=true}={}){
 const p=robotVfxProfile(id);if(!p)return [];
 const short=8+p.tier*2+(p.rhythm%7),gap=14+(p.rhythm%13);
 if(blocked)return [short,gap,9];
 if(phase==='launch')return [short];
 if(!last)return [Math.max(5,short-3)];
 switch(p.impact){
  case 'electric':return [short,gap,short,gap,short+5];
  case 'fracture':case 'spark':return [short+9,12,short,19,6];
  case 'compression':case 'debris':return [34+p.tier*5,22,short+10];
  case 'splash':case 'gust':return [short,23,short+11];
  case 'eclipse':return [short+16,27,short];
  default:return [short+12,18,short+5];
 }
}
export function robotSoundPlan(id,phase,blocked=false){
 const p=robotVfxProfile(id);if(!p)return null;
 return Object.freeze({key:id+':'+phase+':'+Number(blocked),frequency:p.frequency*(phase==='launch'?1.7:blocked?1.15:.68),
  endFrequency:p.frequency*(phase==='launch'?.52:blocked?.9:.35),tone:blocked?'sine':p.tone,
  duration:phase==='launch'?.14+p.rhythm/500:.20+p.tier*.035,noise:blocked?.05:p.noise,
  amplitude:p.amplitude,interval:1.2+mix(robotPlan(id).hash,11)*.8});
}
export function robotOffscreenOrigin(who,profile,packet=0){
 const p=profile||{},h=robotPlan(p.id)?.hash||123321;
 const x=25+((h+packet*137)%399);
 return {x:who==='A'?x:450-x,y:who==='A'?870:-70};
}
const isHit=h=>!!h?.targetKind&&!!h?.targetId&&h.projectileEmitted!==false&&
 (h.fires||h.projectileEmitted||h.actualDamage>0||h.defenseBlocked);
function makeJobs(shot,start,flight,existingPacket=false){
 const p=robotPlan(shot.cardId),v=robotVfxProfile(shot.cardId);
 if(!p||!v||!['A','B'].includes(shot.who)||!isHit(shot))return [];
 const count=existingPacket?1:p.visualPackets;
 // Packets occupy the same existing activation span. One real impact, one
 // defence decision. No additional numbers or engine damage are generated.
 const gap=count>1?Math.min(82,Math.floor(flight*.28/Math.max(1,count-1))):0;
 return Array.from({length:count},(_,i)=>{
 const already=existingPacket?shot.salvoIndex||0:i,at=start+i*gap,span=Math.max(150,flight-i*gap);
 return {profile:v,cardId:shot.cardId,who:shot.who,targetKind:shot.targetKind,targetId:shot.targetId,
  packetIndex:already,packetCount:existingPacket?shot.salvoCount||1:count,startMs:at,flightMs:span,contactMs:at+span,
  impactMs:v.flashMs,blocked:!!shot.defenseBlocked,activationDamage:shot.actualDamage||0,actualDamage:existingPacket?(shot.actualDamage||0):i===count-1?(shot.actualDamage||0):0,
  finalPacket:existingPacket?shot.salvoLast!==false:i===count-1,source:shot.kind||'attack'};
 });
}
export function robotJobsForFx(fx){
 if(!fx)return [];
 const jobs=[],shots=fx.weaponShots||[];
 const prelude=weaponShotStartMs(weaponVisualCards(shots,fx.ordinaryCards||[],fx.ordinaryEvents||[],fx.extraRevealIds||[]).length);
 for(const s of shots){
  if(s.burnTick||s.cascadeTransfer||s.jawCombo)continue; // retained specialised state/transfer animations
  const p=weaponEffectProfile(s.cardId,s),flight=p?.flightMs||600;
  jobs.push(...makeJobs(s,prelude+(s.delayMs||0),flight,Number(s.salvoCount)>1));
 }
 for(const a of fx.lightActions||[]){
  if(a.phase!=='attack'&&a.phase!=='counter')continue;
  const t=(fx.lightOffset||0)+(a.at||0),f=lightContactMs[a.kind]||1050;
  for(let i=0;i<(a.hits||[]).length;i++)jobs.push(...makeJobs({...a,...a.hits[i]},t+i*180,f));
 }
 let offset=fx.gravityOffset||0;
 for(const a of fx.gravityActions||[]){
  if(['shot','pressure','release','field','amplify'].includes(a.type))jobs.push(...makeJobs(a,offset,Math.floor((a.duration||3060)*.62)));
  offset+=a.duration||3060;
 }
 for(const [i,a] of (fx.shadowActions||[]).entries()){
  if(a.action==='hit')jobs.push(...makeJobs(a,(fx.shadowOffsetMs||0)+i*resolvedShadowTiming.end+resolvedShadowTiming.launch,resolvedShadowTiming.contact-resolvedShadowTiming.launch));
 }
 // Unique IDs are stable per resolution; duplicate packet times can coexist
 // when distinct true targets were struck.
 return jobs.map((j,i)=>({...j,key:(fx.nonce||0)+':'+i}));
}
export function robotFxDuration(fx){
 const jobs=robotJobsForFx(fx);
 return Math.max(0,...jobs.map(j=>j.contactMs+j.impactMs+100));
}
