(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const here=new URL('./audio/',document.currentScript.src);
const key='eclissi_muted_sfx', files=['collettori','innesco','prisma'];
const audioCtor=window.AudioContext||window.webkitAudioContext;
function create(dialog){
 let ctx,master,bed,bedGain,closed=false,unlocked=false,reloading=false,phase='',chamber='',epoch=0;
 const buffers=new Map(),notes=new Set();
 const settings=()=>{try{return localStorage.getItem(key)!=='true';}catch{return false;}};
 const visual=()=>dialog.open&&!document.hidden&&!reloading&&!closed;
 const sounding=()=>visual()&&settings()&&dialog.dataset.phase!=='spento';
 function sample(id){
  if(!buffers.has(id))buffers.set(id,fetch(new URL(id+'.ogg',here)).then(r=>{
   if(!r.ok)throw Error('audio '+r.status);return r.arrayBuffer();
  }).then(data=>ctx.decodeAudioData(data)).catch(()=>{buffers.delete(id);return null;}));
  return buffers.get(id);
 }
 function one(buffer,volume,rate=1){
  if(!buffer||!sounding()||ctx?.state!=='running')return;
  const n=ctx.createBufferSource(), gain=ctx.createGain();n.buffer=buffer;
  gain.gain.value=volume;n.playbackRate.value=rate;n.connect(gain).connect(master);notes.add(n);
  n.onended=()=>{notes.delete(n);n.disconnect();gain.disconnect();};n.start();
 }
 function halt(){
  if(!ctx)return;
  const now=ctx.currentTime;
  master.gain.cancelScheduledValues(now);master.gain.value=0;
  for(const n of notes){try{n.stop();}catch{}}
  notes.clear();
  if(bed){try{bed.stop();}catch{}bed=null;}
  void ctx.suspend().catch(()=>{});
 }
 async function sync(){
  const stamp=++epoch;
  if(!sounding()){halt();return;}
  if(!unlocked||!ctx)return;
  const next=dialog.dataset.chamber, newPhase=dialog.dataset.phase;
  const changed=chamber!==next, ignition=!bed||changed||(phase==='spento'||phase==='lavori')&&newPhase==='produzione';
  chamber=next;phase=newPhase;
  try{
   if(ctx.state!=='running')await ctx.resume();
   if(stamp!==epoch||!sounding()||ctx.state!=='running')return;
   const loaded=await Promise.all(files.map(sample));
   if(stamp!==epoch||!sounding()||ctx.state!=='running')return;
   const now=ctx.currentTime;
   master.gain.setTargetAtTime(.68,now,.04);
   if(!bed&&loaded[0]){
    bed=ctx.createBufferSource();bedGain=ctx.createGain();bed.buffer=loaded[0];bed.loop=true;
    bedGain.gain.value=0;bed.connect(bedGain).connect(master);
    bed.onended=(e)=>{e.target.disconnect();};
    bed.start();
   }
   if(bed){
    bed.playbackRate.setTargetAtTime((next==='energia'?1.26:1)*(newPhase==='lavori'?.87:1),now,.10);
    bedGain.gain.setTargetAtTime(newPhase==='pieno'?.31:newPhase==='lavori'?.42:.60,now,.12);
   }
   if(ignition)one(loaded[1],.60,next==='energia'?1.16:1);
  }catch{}
 }
 function arm(gesture){
  if(!visual()||!settings()||!audioCtor||!(gesture?.isTrusted||navigator.userActivation?.isActive))return;
  if(!ctx){try{ctx=new audioCtor();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);}catch{return;}}
  unlocked=true;void sync();
 }
 async function completed(){
  if(!sounding()||!ctx)return;
  const view=dialog.dataset.chamber;
  const data=await sample('prisma');
  if(view===dialog.dataset.chamber)one(data,.81,view==='energia'?1.10:1);
 }
 const observe=new MutationObserver(records=>{
  if(records.some(r=>r.oldValue!==dialog.getAttribute(r.attributeName)))void sync();
 });
 observe.observe(dialog,{attributes:true,attributeOldValue:true,attributeFilter:['data-phase','data-chamber','open']});
 const change=e=>{if(e.key===key||e.key===null)void sync();};
 const hide=()=>{reloading=true;void sync();};
 const show=()=>{reloading=false;void sync();};
 document.addEventListener('visibilitychange',sync);window.addEventListener('storage',change);
 window.addEventListener('pagehide',hide);window.addEventListener('pageshow',show);
 dialog.addEventListener('pointerdown',arm,true);dialog.addEventListener('keydown',arm,true);
 dialog.addEventListener('luce:deposito-migliorato',completed);
 function close(){
  if(closed)return;
  closed=true;++epoch;halt();observe.disconnect();
  document.removeEventListener('visibilitychange',sync);window.removeEventListener('storage',change);
  window.removeEventListener('pagehide',hide);window.removeEventListener('pageshow',show);
  dialog.removeEventListener('pointerdown',arm,true);dialog.removeEventListener('keydown',arm,true);
  dialog.removeEventListener('luce:deposito-migliorato',completed);
  if(ctx)void ctx.close().catch(()=>{});
 }
 return {arm,close};
}
window.CentraleTreLampadeAudio=Object.freeze({create});
})();
