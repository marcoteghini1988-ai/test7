import {synthesizeCoreAudio} from './coreThunderAudio.js';
import {WATER_WEAPON_KINDS} from './waterWeaponSpec.js';
export function waterWeaponCue(kind,phase,tier=0){
 const v=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 // Pressure release and liquid slaps with small damped bubble resonances.
 // Water has neither the Fire crackle nor a Lightning oscillator sweep.
 if(phase==='contact')return {haptic:[3],voices:[v('noise',950,320,.07,.015),v('sine',310,285,.05,.007)]};
 if(phase==='block')return {haptic:[6,17,3],voices:[v('noise',3700,850,.21,.065),v('sine',390,310,.08,.015,.04),v('noise',2100,500,.11,.02,.13)]};
 if(phase==='charge')return kind==='abyss'?{haptic:[4+tier,19,3],voices:[v('noise',240,720,.21+tier*.015,.026),v('sine',68,75,.17,.013)]}:{haptic:[3,15,3],voices:[v('noise',1700,900,.15,.025),v('sine',280,245,.06,.01,.07)]};
 if(kind==='abyss')return phase==='fire'?{haptic:[12+tier*3],voices:[v('noise',2100,380,.29+tier*.035,.085),v('sine',88,58,.18,.035),v('sine',520,420,.055,.012,.09)]}:{haptic:[[20],[24,12,4],[28,12,5],[32,12,6,18,3]][tier],voices:[v('noise',2800,440,.34+tier*.045,.096),v('sine',92,46,.24,.052),v('sine',430,350,.07,.017,.08),v('sine',660,540,.06,.013,.17),v('noise',1500,270,.19,.022,.24),...(tier>=2?[v('sine',770,670,.05,.01,.28)]:[])]};
 return phase==='fire'?{haptic:[6,12,3],voices:[v('noise',3600,850,.24,.061),v('noise',950,310,.18,.024),v('sine',340,270,.075,.014,.055)]}:{haptic:[13,10,4],voices:[v('noise',4600,900,.23,.081),v('noise',1900,480,.25,.039,.06),v('sine',190,125,.12,.026),v('sine',620,505,.065,.013,.12)]};
}
export function waterWeaponSoundPlan(type){
 const m=/^water-weapon-(abyss|twin)_(charge|fire|impact|block|contact)_([0123])$/.exec(type||'');if(!m)return null;
 const tier=Number(m[3]),cue=waterWeaponCue(m[1],m[2],tier);return {family:WATER_WEAPON_KINDS[m[1]],phase:m[2],tier,cue,layers:cue.voices};
}
const buffers=new WeakMap(),sources=new Set();
export function cancelWaterWeaponSounds(){for(const s of sources){try{s.stop();}catch{}}sources.clear();}
export function playWaterWeaponSound(context,destination,type,pitchFactor=1,pan=0,level=1,timeScale=1){
 const plan=waterWeaponSoundPlan(type);if(!plan)return false;
 let cache=buffers.get(context);if(!cache){cache=new Map();buffers.set(context,cache);}let buffer=cache.get(type);
 if(!buffer){const duration=Math.max(...plan.layers.map(v=>(v.delay||0)+v.duration)),pcm=synthesizeCoreAudio([{...plan.cue,at:0}],duration,{sampleRate:context.sampleRate});buffer=context.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);pcm.channels.forEach((data,i)=>buffer.copyToChannel(data,i));cache.set(type,buffer);}
 const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=pitchFactor/Math.max(.1,timeScale);gain.gain.value=level;source.connect(gain);let panner;
 if(context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(destination);}else gain.connect(destination);
 source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect();panner?.disconnect();};sources.add(source);source.start();return true;
}
