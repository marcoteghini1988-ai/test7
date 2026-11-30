import {synthesizeCoreAudio} from './coreThunderAudio.js';
import {CORE_TARGETING_KINDS} from './coreTargetingSpec.js';
export function coreTargetingCue(kind,phase,tier=0){
 const v=(wave,from,to,duration,gain,delay=0)=>({wave,from,to,duration,gain,delay});
 if(phase==='block')return {haptic:[6,18,4],voices:[v('noise',4500,1700,.12,.045),v('sine',1300,620,.16,.02)]};
 if(phase==='contact')return {haptic:[3],voices:[v('triangle',360,190,.07,.012)]};
 if(phase==='charge')return kind==='core'?{haptic:[4+tier,35,5+tier],voices:[v('sine',75,220+tier*50,.22+tier*.025,.024),v('noise',400,1600,.18,.012)]}:{haptic:[3,18,4],voices:[v('triangle',640,1700,.16,.014),v('noise',3200,5100,.08,.009,.07)]};
 if(kind==='core')return phase==='fire'?{haptic:[13+tier*3],voices:[v('sine',155,60,.19,.042),v('noise',800,2700,.24+tier*.025,.041),...(tier>1?[v('triangle',480,170,.15,.014,.035)]:[])]}:{haptic:[[20],[25,20,7],[31,20,10],[36,18,12,22,5]][tier],voices:[v('sine',105,27,.35+tier*.035,.065),v('noise',2900,280,.3+tier*.035,.075),...(tier>0?[v('triangle',620,120,.2,.017,.04)]:[]),...(tier===3?[v('noise',5600,900,.18,.018,.13)]:[])]};
 return phase==='fire'?{haptic:[6+tier*2],voices:[v('noise',1800,6800,.13+tier*.015,.035),v('triangle',1500,430,.12,.021),...(tier>=2?[v('sine',2100,900,.08,.009,.025)]:[])]}:{haptic:tier===1?[13,14,5]:[17,14,7],voices:[v('noise',5200,1500,.15+tier*.02,.058),v('sine',270,85,.13,.027),...(tier>=2?[v('triangle',1800,600,.13,.012,.035)]:[])]};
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
