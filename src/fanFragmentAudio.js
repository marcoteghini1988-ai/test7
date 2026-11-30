import {synthesizeCoreAudio} from './coreThunderAudio.js';
import {FAN_FRAGMENT_KINDS} from './fanFragmentSpec.js';
export function fanFragmentCue(kind,phase,tier=0){
 const voice=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 if(phase==='block')return {haptic:[7,20,5],voices:[voice('noise',4500,1200,.16,.045),voice('sine',1500,700,.18,.02)]};
 if(phase==='contact')return {haptic:[],voices:[voice('sine',280,160,.08,.01)]};
 if(kind==='fan')return phase==='fire'?{haptic:[8+tier*2],voices:[voice('noise',650,2400,.64,.075),voice('triangle',140,110,.4,.02)]}:{haptic:[10+tier*2],voices:[voice('noise',3000,700,.32,.055),voice('triangle',160,65,.22,.025)]};
 if(phase==='charge')return {haptic:[4,50,6],voices:[voice('noise',180,1300,.45,.025),voice('sine',95,420,.54,.025),voice('triangle',470,930,.14,.015,.25)]};
 return phase==='fire'?{haptic:[16,25,7],voices:[voice('sine',75,190,.25,.06),voice('noise',450,1900,.3,.04)]}:{haptic:tier===3?[32,24,12]:[26,24,9],voices:[voice('noise',2200,180,.35,.075),voice('sine',150,32,.46,.065),voice('triangle',980,170,.16,.018,.1)]};
}
export function fanFragmentSoundPlan(type){const m=/^fan-fragment-(fan|fragment)_(fire|impact|block|contact|charge)_([0123])$/.exec(type||'');if(!m)return null;const tier=Number(m[3]),cue=fanFragmentCue(m[1],m[2],tier);return {family:FAN_FRAGMENT_KINDS[m[1]],phase:m[2],tier,cue,layers:cue.voices};}

const buffers=new WeakMap(),sources=new Set();
export function cancelFanFragmentSounds(){for(const s of sources){try{s.stop();}catch{}}sources.clear();}
export function playFanFragmentSound(context,destination,type,pitchFactor=1,pan=0,level=1,timeScale=1){
 const plan=fanFragmentSoundPlan(type);if(!plan)return false;let cache=buffers.get(context);if(!cache){cache=new Map();buffers.set(context,cache);}let buffer=cache.get(type);if(!buffer){const duration=Math.max(...plan.layers.map(v=>(v.delay||0)+v.duration)),pcm=synthesizeCoreAudio([{...plan.cue,at:0}],duration,{sampleRate:context.sampleRate});buffer=context.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);pcm.channels.forEach((data,i)=>buffer.copyToChannel(data,i));cache.set(type,buffer);}const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.playbackRate.value=pitchFactor/Math.max(.1,timeScale);gain.gain.value=level;source.connect(gain);let panner;if(context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(destination);}else gain.connect(destination);source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect();panner?.disconnect();};sources.add(source);source.start();return true;
}
