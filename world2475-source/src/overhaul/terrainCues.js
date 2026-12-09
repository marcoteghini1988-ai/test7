// Short, restrained cues for Terrain activation/release, with distinct
// per-element timbres and per-style pitch/envelope. No network or media fetch.
import {terrainOverhaulProfile} from './terrainOverhaul.js';
import {terrainRarityCueVariant} from './cardUtilityAudio.js';
const tones={
 plasma:{hz:78,wave:'sawtooth',noise:.22},
 refrigerant:{hz:290,wave:'sine',noise:.14},
 cryogenic:{hz:710,wave:'triangle',noise:.16},
 ionic:{hz:165,wave:'square',noise:.10},
 mineral:{hz:62,wave:'triangle',noise:.31},
 aerial:{hz:410,wave:'sine',noise:.20},
 radiant:{hz:530,wave:'sine',noise:.015},
 void:{hz:104,wave:'sine',noise:.10},
 metallic:{hz:236,wave:'triangle',noise:.08},
 gravity:{hz:92,wave:'sine',noise:.03}
};
const pattern={
 plasma:[48,20,34],refrigerant:[18,30,38],cryogenic:[12,24,12,24,12],ionic:[13,18,45,13,12],
 mineral:[60,25,24],aerial:[12,20,20],radiant:[22,25,22],void:[45,30,14],metallic:[26,19,26],gravity:[50,24,50]
};
export function terrainCueSpec(id,phase='enter'){
 const p=terrainOverhaulProfile(id);if(!p)return null;
 const c=tones[p.elementId],mode=p.index;
 return Object.freeze(terrainRarityCueVariant(id,phase,{phase,element:p.elementId,mode:p.mode,wave:c.wave,frequency:Math.round(c.hz*[1.15,.84,1][mode]),
  harmonic:[1.5,2,1.25][mode],duration:phase==='exit'?.32:[.55,.7,.64][mode],
  noise:c.noise,vibration:phase==='exit'?[10,14,10]:[...pattern[p.elementId],...([[],[20,18],[32]][mode])]}));
}
// Compatible with the game's existing AudioContext and master gain bus.
// The caller owns mute, routing and lifecycle; this helper never creates a
// context unless the standalone preview explicitly asks for one.
export function playTerrainCueOnBus(ctx,dest,id,phase='enter',{volume=1,pitch=1,pan=0,timeScale=1}={}){
 const original=terrainCueSpec(id,phase);if(!ctx||!dest||!original)return false;
 const spec={...original,frequency:original.frequency*Math.max(.5,Math.min(2,pitch)),
  duration:original.duration*Math.max(.25,Math.min(2,timeScale))};
 try{
  const start=ctx.currentTime,end=start+spec.duration,master=ctx.createGain();
  master.gain.setValueAtTime(0,start);master.gain.linearRampToValueAtTime(Math.min(.1,Math.max(.008,volume*.07)),start+Math.min(.055,spec.duration*.2));
  master.gain.exponentialRampToValueAtTime(.001,end);
  if(typeof ctx.createStereoPanner==='function'){const stereo=ctx.createStereoPanner();stereo.pan.value=Math.max(-1,Math.min(1,pan));master.connect(stereo);stereo.connect(dest);}
  else master.connect(dest);
  for(let i=0;i<2;i++){
   const osc=ctx.createOscillator(),gain=ctx.createGain();osc.type=i?'sine':spec.wave;
   const base=spec.frequency*(i?spec.harmonic:1),r=spec.phase==='exit'?.63:1.29;
   osc.frequency.setValueAtTime(base,start);osc.frequency.exponentialRampToValueAtTime(base*r,end);
   gain.gain.value=i?.27:.55;osc.connect(gain);gain.connect(master);osc.start(start);osc.stop(end);
  }
  if(spec.noise>0){const n=Math.ceil(ctx.sampleRate*spec.duration),buf=ctx.createBuffer(1,n,ctx.sampleRate),data=buf.getChannelData(0);
   let s=103921;for(let i=0;i<n;i++){s=(Math.imul(s,1664525)+1013904223)>>>0;data[i]=(s/4294967295*2-1);}
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();source.buffer=buf;
   filter.type='bandpass';filter.frequency.value=Math.min(2000,spec.frequency*6);filter.Q.value=.65;
   gain.gain.value=spec.noise;source.connect(filter);filter.connect(gain);gain.connect(master);source.start(start);source.stop(end);
  }
  return true;
 }catch{return false;}
}
let audioContext=null;
const play=(id,phase,volume)=>{
 const Context=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Context)return false;
 try{audioContext??=new Context();if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  return playTerrainCueOnBus(audioContext,audioContext.destination,id,phase,{volume});}
 catch{return false;}
};
export function terrainTransitionCue(id,phase='enter',{audioEnabled=false,hapticsEnabled=false,volume=1}={}){
 const spec=terrainCueSpec(id,phase);if(!spec)return {audio:false,haptic:false};
 const audio=audioEnabled?play(id,phase,volume):false;
 let haptic=false;
 if(hapticsEnabled&&typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'){
  try{haptic=!!navigator.vibrate(spec.vibration);}catch{}
 }
 return {audio,haptic};
}
