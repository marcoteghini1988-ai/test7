/* Synthesized local audio. No files are fetched and nothing plays before a tap. */
(() => {
'use strict';
const app=document.querySelector('#app'), tasto=document.querySelector('#audio');
const Audio=window.AudioContext||window.webkitAudioContext;
if(tasto)tasto.hidden=true;
if(!Audio)return;
const r112FrameVisible=()=>{try{if(document.hidden)return false;let w=window;while(w!==w.top){const f=w.frameElement;if(!f||!f.isConnected||f.closest('[hidden],[inert],[aria-hidden="true"],[data-away="true"]'))return false;const b=f.getBoundingClientRect(),cs=w.parent.getComputedStyle(f);if(!b.width||!b.height||cs.display==='none'||cs.visibility==='hidden')return false;w=w.parent}return !w.document.hidden}catch{return false}};
const preference='eclissi_muted_sfx';
const soundAllowed=()=>{try{const p=localStorage.getItem('eclissi_volume_sfx');return p!==null&&p!==''&&Number.isFinite(Number(p))?Number(p)>0:localStorage.getItem(preference)!=='true';}catch{return false;}};
let ctx,master,env,vento,acqua,fronde,pioggia,tettoPioggia,rumore,detriti,acceso=false;
function noise(seconds,slow=false){
 const n=ctx.createBuffer(1,Math.floor(ctx.sampleRate*seconds),ctx.sampleRate), b=n.getChannelData(0);let last=0;
 for(let i=0;i<b.length;i++){const x=Math.random()*2-1;last=last*.92+x*.08;b[i]=slow?last:x;}
 return n;
}
function filt(type,freq,q){
 const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;if(q!=null)f.Q.value=q;
 return f;
}
function loop(f1,f2,vol,out,buf){
 const src=ctx.createBufferSource(), lo=filt('highpass',f1), hi=filt('lowpass',f2),g=ctx.createGain();
 src.buffer=buf;src.loop=true;g.gain.value=vol;src.connect(lo).connect(hi).connect(g).connect(out);src.start();return g;
}
function init(){
 ctx=new Audio();master=ctx.createGain();master.gain.value=0;
 const limit=ctx.createDynamicsCompressor();limit.threshold.value=-16;limit.ratio.value=8;
 master.connect(limit).connect(ctx.destination);env=ctx.createGain();env.connect(master);
 rumore=noise(5);detriti=noise(5,true);
 vento=loop(52,440,app.dataset.r86Weather==='stabile'?.10:.30,env,detriti);
 acqua=loop(290,2800,.073,env,rumore);
 fronde=loop(1200,4700,.017,env,rumore);
 pioggia=loop(2450,7200,app.dataset.r86Weather==='stabile'?0:.014,env,rumore);
 const respiro=ctx.createOscillator(), amp=ctx.createGain();
 respiro.frequency.value=.14;amp.gain.value=.055;respiro.connect(amp).connect(vento.gain);
 const fruscio=ctx.createGain();fruscio.gain.value=.011;respiro.connect(fruscio).connect(fronde.gain);
 respiro.start();
 // A transformer is audible only after the actual connection to the Crypt.
 dinamo=ctx.createGain();dinamo.gain.value=0;dinamo.connect(env);
 for(const [hz,level] of [[100,.042],[199.5,.012],[301,.006]]){
   const o=ctx.createOscillator(),v=ctx.createGain();
   o.frequency.value=hz;v.gain.value=level;o.connect(v).connect(dinamo);o.start();
 }
 loop(890,2700,.006,dinamo,detriti);
 // Random, decaying taps on the sheet-metal roofs: prepared once, not a
 // requestAnimationFrame/timer per drop. The dry scene has its own ambience.
 const bed=ctx.createBuffer(1,Math.floor(ctx.sampleRate*8.83),ctx.sampleRate);
 const samples=bed.getChannelData(0);
 for(let i=0;i<226;i++){
   const k=Math.floor(Math.random()*(samples.length-.08*ctx.sampleRate));
   const a=.008+.047*Math.random()**2, freq=650+Math.random()*2450;
   for(let j=0;j<.074*ctx.sampleRate;j++){
     const dt=j/ctx.sampleRate;
     samples[k+j]+=a*Math.exp(-dt*123)*(.72*Math.sin(6.283*dt*freq*(1+dt*1.9))+.6*(Math.random()-.5));
   }
 }
 tettoPioggia=loop(390,5300,app.dataset.r86Weather==='stabile'?0:1.14,env,bed);
 new MutationObserver(panorama).observe(app,{attributes:true,attributeFilter:['data-scena','data-centrale-attiva','data-selezione','data-r86-weather','data-mercato-aperto','data-torre-interno','data-centrale-interno','data-arena-interno','data-decisioni-interno','data-sala-frammento','data-presente']});
}
let dinamo,ultimaScena;
const r98Rooms=new MutationObserver(panorama);r98Rooms.observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open','hidden']});
const presente=()=>r112FrameVisible()&&app.dataset.scena==='citta'&&!document.querySelector('dialog[open]')&&!app.hasAttribute('data-mercato-aperto')&&app.dataset.salaFrammento!=='aperta'&&app.dataset.centraleInterno!=='aperto'&&app.dataset.torreInterno!=='aperto'&&app.dataset.arenaInterno!=='aperto'&&app.dataset.decisioniInterno!=='aperto'&&app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home';
const attivo=()=>ctx&&acceso&&soundAllowed()&&presente()&&ctx.state==='running';
function panorama(){
 if(!ctx)return;
 const t=ctx.currentTime, scena=app.dataset.scena;
 const stable=app.dataset.r86Weather==='stabile';
 // R98 strict exterior bed; action SFX connect separately.
 env.gain.cancelScheduledValues(t);if(!presente()){
  for(const bus of [env,pioggia,tettoPioggia,vento,acqua,fronde,dinamo]){bus.gain.cancelScheduledValues(0);bus.gain.value=0;bus.gain.setValueAtTime(0,t);}ultimaScena=scena;return;
 }
 env.gain.setTargetAtTime(.82,t,.18);acqua.gain.setTargetAtTime(.073,t,.15);fronde.gain.setTargetAtTime(.017,t,.15);
 vento.gain.cancelScheduledValues(t);pioggia.gain.cancelScheduledValues(t);vento.gain.setTargetAtTime(stable?.10:.30,t,.45);
 if(stable){pioggia.gain.cancelScheduledValues(t);pioggia.gain.value=0;pioggia.gain.setValueAtTime(0,t);tettoPioggia.gain.cancelScheduledValues(t);tettoPioggia.gain.value=0;tettoPioggia.gain.setValueAtTime(0,t);}else{pioggia.gain.setTargetAtTime(.014,t,.2);tettoPioggia.gain.setTargetAtTime(1.14,t,.29);}
 dinamo.gain.setTargetAtTime(app.dataset.centraleAttiva==='true'?(app.dataset.selezione==='centrale'?1:.27):0,t,.28);
 if(ultimaScena!==scena&&attivo()&&ultimaScena){
   if(scena==='binocolo'||(scena==='torre'&&ultimaScena==='binocolo'))scatto(650,.055,.12);
   if(scena==='serrature')scatto(220,.11,.29);
 }
 ultimaScena=scena;
}
function scatto(hz,amp,dur){
 if(!attivo())return;
 for(const [delay,freq] of [[0,hz],[.078,hz*1.76]]){
   const t=ctx.currentTime+delay,src=ctx.createBufferSource(),g=ctx.createGain();
   src.buffer=rumore;src.connect(filt('bandpass',freq,3.8)).connect(g).connect(master);
   g.gain.setValueAtTime(amp,t);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.start(t);src.stop(t+dur);
 }
}
app.addEventListener('click',e=>{
 if(e.target.closest('[data-serratura]'))scatto(358,.15,.39);
},true);
function presenza(){
 if(!ctx)return;
 // Hiding the host iframe does not hide its document. Stop the context even
 // when the tab is still visible, with no deferred thunder after re-entry.
 master.gain.cancelScheduledValues(ctx.currentTime);
 if(!acceso||!r112FrameVisible()||app.dataset.presente==='false'||app.dataset.scena==='home'){
   master.gain.setValueAtTime(0,ctx.currentTime);
   for(const src of transitori){try{src.stop();}catch{}}
   transitori.clear();
   void ctx.suspend().catch(()=>{});
 }else{
   void ctx.resume().catch(()=>{});
   master.gain.setTargetAtTime(.46,ctx.currentTime,.08);panorama();
 }
}
const transitori=new Set();
function track(src){transitori.add(src);src.addEventListener('ended',()=>transitori.delete(src),{once:true});}

function applicaPreferenza(){
 acceso=soundAllowed();
 app.dataset.audio=String(acceso);
 if(ctx)presenza();
}
function primoTocco(){
 if(!soundAllowed()||!presente())return;
 try{if(!ctx)init();applicaPreferenza();}catch{}
}
document.addEventListener('click',primoTocco,true);
document.addEventListener('visibilitychange',applicaPreferenza);
window.addEventListener('storage',e=>{if(e.key===preference||!e.key)applicaPreferenza();});
applicaPreferenza();
app.addEventListener('fulmine:presenza',()=>{panorama();presenza();});
Object.defineProperty(window,'__eclissiR98Exterior',{value:Object.freeze({snapshot:()=>({outdoor:presente(),env:env?.gain.value??0,rain:pioggia?.gain.value??0,roof:tettoPioggia?.gain.value??0,wind:vento?.gain.value??0,state:ctx?.state||'uninitialized'})})});
window.addEventListener('pagehide',()=>{if(ctx)void ctx.suspend().catch(()=>{});});
window.addEventListener('pageshow',presenza);
function r112WatchFrame(isVisible,onChange){
 let observers=[],last;
 const clear=()=>{for(const o of observers)o.disconnect();observers=[];};
 const refresh=()=>{const now=isVisible();if(now!==last){last=now;onChange(now)}};
 const start=()=>{clear();last=isVisible();try{let w=window;while(w!==w.top){const f=w.frameElement;if(!f)break;const o=new w.parent.MutationObserver(refresh);for(let n=f;n;n=n.parentElement)o.observe(n,{attributes:true,attributeFilter:['hidden','inert','aria-hidden','data-away','class','style'],childList:true});observers.push(o);w=w.parent}}catch{}};
 window.addEventListener('pagehide',()=>{clear();last=false;onChange(false)});
 window.addEventListener('pageshow',()=>{start();onChange(last)});
 start();
}
r112WatchFrame(r112FrameVisible,shown=>{if(shown){presenza();panorama();}else if(ctx){const at=ctx.currentTime;for(const x of [master,env,pioggia,tettoPioggia,vento,acqua,fronde,dinamo])if(x){x.gain.cancelScheduledValues(0);x.gain.value=0;x.gain.setValueAtTime(0,at)}for(const src of transitori)try{src.stop()}catch{}transitori.clear();void ctx.suspend().catch(()=>{});}});
function tuono(id){
 if(app.dataset.r86Weather==='stabile')return; // R80 alone plays the sparse dry thunder; never raises rain gains.
 if(!attivo())return;
 const now=ctx.currentTime+.44+id*.20;
 // R80: thunder sample is handled once by the synced original-audio listener.
 vento.gain.setTargetAtTime(.38,now+.20,.37);
 vento.gain.setTargetAtTime(.30,now+2.5,1.05);
 pioggia.gain.setTargetAtTime(.025,now,.55);
 pioggia.gain.setTargetAtTime(.014,now+3,1.3);
}
const firme={
 centrale:[123.47,246.94,'triangle'],torre:[294,441,'sine'],hangar:[112,173,'triangle'],shop:[416,554,'sine'],serrature:[190,321,'triangle'],arena:[83,111,'sine'],recupero:[147,199,'triangle']
};
function nota(id,restauro=false){
 if(!attivo()||!firme[id])return;
 if(id==='centrale')scatto(restauro?170:270,.086,restauro?.48:.12);
 const [a,b,tipo]=firme[id], tones=restauro?[a,b,b*1.48]:[a,b];
 for(let i=0;i<tones.length;i++){
  const t=ctx.currentTime+i*.078, o=ctx.createOscillator(),g=ctx.createGain();
  o.type=tipo;o.frequency.value=tones[i];o.connect(g).connect(master);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(restauro?.125:.065,t+.025);
  g.gain.exponentialRampToValueAtTime(.001,t+(restauro?.34:.22));track(o);o.start(t);o.stop(t+.36);
 }
}
app.addEventListener('fulmine:meteo',e=>tuono(e.detail.variante));
app.addEventListener('fulmine:edificio',e=>{if(e.detail.restauro)nota(e.detail.edificio,true)});
})();
