import {synthesizeCoreAudio} from './coreThunderAudio.js';
import {THERMAL_FIRE_KINDS} from './thermalFireSpec.js';
export function thermalFireCue(kind,phase,tier=1){
 const voice=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 if(phase==='block')return {haptic:[7,20,5],voices:[voice('noise',4800,1100,.16,.06),voice('sine',1800,740,.2,.025)]};
 if(phase==='contact')return {haptic:[3],voices:[voice('sine',340,170,.08,.015)]};
 if(phase==='energy'||phase==='charge')return {haptic:[4,35,6],voices:[voice('sine',180,780+tier*150,.4,.03),voice('triangle',320,1400,.3,.012,.08)]};
 if(kind==='battery')return phase==='fire'?{haptic:[7+tier*2],voices:[voice('noise',1300,5100,.15+tier*.025,.047),voice('triangle',260,140,.15,.022),...(tier>1?[voice('sine',480,1150,.12,.012,.025)]:[])]}:{haptic:tier===3?[14,14,6]:[10+tier*2],voices:[voice('noise',4600,850,.21+tier*.03,.075),voice('sine',175,65,.18,.034),...(tier===3?[voice('triangle',1700,750,.17,.012,.05)]:[])]};
 return phase==='fire'?{haptic:[14,20,8],voices:[voice('sine',88,250,.2,.055),voice('noise',430,2200,.34,.027),voice('triangle',560,1800,.2,.014,.06)]}:{haptic:tier===3?[36,20,16,20,7]:[25+tier*3,22,8],voices:[voice('sine',115,29,.48,.075),voice('noise',3200,300,.34,.09),voice('triangle',980,120,.24,.028,.04),...(tier>1?[voice('sine',1650,420,.3,.014,.12)]:[])]};
}
export function thermalFireSoundPlan(type){const m=/^thermal-fire-(battery|capacitor)_(fire|impact|block|contact|energy|charge)_([123])$/.exec(type||'');if(!m)return null;const tier=Number(m[3]),cue=thermalFireCue(m[1],m[2],tier);return {family:THERMAL_FIRE_KINDS[m[1]],phase:m[2],tier,cue,layers:cue.voices};}
const buffers=new WeakMap(),sources=new Set();
export function cancelThermalFireSounds(){for(const s of sources){try{s.stop();}catch{}}sources.clear();}
export function playThermalFireSound(context,destination,type,pitchFactor=1,pan=0,level=1,timeScale=1){
 const plan=thermalFireSoundPlan(type);if(!plan)return false;let cache=buffers.get(context);if(!cache){cache=new Map();buffers.set(context,cache);}let buffer=cache.get(type);if(!buffer){const duration=Math.max(...plan.layers.map(v=>(v.delay||0)+v.duration)),pcm=synthesizeCoreAudio([{...plan.cue,at:0}],duration,{sampleRate:context.sampleRate});buffer=context.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);pcm.channels.forEach((data,i)=>buffer.copyToChannel(data,i));cache.set(type,buffer);}const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=pitchFactor/Math.max(.1,timeScale);gain.gain.value=level;source.connect(gain);let panner;if(context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(destination);}else gain.connect(destination);source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect();panner?.disconnect();};sources.add(source);source.start();return true;
}
