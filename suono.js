/* Synthesized local audio. No files are fetched and nothing plays before a tap. */
(() => {
'use strict';
const app=document.querySelector('#app'), tasto=document.querySelector('#audio');
const Audio=window.AudioContext||window.webkitAudioContext;
if(!Audio){tasto.hidden=true;return;}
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
 new MutationObserver(panorama).observe(app,{attributes:true,attributeFilter:['data-scena']});
}
function panorama(){
 if(!ctx)return;
 const t=ctx.currentTime, fuori=['citta','binocolo'].includes(app.dataset.scena);
 env.gain.setTargetAtTime(fuori?.82:.27,t,.17);
}
function attivo(){
 if(!ctx||!acceso||document.hidden)return false;
 return ctx.state==='running';
}
async function toggle(){
 try{
   if(!ctx)init();
   if(!acceso)await ctx.resume();
   acceso=!acceso; const t=ctx.currentTime;
   master.gain.setTargetAtTime(acceso?.46:0,t,.08);panorama();
   tasto.setAttribute('aria-pressed',String(acceso));
   tasto.title=acceso?'Disattiva suoni':'Attiva suoni';tasto.querySelector('span').textContent=acceso?'Audio sì':'Audio no';
   app.dataset.audio=String(acceso);
 }catch{tasto.title='Audio non disponibile in questo browser';}
}
tasto.addEventListener('click',toggle);
document.addEventListener('visibilitychange',()=>{
 if(!ctx||!acceso)return;
 if(document.hidden){master.gain.setTargetAtTime(0,ctx.currentTime,.05);}
 else {void ctx.resume().catch(()=>{});master.gain.setTargetAtTime(.46,ctx.currentTime,.1);}
});
function tuono(id){
 if(!attivo())return;
 const now=ctx.currentTime+.52+id*.20;
 for(const [low,high,attack,tail,peak] of [[47,230,.16,3.8,.72],[180,690,.035,1.3,.17]]){
   const src=ctx.createBufferSource(), hi=filt('highpass',low),lo=filt('lowpass',high),vol=ctx.createGain();
   src.buffer=detriti;lo.frequency.setValueAtTime(high,now);lo.frequency.exponentialRampToValueAtTime(low*1.12,now+tail);
   src.connect(hi).connect(lo).connect(vol).connect(master);
   vol.gain.setValueAtTime(.001,now);vol.gain.exponentialRampToValueAtTime(peak,now+attack);
   vol.gain.exponentialRampToValueAtTime(.001,now+tail);
   src.start(now);src.stop(now+tail+.05);
 }
 vento.gain.setTargetAtTime(.38,now+.20,.37);
 vento.gain.setTargetAtTime(.30,now+2.5,1.05);
 pioggia.gain.setTargetAtTime(.025,now,.55);
 pioggia.gain.setTargetAtTime(.014,now+3,1.3);
}
const firme={
 torre:[294,441,'sine'],hangar:[112,173,'triangle'],shop:[416,554,'sine'],serrature:[190,321,'triangle'],arena:[83,111,'sine'],recupero:[147,199,'triangle']
};
function nota(id,restauro=false){
 if(!attivo()||!firme[id])return;
 const [a,b,tipo]=firme[id], tones=restauro?[a,b,b*1.48]:[a,b];
 for(let i=0;i<tones.length;i++){
  const t=ctx.currentTime+i*.078, o=ctx.createOscillator(),g=ctx.createGain();
  o.type=tipo;o.frequency.value=tones[i];o.connect(g).connect(master);
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(restauro?.125:.065,t+.025);
  g.gain.exponentialRampToValueAtTime(.001,t+(restauro?.34:.22));o.start(t);o.stop(t+.36);
 }
}
app.addEventListener('fulmine:meteo',e=>tuono(e.detail.variante));
app.addEventListener('fulmine:edificio',e=>nota(e.detail.edificio,e.detail.restauro));
})();
