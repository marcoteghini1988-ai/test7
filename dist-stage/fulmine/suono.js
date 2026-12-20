/* Synthesized local audio. No files are fetched and nothing plays before a tap. */
(() => {
'use strict';
const app=document.querySelector('#app'), tasto=document.querySelector('#audio');
const Audio=window.AudioContext||window.webkitAudioContext;
if(tasto)tasto.hidden=true;
if(!Audio)return;
const preference='eclissi_muted_sfx';
const soundAllowed=()=>{try{return localStorage.getItem(preference)!=='true';}catch{return false;}};
let ctx,master,env,vento,acqua,fronde,pioggia,rumore,detriti,acceso=false;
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
 vento=loop(52,440,.30,env,detriti);
 acqua=loop(290,2800,.073,env,rumore);
 fronde=loop(1200,4700,.017,env,rumore);
 pioggia=loop(2450,7200,.014,env,rumore);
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
 loop(390,5300,1.14,env,bed);
 new MutationObserver(panorama).observe(app,{attributes:true,attributeFilter:['data-scena','data-centrale-attiva','data-selezione','data-dialoghi','data-mercato-aperto']});
}
let dinamo,ultimaScena;
const presente=()=>!app.hasAttribute('data-mercato-aperto')&&app.dataset.salaFrammento!=='aperta'&&app.dataset.centraleInterno!=='aperto'&&app.dataset.torreInterno!=='aperto'&&app.dataset.arenaInterno!=='aperto'&&app.dataset.decisioniInterno!=='aperto'&&app.dataset.presente!=='false'&&!document.hidden&&app.dataset.scena!=='home';
const attivo=()=>ctx&&acceso&&soundAllowed()&&presente()&&ctx.state==='running';
function panorama(){
 if(!ctx)return;
 const t=ctx.currentTime, scena=app.dataset.scena;
 env.gain.setTargetAtTime(app.dataset.dialoghi==='dopo'||!presente()?0:scena==='citta'?.82:scena==='binocolo'?.57:scena==='torre'?.43:.22,t,.58);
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
 if(!acceso||!presente()){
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
app.addEventListener('fulmine:presenza',presenza);
window.addEventListener('pagehide',()=>{if(ctx)void ctx.suspend().catch(()=>{});});
window.addEventListener('pageshow',presenza);
function tuono(id){
 if(app.dataset.dialoghi==='dopo')return;
 if(!attivo())return;
 const now=ctx.currentTime+.44+id*.20;
 const energy=(1-id*.115)*(.88+Math.random()*.22);
 for(const [low,high,attack,tail,peak,lag] of [
   [47,252,.14,3.8,.74,0],[180,810,.031,1.2,.19,0],
   [86,346,.19,2.1,.36,.33+Math.random()*.29],[57,210,.34,2.66,.25,1.17+Math.random()*.29]
 ]){
   const start=now+lag;
   const src=ctx.createBufferSource(), hi=filt('highpass',low),lo=filt('lowpass',high),vol=ctx.createGain();
   src.buffer=detriti;lo.frequency.setValueAtTime(high,start);lo.frequency.exponentialRampToValueAtTime(low*1.12,start+tail);
   src.connect(hi).connect(lo).connect(vol).connect(master);
   vol.gain.setValueAtTime(.001,start);vol.gain.exponentialRampToValueAtTime(peak*energy,start+attack);
   vol.gain.exponentialRampToValueAtTime(.001,start+tail);
   track(src);src.start(start,Math.random()*.84);src.stop(start+tail+.05);
 }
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
app.addEventListener('fulmine:edificio',e=>nota(e.detail.edificio,e.detail.restauro));
})();
