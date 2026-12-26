/* R90 stage-only master volume bridge for scene-owned Web Audio and media.
 * Native game registers its separate music/effects graph; other scene-owned
 * contexts are SFX. Existing R80 room tracks are the only separate media BGM.
 * No audio is created/unlocked except gains in contexts already being played.
 */
(()=>{'use strict';const W=window;if(W.__eclissiR90Output)return;
const muted='eclissi_muted_',vol='eclissi_volume_',event='eclissi:r90-volume';
const allowed=new Set(['bgm','sfx']);
function read(k){try{const s=localStorage.getItem(vol+k);if(s==null||s===''||!Number.isFinite(Number(s)))return localStorage.getItem(muted+k)==='true'?0:100;return Math.max(0,Math.min(100,Math.round(Number(s))))}catch{return 100}}
const nativeContexts=new WeakSet(),nodes=new WeakMap(),gates=new Set(),media=new WeakMap(),players=new Set();
const nativeConnect=W.AudioNode?.prototype?.connect,nativeDisconnect=W.AudioNode?.prototype?.disconnect;
const ref=o=>typeof WeakRef==='function'?new WeakRef(o):{deref:()=>o};
const isDestination=(node,target)=>!!target&&node.context&&target===node.context.destination;
function setGain(g,n){try{const p=g.gain,t=g.context.currentTime;p.cancelScheduledValues(t);if(!n)p.setValueAtTime(0,t);else p.setTargetAtTime(n/100,t,.025)}catch{}}
function gate(context){let g=nodes.get(context);if(g)return g;g=context.createGain();g.gain.value=read('sfx')/100;
 nativeConnect.call(g,context.destination);nodes.set(context,g);gates.add(ref(g));return g;}
function kindFor(m){try{const explicit=m.getAttribute?.('data-eclissi-audio-kind');if(allowed.has(explicit))return explicit;
 const path=new URL(m.currentSrc||m.src||'',location.href).pathname;
 return /\/audio-r80\/(?:torre|serrature)-loop\.ogg$/i.test(path)?'bgm':'sfx';
}catch{return 'sfx'}}
const mp=W.HTMLMediaElement?.prototype,volume=mp&&Object.getOwnPropertyDescriptor(mp,'volume'),rawPlay=mp?.play;
function refreshMedia(m,record){if(!volume?.set)return;const gain=read(kindFor(m))/100;record.kind=kindFor(m);record.effective=record.nominal*gain;
 try{volume.set.call(m,record.effective)}catch{}
}
function track(m){let record=media.get(m);if(!record){if(!volume?.get)return null;record={nominal:volume.get.call(m),effective:volume.get.call(m),kind:'sfx',ref:ref(m)};media.set(m,record);players.add(record.ref);}
 return record;}
function refresh(){
 for(const w of [...gates]){const n=w.deref();if(!n||n.context?.state==='closed'){gates.delete(w);continue}setGain(n,read('sfx'));}
 for(const w of [...players]){const m=w.deref();if(!m){players.delete(w);continue}const record=media.get(m);if(record)refreshMedia(m,record);}
}
try{if(nativeConnect&&nativeDisconnect){
 W.AudioNode.prototype.connect=function(destination,...args){
  if(isDestination(this,destination)&&!nativeContexts.has(this.context)&&this.context.state!=='closed'){
   const g=gate(this.context);nativeConnect.call(this,g,...args);return destination;
  }
  return nativeConnect.call(this,destination,...args);
 };
 W.AudioNode.prototype.disconnect=function(...args){
  if(args.length&&isDestination(this,args[0])&&!nativeContexts.has(this.context)&&nodes.has(this.context))args[0]=nodes.get(this.context);
  return nativeDisconnect.apply(this,args);
 };
}}catch(e){console.warn('R90 scene master unavailable',e)}
try{if(mp&&volume?.configurable&&volume.get&&volume.set){
 Object.defineProperty(mp,'volume',{...volume,get:function(){return media.get(this)?.nominal??volume.get.call(this)},set:function(value){
  const n=Number(value);if(!Number.isFinite(n)||n<0||n>1)return volume.set.call(this,value);
  const rec=track(this);if(!rec)return volume.set.call(this,value);
  rec.nominal=n;refreshMedia(this,rec);
 }});
 if(rawPlay)mp.play=function(...args){const rec=track(this);if(rec)refreshMedia(this,rec);return rawPlay.apply(this,args)};
 for(const type of ['play','loadedmetadata'])document.addEventListener(type,e=>{if(e.target instanceof W.HTMLMediaElement){const rec=track(e.target);if(rec)refreshMedia(e.target,rec)}},true);
}}catch(e){console.warn('R90 media level unavailable',e)}
W.addEventListener('storage',e=>{if(!e.key||['bgm','sfx'].some(k=>[vol+k,muted+k].includes(e.key)))refresh()});
W.addEventListener(event,refresh);
W.addEventListener('pageshow',refresh);
Object.defineProperty(W,'__eclissiR90Output',{value:Object.freeze({
 registerNative(context){nativeContexts.add(context)},
 refresh,
 snapshot(){return {music:read('bgm'),effects:read('sfx'),sceneGains:[...gates].map(w=>w.deref()).filter(Boolean).map(g=>({value:g.gain.value,state:g.context.state})),media:[...players].map(w=>w.deref()).filter(Boolean).map(m=>{const r=media.get(m);return {kind:kindFor(m),nominal:r?.nominal,effective:volume.get.call(m),playing:!m.paused}})}}
})});
})();
