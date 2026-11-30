import {synthesizeCoreAudio} from './coreThunderAudio.js';
import {CORE_TARGETING_KINDS} from './coreTargetingSpec.js';
export function coreTargetingCue(kind,phase,tier=0){
 const v=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 // Combustion and ash: broad turbulent noise, low pressure and tiny crackles.
 // No ascending oscillator chirps that make a Fire shot sound electric.
 if(phase==='block')return {haptic:[6,18,4],voices:[v('noise',4100,900,.2,.047),v('noise',1700,440,.14,.025,.035)]};
 if(phase==='contact')return {haptic:[3],voices:[v('noise',2300,900,.055,.012)]};
 if(phase==='charge')return kind==='core'?{haptic:[5+tier,24,4],voices:[v('noise',540,1200,.19+tier*.015,.035),v('sine',55,63,.18,.014)]}:{haptic:[3,17,3],voices:[v('noise',2600,4200,.14,.024)]};
 if(kind==='core')return phase==='fire'?{haptic:[16+tier*3],voices:[v('noise',1700,410,.62+tier*.04,.095),v('sine',86,39,.31,.04),v('noise',3600,650,.22,.025,.15)]}:{haptic:[[29],[33,12,5],[37,12,7],[42,12,8,18,4]][tier],voices:[v('noise',1900,310,.6+tier*.055,.12),v('sine',78,26,.44+tier*.025,.065),v('noise',4800,1700,.1,.025,.09),v('noise',3800,950,.16,.022,.25),...(tier>=2?[v('noise',2900,630,.21,.025,.36)]:[])]};
 return phase==='fire'?{haptic:[7+tier,14,3],voices:[v('noise',5900,1500,.48+tier*.035,.074),v('noise',3200,840,.29,.035,.075)]}:{haptic:tier===1?[15,12,4]:tier===2?[19,12,5]:[23,12,6,15,3],voices:[v('noise',6500,1700,.22,.085),v('noise',2600,580,.27+tier*.02,.055),v('sine',150,63,.12,.018),v('noise',7400,2100,.055,.024,.17),...(tier>=2?[v('noise',4800,1500,.08,.023,.23)]:[]),...(tier===3?[v('noise',3400,720,.12,.021,.31)]:[])]};
}
export function coreTargetingSoundPlan(type){const m=/^core-targeting-(core|turret)_(charge|fire|impact|block|contact)_([0123])$/.exec(type||'');if(!m)return null;const tier=Number(m[3]),cue=coreTargetingCue(m[1],m[2],tier);return {family:CORE_TARGETING_KINDS[m[1]],phase:m[2],tier,cue,layers:cue.voices};}
const buffers=new WeakMap(),sources=new Set();
export function cancelCoreTargetingSounds(){for(const s of sources){try{s.stop();}catch{}}sources.clear();}
export function playCoreTargetingSound(context,destination,type,pitchFactor=1,pan=0,level=1,timeScale=1){
 const plan=coreTargetingSoundPlan(type);if(!plan)return false;let cache=buffers.get(context);if(!cache){cache=new Map();buffers.set(context,cache);}let buffer=cache.get(type);
 if(!buffer){const duration=Math.max(...plan.layers.map(v=>(v.delay||0)+v.duration)),pcm=synthesizeCoreAudio([{...plan.cue,at:0}],duration,{sampleRate:context.sampleRate});buffer=context.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);pcm.channels.forEach((data,i)=>buffer.copyToChannel(data,i));cache.set(type,buffer);}
 const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=pitchFactor/Math.max(.1,timeScale);gain.gain.value=level;source.connect(gain);let panner;
 if(context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(destination);}else gain.connect(destination);
 source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect();panner?.disconnect();};sources.add(source);source.start();return true;
}
