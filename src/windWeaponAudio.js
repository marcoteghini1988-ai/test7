import {WIND_KINDS} from './windWeaponSpec.js';

const timbres=Object.freeze({
 'air-shear':{hz:2900,length:.18,texture:.12,pulses:1},
 'counter-vortex':{hz:710,length:.39,texture:.34,pulses:2},
 'air-spike':{hz:2200,length:.23,texture:.18,pulses:1},
 'squall-pulse':{hz:980,length:.45,texture:.29,pulses:3},
 'discard-cyclone':{hz:430,length:.7,texture:.48,pulses:1},
 'crosswind-push':{hz:1350,length:.48,texture:.36,pulses:1},
 'pressure-collision':{hz:350,length:.65,texture:.55,pulses:1},
 'recoil-wake':{hz:1080,length:.37,texture:.20,pulses:1},
 'harmonic-pressure':{hz:540,length:.64,texture:.11,pulses:5},
 'venturi-collapse':{hz:1750,length:.43,texture:.27,pulses:2}
});
export function windWeaponSoundPlan(type){
 const match=/^wind-(air-shear|counter-vortex|air-spike|squall-pulse|discard-cyclone|crosswind-push|pressure-collision|recoil-wake|harmonic-pressure|venturi-collapse)_(charge|fire|impact|block|contact)_([0-3])$/.exec(type||'');
 if(!match)return null;
 const [,slug,phase,level]=match,tier=Number(level),timbre=timbres[slug];
 const duration=phase==='charge'?.20:phase==='fire'?timbre.length:phase==='impact'?.28:phase==='block'?.23:.12;
 const haptic=phase==='charge'?[4+tier]:phase==='fire'?
  (slug==='squall-pulse'?[7,25,7,25,7]:slug==='counter-vortex'?[8,35,8]:[8+tier*2]):
  phase==='impact'?(slug==='pressure-collision'?[55,24,17]:slug==='discard-cyclone'?[18,16,12]:slug==='crosswind-push'?[14,15,7]:[10+tier*3]):
  phase==='block'?[5,18,5]:[];
 return {slug,kind:WIND_KINDS[slug],phase,tier,timbre,duration,haptic};
}
export function synthesizeWindAudio(plan,{sampleRate=48000}={}){
 const size=Math.ceil(plan.duration*sampleRate),left=new Float32Array(size),right=new Float32Array(size);
 const {slug,phase,tier,timbre,duration}=plan;
 let seed=21731+Object.keys(timbres).length*119+Object.keys(WIND_KINDS).indexOf(slug)*673+['charge','fire','impact','block','contact'].indexOf(phase)*1709+tier*61;
 let low=0,high=0;
 for(let i=0;i<size;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const noise=seed/2147483648-1,t=i/sampleRate,u=t/duration;
  const cutoff=Math.min(.92,Math.max(.018,timbre.hz/sampleRate*5));
  low+=(noise-low)*cutoff;high=noise-low;
  const attack=1-Math.exp(-t*(phase==='impact'?190:65)),release=(1-u)**(phase==='fire'?1.5:2.1);
  const beating=slug==='counter-vortex'?.72+.28*Math.cos(t*38):slug==='squall-pulse'?.70+.30*Math.cos(t*37):
   slug==='discard-cyclone'?.67+.33*Math.sin(t*23+Math.sin(t*67)):slug==='air-spike'?.9+.1*Math.sin(t*180):1;
  const dynamic=phase==='charge'?u:phase==='impact'?1.15:phase==='block'?.48:1;
  const body=(low*(slug==='pressure-collision'?2.8:1.6)+high*timbre.texture)*attack*release*beating*dynamic*(.13+tier*.012);
  left[i]=body;right[i]=body*(.93+.07*Math.sin(t*12));
 }
 return {channels:[left,right],sampleRate,duration};
}
const buffers=new WeakMap(),sources=new Set();
export function cancelWindWeaponSounds(){for(const source of sources){try{source.stop();}catch{}}sources.clear();}
export function playWindWeaponSound(context,destination,type,pitchFactor=1,pan=0,level=1,timeScale=1){
 const plan=windWeaponSoundPlan(type);if(!plan)return false;
 let cache=buffers.get(context);if(!cache){cache=new Map();buffers.set(context,cache);}
 let buffer=cache.get(type);
 if(!buffer){const pcm=synthesizeWindAudio(plan,{sampleRate:context.sampleRate});
  buffer=context.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);
  pcm.channels.forEach((data,i)=>buffer.copyToChannel(data,i));cache.set(type,buffer);}
 const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;
 source.playbackRate.value=pitchFactor/Math.max(.1,timeScale);gain.gain.value=level;source.connect(gain);let panner;
 if(context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(destination);}
 else gain.connect(destination);
 source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect();panner?.disconnect();};
 sources.add(source);source.start();return true;
}
