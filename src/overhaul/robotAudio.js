import {robotSoundPlan,robotHapticPlan} from './robotVfx.js';
let context=null,master=null;
let primed=false;
// This audio is deliberately stylised synth/game audio. It is not a
// simulation of the physical operation of any real device.
export function primeRobotAudio(){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
 if(!Audio||typeof document==='undefined')return false;
 try{
  if(!context){context=new Audio();master=context.createDynamicsCompressor();master.threshold.value=-15;master.ratio.value=8;master.connect(context.destination);}
  if(context.state==='suspended')context.resume().catch(()=>{});
  primed=true;return true;
 }catch{return false;}
}
const muted=key=>{try{return globalThis.localStorage?.getItem(key)==='true';}catch{return false;}};
export function playRobotCue(id,phase,{blocked=false,last=true,physicalHaptic=true}={}){
 const p=robotSoundPlan(id,phase,blocked);
 if(!p)return;
 if(typeof document!=='undefined'&&document.visibilityState==='visible'&&primed&&context?.state==='running'&&!muted('eclissi_muted_sfx')){
  try{
   const now=context.currentTime,d=p.duration,out=context.createGain();out.gain.setValueAtTime(.0001,now);out.gain.exponentialRampToValueAtTime(p.amplitude*(last?1:.55),now+.018);
   out.gain.exponentialRampToValueAtTime(.0001,now+d);out.connect(master);
   const notes=[1,p.interval];for(let i=0;i<notes.length;i++){
    const o=context.createOscillator(),g=context.createGain();o.type=i?'sine':p.tone;o.frequency.setValueAtTime(p.frequency*notes[i],now);
    o.frequency.exponentialRampToValueAtTime(Math.max(22,p.endFrequency*notes[i]),now+d);
    g.gain.value=i?.3:.75;o.connect(g);g.connect(out);o.start(now);o.stop(now+d+.025);
   }
   if(p.noise>.04){
    const size=Math.floor(context.sampleRate*d),buffer=context.createBuffer(1,size,context.sampleRate),data=buffer.getChannelData(0);
    let h=Array.from(id).reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619),2166136261);
    for(let i=0;i<size;i++){h=Math.imul(1664525,h)+1013904223|0;data[i]=(h/2147483648)*Math.pow(1-i/size,2)*p.noise;}
    const src=context.createBufferSource(),filter=context.createBiquadFilter();src.buffer=buffer;filter.type='bandpass';filter.frequency.value=p.frequency*5;filter.Q.value=.55;src.connect(filter);filter.connect(out);src.start(now);
   }
   setTimeout(()=>{try{out.disconnect();}catch{}},(d+.2)*1000);
  }catch{}
 }
 if(physicalHaptic&&typeof document!=='undefined'&&document.visibilityState==='visible'){
  try{if(globalThis.localStorage?.getItem('eclissi_haptics_enabled')!=='false'&&globalThis.navigator?.userActivation?.hasBeenActive!==false)globalThis.navigator?.vibrate?.(robotHapticPlan(id,phase,{blocked,last}));}catch{}
 }
}
