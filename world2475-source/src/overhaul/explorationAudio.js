import {hapticsEnabled} from '../weaponHaptics.js';
// Original musical/environmental signatures for the twelve fictional relics.
// Each profile combines a distinct contour, timbre, rhythm and tactile phrase.
const make=(notes,wave,noise,pulse,haptic)=>Object.freeze({notes:Object.freeze(notes),wave,noise,pulse,haptic:Object.freeze(haptic)});
export const EXPLORATION_AUDIO=Object.freeze({
 relay:make([196,294,392,588],'square',.04,.09,[12,16,32,18,12]),
 thaw:make([110,137,180,246],'saw',.16,.17,[34,24,18,30,10]),
 dive:make([330,247,165,110],'sine',.08,.21,[16,35,22,25,38]),
 reflection:make([262,392,261,523],'triangle',.01,.12,[10,34,10,34,28]),
 magnet:make([82,164,123,246],'triangle',.14,.11,[24,15,24,15,42]),
 current:make([146,185,220,294],'sine',.17,.16,[20,18,24,18,32]),
 stone:make([65,98,131,196],'triangle',.23,.20,[48,28,36]),
 freeze:make([523,659,784,1047],'sine',.04,.08,[8,16,8,16,8,16,25]),
 flight:make([220,440,659,880],'sine',.10,.15,[12,22,24,20,12]),
 light:make([392,523,659,784],'triangle',.005,.18,[16,28,16,28,32]),
 ground:make([55,73,110,147],'saw',.18,.23,[58,30,22,25,14]),
 prism:make([261,329,392,523,659,784],'sine',.02,.1,[14,14,20,14,26,14,36])
});
export function renderExplorationCue(power,{sampleRate=16000}={}){
 const spec=EXPLORATION_AUDIO[power];if(!spec)return null;const duration=1.55,n=Math.ceil(duration*sampleRate),out=new Float32Array(n);let random=0x6eac3d17;const wave=(phase)=>spec.wave==='triangle'?2/Math.PI*Math.asin(Math.sin(phase)):spec.wave==='square'?Math.tanh(Math.sin(phase)*3):spec.wave==='saw'?Math.sin(phase)+.27*Math.sin(2*phase)+.12*Math.sin(3*phase):Math.sin(phase);
 for(let i=0;i<n;i++){const t=i/sampleRate;let sum=0;for(let k=0;k<spec.notes.length;k++){const onset=k*spec.pulse,u=t-onset;if(u<0)continue;const f=spec.notes[k],tail=Math.exp(-u*(3.8+k*.25)),attack=Math.min(1,u/.025);sum+=wave(2*Math.PI*f*u)*tail*attack*.13+Math.sin(2*Math.PI*f*2.01*u)*tail*attack*.035;}random=(Math.imul(random,1664525)+1013904223)>>>0;const noise=(random/4294967295*2-1)*spec.noise*.15*Math.exp(-t*2.2);const envelope=Math.min(1,t/.02,Math.max(0,(duration-t)/.12));out[i]=Math.max(-.82,Math.min(.82,(sum+noise)*envelope));}return out;
}
export function playExplorationCueOnBus(ctx,dest,type,{volume=1}={}){
 const power=String(type).startsWith('exploration:')?String(type).slice(12):null;if(!power||!EXPLORATION_AUDIO[power]||!ctx||!dest)return false;
 try{const data=renderExplorationCue(power,{sampleRate:ctx.sampleRate}),buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);buffer.getChannelData(0).set(data);const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;gain.gain.value=Math.min(.65,Math.max(0,volume*.48));source.connect(gain);gain.connect(dest);source.onended=()=>{source.disconnect();gain.disconnect();};source.start();return true;}catch{return false;}
}
export function triggerExplorationCue(power,{playSound,nav=globalThis.navigator,doc=globalThis.document,storage=globalThis.localStorage}={}){
 const spec=EXPLORATION_AUDIO[power];if(!spec)return {sound:false,haptic:'none',physicalVerified:false};
 let sound=false;try{if(typeof playSound==='function'){playSound('exploration:'+power);sound=true;}}catch{}
 let haptic='muted';if(hapticsEnabled(storage)){haptic='unsupported';if(doc?.visibilityState==='visible'&&nav?.userActivation?.hasBeenActive!==false&&typeof nav?.vibrate==='function'){try{haptic=nav.vibrate([...spec.haptic])?'requested':'rejected';}catch{}}}
 return {sound,haptic,physicalVerified:false};
}
