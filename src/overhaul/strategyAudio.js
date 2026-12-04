import {strategyEffectProfile} from './strategyVfx.js';
import {strategyUtilityCueVariant} from './cardUtilityAudio.js';
let ctx=null,mix=null;
const muted=key=>{try{return localStorage.getItem(key)==='true';}catch{return false;}};
export function primeStrategyAudio(){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio||typeof document==='undefined')return false;
 try{if(!ctx){ctx=new Audio();mix=ctx.createDynamicsCompressor();mix.threshold.value=-17;mix.ratio.value=6;mix.connect(ctx.destination);}
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true;
 }catch{return false;}
}
const hash=id=>Array.from(id||'').reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619),2166136261);
export function strategySoundPlan(id,phase='commit'){
 const p=strategyEffectProfile(id);if(!p)return null;
 const heavy=['fracture','storm','collapse','fusion','stasis','boost'].includes(p.motion),mechanical=['draw','return','choose','recycle','swap','sacrifice','search'].includes(p.motion);
 const base=p.frequency*(phase==='reveal'?.78:phase==='resolve'?1.22:1);
 return strategyUtilityCueVariant(id,phase,{frequency:base,end:base*(phase==='reveal'?1.16:p.motion==='drain'||p.motion==='collapse'?.52:1.24),
  duration:phase==='reveal'?.25:heavy?.60:mechanical?.29:.42,
  noise:heavy?.21:mechanical?.14:.06,type:heavy?'triangle':mechanical?'sine':'triangle',
  motif:1+(Math.abs(hash(p.family))%7)*.098,haptic:phase==='reveal'?[11]:p.haptic});
}
export function playStrategyCue(id,phase='commit',{haptic=true}={}){
 if(typeof document==='undefined'||document.visibilityState!=='visible')return;
 const p=strategySoundPlan(id,phase);if(!p)return;
 if(!muted('eclissi_muted_sfx')&&globalThis.navigator?.userActivation?.hasBeenActive!==false){
  if(!ctx)primeStrategyAudio();if(ctx?.state==='running')try{
   const t=ctx.currentTime,d=p.duration,gain=ctx.createGain();gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(phase==='reveal'?.035:.08,t+.025);gain.gain.exponentialRampToValueAtTime(.0001,t+d);gain.connect(mix);
   [1,p.motif].forEach((ratio,i)=>{const osc=ctx.createOscillator(),g=ctx.createGain();osc.type=i?'sine':p.type;osc.frequency.setValueAtTime(p.frequency*ratio,t);osc.frequency.exponentialRampToValueAtTime(Math.max(30,p.end*ratio),t+d);g.gain.value=i?.28:.60;osc.connect(g);g.connect(gain);osc.start(t+i*.018);osc.stop(t+d+.04);});
   const length=Math.floor(ctx.sampleRate*d),buffer=ctx.createBuffer(1,length,ctx.sampleRate),data=buffer.getChannelData(0);let rng=hash(id+phase);
   for(let i=0;i<length;i++){rng=Math.imul(rng,1664525)+1013904223|0;data[i]=(rng/2147483648)*(1-i/length)**2*p.noise;}
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();source.buffer=buffer;filter.type='bandpass';filter.frequency.value=p.frequency*5;filter.Q.value=.48;source.connect(filter);filter.connect(gain);source.start(t);
   window.setTimeout(()=>gain.disconnect(),(d+.16)*1000);
  }catch{}
 }
 if(haptic&&globalThis.navigator?.userActivation?.hasBeenActive!==false)try{if(localStorage.getItem('eclissi_haptics_enabled')!=='false')navigator.vibrate?.(p.haptic);}catch{}
}
