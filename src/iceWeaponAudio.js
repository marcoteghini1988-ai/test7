import {isIceWeaponKind,ICE_KINDS} from './iceWeaponSpec.js';
const TAU=Math.PI*2;
export function iceWeaponSoundPlan(type){
 const match=/^ice_(ice-[a-z]+)_(charge|fire|impact|block)$/.exec(type||'');
 if(!match||!isIceWeaponKind(match[1]))return null;
 return {kind:match[1],phase:match[2],index:ICE_KINDS.indexOf(match[1])};
}
export function synthesizeIceAudio(plan,{sampleRate=48000}={}){
 const {kind,phase,index}=plan,impact=phase==='impact',launch=phase==='fire';
 const duration=phase==='charge'?.36:impact?.77:launch?.5:.31,
  length=Math.ceil(duration*sampleRate),channels=[new Float32Array(length),new Float32Array(length)];
 let seed=21793+index*1093+['charge','fire','impact','block'].indexOf(phase)*3343,low=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const base=[84,109,490,250,810,620,370,125,920,710][index],
  grit=[.65,.42,.26,.38,.15,.25,.19,.59,.22,.33][index],
  clickCount=(impact?[23,12,35,13,7,9,16,7,30,18][index]:launch?9:4);
 for(let n=0;n<length;n++){
  const t=n/sampleRate,u=t/duration,noise=rand()*2-1;
  low+=(noise-low)*(.12+index*.018);
  const attack=(1-Math.exp(-t/(impact?.002:.014))),tail=Math.exp(-u*(impact?5.4:3.3));
  const sweep=base*(impact?1-u*.35:launch?1+u*.36:1-u*.15),
   tone=Math.sin(TAU*(sweep*t+9*t*t))*.09*Math.exp(-t*(impact?13:8));
  const ice=(noise*grit+low*(1-grit))*.33*attack*tail+tone*attack;
  channels[0][n]=ice*.83;channels[1][n]=ice*.77;
 }
 // Glass chips crack in asymmetric little groups; a low piston thud is only
 // used by heavy devices. Different grains give each family an audible rhythm.
 for(let i=0;i<clickCount;i++){
  const start=Math.floor((.012+rand()*duration*.62)*sampleRate),
   freq=700+index*155+rand()*3300,life=.007+rand()*.028,
   amp=(impact?.11:launch?.045:.02)*(1-i/clickCount*.48),pan=rand()*.7-.35;
  for(let n=0;n<life*sampleRate&&start+n<length;n++){
   const t=n/sampleRate,v=Math.sin(TAU*freq*t)*Math.exp(-t/life*5)*amp;
   channels[0][start+n]+=v*(1-pan);channels[1][start+n]+=v*(1+pan);
  }
 }
 if(impact&&['ice-howitzer','ice-piston','ice-compressor'].includes(kind))
  for(let n=0;n<Math.min(length,sampleRate*.3);n++){
   const t=n/sampleRate,thud=Math.sin(TAU*(72-index*3)*t)*Math.exp(-t*24)*.16;
   channels[0][n]+=thud;channels[1][n]+=thud*.93;
  }
 return {channels,sampleRate,duration};
}
const buffers=new WeakMap(),sources=new Set();
export function cancelIceWeaponSounds(){for(const source of sources)try{source.stop();}catch{}sources.clear();}
export function playIceWeaponSound(context,destination,type,pitchFactor=1,pan=0,level=1,timeScale=1){
 const plan=iceWeaponSoundPlan(type);if(!plan)return false;
 let cache=buffers.get(context);if(!cache){cache=new Map();buffers.set(context,cache);}
 let buffer=cache.get(type);
 if(!buffer){const pcm=synthesizeIceAudio(plan,{sampleRate:context.sampleRate});
  buffer=context.createBuffer(2,pcm.channels[0].length,pcm.sampleRate);
  pcm.channels.forEach((data,i)=>buffer.copyToChannel(data,i));cache.set(type,buffer);
 }
 const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;
 source.playbackRate.value=pitchFactor/Math.max(.1,timeScale);gain.gain.value=level;
 source.connect(gain);let panner;
 if(context.createStereoPanner){panner=context.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));gain.connect(panner);panner.connect(destination);}
 else gain.connect(destination);
 source.onended=()=>{sources.delete(source);source.disconnect();gain.disconnect();panner?.disconnect();};
 sources.add(source);source.start();return true;
}
export function iceWeaponHaptic(kind,phase,tier=0){
 if(!isIceWeaponKind(kind))return [];
 if(phase==='charge')return [4+tier,18,3];
 if(phase==='fire')return [kind==='ice-piston'||kind==='ice-howitzer'?18:9+tier*2];
 if(phase==='impact')return ['ice-howitzer','ice-piston','ice-compressor'].includes(kind)?
  [34+tier*5,25,11+tier*2]:[19+tier*4,17,7+tier];
 return phase==='block'?[7,20,5]:[];
}
