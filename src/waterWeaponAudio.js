import {WATER_WEAPON_KINDS} from './waterWeaponSpec.js';
export function waterWeaponCue(kind,phase,tier=0){
 const v=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 if(['low','high','lateral','isobar'].includes(kind)){
  const shape={low:[680,170,7,18],high:[2100,120,21,34],lateral:[2600,440,9,16],isobar:[1150,240,13,24]}[kind], [from,to,launchHaptic,impactHaptic]=shape;
  if(phase==='charge')return {haptic:[3+tier,14,3],voices:[v('noise',to,from,.27,.03)]};
  if(phase==='fire')return {haptic:[launchHaptic+tier,10,3],voices:[v('noise',from,to,.38+(.06*tier),.07),v('sine',kind==='isobar'?90:62,48,.12,.02)]};
  if(phase==='impact')return {haptic:[impactHaptic+tier*2,15,7],voices:[v('noise',from*1.2,to,.58+(.09*tier),.085),v('noise',900,190,.19,.035,.06)]};
  if(phase==='block')return {haptic:[6,14,4],voices:[v('noise',from,360,.32,.06)]};
  return {haptic:[3],voices:[v('noise',850,240,.12,.014)]};
 }
 if(kind==='tracking')return phase==='charge'?{haptic:[3,9,3+tier],voices:[v('noise',1800,2900,.19,.025)]}:phase==='fire'?{haptic:[5+tier,11,3],voices:[v('noise',4200,1600,.34,.06)]}:phase==='contact'?{haptic:[3],voices:[v('noise',2100,700,.09,.015)]}:phase==='block'?{haptic:[5,13,3],voices:[v('noise',4800,1000,.22,.06)]}:{haptic:[9+tier*2,9,4],voices:[v('noise',3800,700,.42,.08),v('noise',1600,480,.18,.025,.08)]};
 if(kind==='ram')return phase==='charge'?{haptic:[8,23,5],voices:[v('noise',260,920,.32,.035),v('sine',62,70,.21,.014)]}:phase==='fire'?{haptic:[16,21,6],voices:[v('noise',1300,280,.46,.085)]}:phase==='contact'?{haptic:[4],voices:[v('noise',700,260,.11,.02)]}:phase==='block'?{haptic:[9,17,5],voices:[v('noise',2500,530,.29,.07)]}:{haptic:[27,18,10],voices:[v('noise',1700,220,.61,.09),v('sine',76,44,.2,.04)]};
 // Pressure release and liquid slaps with small damped bubble resonances.
 // Water has neither the Fire crackle nor a Lightning oscillator sweep.
 if(phase==='contact')return {haptic:[3],voices:[v('noise',950,320,.07,.015),v('sine',310,285,.05,.007)]};
 if(phase==='block')return {haptic:[6,17,3],voices:[v('noise',3700,850,.21,.065),v('sine',390,310,.08,.015,.04),v('noise',2100,500,.11,.02,.13)]};
 if(phase==='charge')return kind==='abyss'?{haptic:[4+tier,19,3],voices:[v('noise',240,720,.21+tier*.015,.026),v('sine',68,75,.17,.013)]}:{haptic:[3,15,3],voices:[v('noise',1700,900,.15,.025),v('sine',280,245,.06,.01,.07)]};
 if(kind==='dualfeed')return {haptic:phase==='fire'?[11+tier*2,9,4]:[18+tier*3,14,7],voices:[v('noise',1400,320,.5,.08),v('noise',900,240,.3,.03,.13)]};
 if(kind==='fan')return {haptic:phase==='fire'?[7+Math.max(0,tier-1)*2,12,4]:[9+Math.max(0,tier-1)*3,13,5],voices:[v('noise',3800,900,.37,.07),v('noise',1800,450,.28,.03,.08)]};
 if(kind==='abyss')return phase==='fire'?{haptic:[12+tier*3],voices:[v('noise',2100,380,.29+tier*.035,.085),v('sine',88,58,.18,.035),v('sine',520,420,.055,.012,.09)]}:{haptic:[[20],[24,12,4],[28,12,5],[32,12,6,18,3]][tier],voices:[v('noise',2800,440,.34+tier*.045,.096),v('sine',92,46,.24,.052),v('sine',430,350,.07,.017,.08),v('sine',660,540,.06,.013,.17),v('noise',1500,270,.19,.022,.24),...(tier>=2?[v('sine',770,670,.05,.01,.28)]:[])]};
 return phase==='fire'?{haptic:[6,12,3],voices:[v('noise',3600,850,.24,.061),v('noise',950,310,.18,.024),v('sine',340,270,.075,.014,.055)]}:{haptic:[13,10,4],voices:[v('noise',4600,900,.23,.081),v('noise',1900,480,.25,.039,.06),v('sine',190,125,.12,.026),v('sine',620,505,.065,.013,.12)]};
}
export function waterWeaponSoundPlan(type){
 const m=/^water-flow2-(abyss|twin|dualfeed|fan|tracking|ram|low|high|lateral|isobar)_(charge|fire|impact|block|contact)_([0123])$/.exec(type||'');if(!m)return null;
 const tier=Number(m[3]),cue=waterWeaponCue(m[1],m[2],tier);return {family:WATER_WEAPON_KINDS[m[1]],phase:m[2],tier,cue,layers:cue.voices};
}
// Water-specific PCM: turbulent broadband rush, short liquid resonances and
// granular spray. No sustained oscillator or laser-like frequency sweep.
export function synthesizeWaterAudio(plan,{sampleRate=48000}={}){
 const impact=plan.phase==='impact',launch=plan.phase==='fire',twin=plan.family===WATER_WEAPON_KINDS.twin,dual=plan.family===WATER_WEAPON_KINDS.dualfeed,fan=plan.family===WATER_WEAPON_KINDS.fan,tracking=plan.family===WATER_WEAPON_KINDS.tracking,ram=plan.family===WATER_WEAPON_KINDS.ram,lowTide=plan.family===WATER_WEAPON_KINDS.low,highTide=plan.family===WATER_WEAPON_KINDS.high,lateral=plan.family===WATER_WEAPON_KINDS.lateral,isobar=plan.family===WATER_WEAPON_KINDS.isobar;
 const duration=plan.phase==='contact'?.12:plan.phase==='charge'?(ram?.36:highTide?.42:.25):impact?(tracking?.61:ram?.94:highTide?1.12:lowTide?.73:isobar?.84:dual?.9:fan?.78:.72)+plan.tier*.045:launch?(tracking?.38:ram?.59:highTide?.69:lowTide?.5:isobar?.49:dual?.62:fan?.53:.43): .42;
 const count=Math.ceil(duration*sampleRate),channels=[new Float32Array(count),new Float32Array(count)];
 let seed=38127+plan.tier*177+(tracking?16127:ram?21371:lowTide?23511:highTide?27281:lateral?28371:isobar?29123:twin?1731:dual?6587:fan?11321:0)+['charge','fire','impact','block','contact'].indexOf(plan.phase)*983,low=0,mid=0;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const gain=plan.phase==='contact'?.045:plan.phase==='charge'?.09:impact?.34:launch?.25:.2;
 for(let n=0;n<count;n++){
  const t=n/sampleRate,u=t/duration,raw=rnd()*2-1;
  low+=(raw-low)*(ram?.025:highTide?.03:lowTide?.05:.042);mid+=(raw-mid)*Math.min(.8,(tracking?.58:lateral?.48:highTide?.35:isobar?.2:lowTide?.23:ram?.12:twin?.31:fan?.42:dual?.15:.21)*(1-u*.65));
  const attack=1-Math.exp(-t/(impact?.003:.012)),tail=Math.exp(-u*(impact?4.7:3.3));
  const grain=tracking?.78+.22*Math.sin(t*143+Math.sin(t*231))**2:lowTide?.68+.32*Math.sin(t*34+Math.sin(t*91))**2:highTide?.35+.65*Math.sin(t*19+Math.sin(t*49))**2:lateral?.73+.27*Math.sin(t*117+Math.sin(t*177))**2:isobar?.44+.56*Math.sin(t*43+Math.sin(t*86))**2:ram?.5+.5*Math.sin(t*28+Math.sin(t*61))**2:dual?.58+.42*Math.sin(t*35+Math.sin(t*83)*2.1)**2:fan?.72+.28*Math.sin(t*97+Math.sin(t*171))**2:.55+.45*Math.sin(t*53+Math.sin(t*127)*2)**2;
  const water=(mid*.75+low*1.6)*grain*attack*tail*gain;
  const thump=(impact&&!twin&&!fan&&!tracking?Math.sin(TAU*(ram?54:dual?74:62)*t)*Math.exp(-t*(ram?24:32))*(ram?.13:.09):0);
  channels[0][n]=water+thump;channels[1][n]=water*.94+thump;
 }
 const bubbles=plan.phase==='charge'?6:plan.phase==='contact'?3:impact?30+plan.tier*5:16;
 for(let b=0;b<bubbles;b++){
  const start=Math.floor((.015+rnd()*duration*.72)*sampleRate),freq=(twin?650:280)+rnd()*1750,life=.012+rnd()*.037,pan=rnd()*.7-.35,amp=(.012+rnd()*.045)*(impact?1:.6);
  for(let n=0;n<life*sampleRate&&start+n<count;n++){
   const t=n/sampleRate,v=Math.sin(TAU*freq*(t+.7*t*t/life))*Math.exp(-t/life*6)*(1-Math.exp(-t*2500))*amp;
   channels[0][start+n]+=v*(1-pan);channels[1][start+n]+=v*(1+pan);
  }
 }
 return {channels,sampleRate,duration};
}
const TAU=Math.PI*2;
const buffers=new WeakMap(),sources=new Set();
export function cancelWaterWeaponSounds(){for(const s of sources){try{s.stop();}catch{}}sources.clear();}
export function playWaterWeaponSound(context,destination,type,pitchFactor=1,pan=0,level=1,timeScale=1){
 const plan=waterWeaponSoundPlan(type);if(!plan)return false;
 let cache=buffers.get(context);if(!cache){cache=new Map();buffers.set(context,cache);}let buffer=cache.get(type);
 if(!buffer){const pcm=synthesizeWaterAudio(plan,{sampleRate:context.sampleRate});buffer=context.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);pcm.channels.forEach((data,i)=>buffer.copyToChannel(data,i));cache.set(type,buffer);}
 const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=pitchFactor/Math.max(.1,timeScale);gain.gain.value=level;source.connect(gain);let panner;
 if(context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(destination);}else gain.connect(destination);
 source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect();panner?.disconnect();};sources.add(source);source.start();return true;
}
