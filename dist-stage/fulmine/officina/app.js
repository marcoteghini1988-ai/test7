import {bay,fresh,view,act} from './state.js';
import supporto from './audio-supporto.js';
import madre from './audio-madre.js';
import stop from './audio-stop.js';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const hosted=params.get('incorporata')==='1'&&window.parent!==window;
const key='eclissi.officina.fulmine.collaudo.v1';
let s=fresh();try{const x=JSON.parse(localStorage.getItem(key));if(x&&bay[x.last]&&x.support&&x.mother&&Number.isFinite(x.balance))s=x}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}};
let current=s.last,inside=false,expanded=false,lastRender='',chosen={support:0,mother:0},noteTimer,resetUntil=0,origin,swipedAt=0;
function note(v){clearTimeout(noteTimer);$('notice').textContent=v;noteTimer=setTimeout(()=>$('notice').textContent='',2500)}
$('reset').onclick=()=>{if(Date.now()<resetUntil){s=fresh();current='support';chosen={support:0,mother:0};save();resetUntil=0;$('reset').textContent='Prova azzerata';return}resetUntil=Date.now()+3600;$('reset').textContent='Conferma azzeramento';setTimeout(()=>{$('reset').textContent='Azzera la prova'},3800)};
function place(k){if(!bay[k]||!inside||current===k)return;current=k;s.last=k;expanded=false;save();$('notice').textContent='';draw(true)}
function enter(){inside=true;expanded=false;$('town').hidden=true;$('inside').hidden=false;draw(true)}
function leave(){soundStop();if(hosted){window.parent.postMessage({type:'officina-fulmine:exit'},location.origin);return}inside=false;$('inside').hidden=true;$('town').hidden=false;$('notice').textContent='';$('enter').focus({preventScroll:true})}
$('enter').onclick=$('building').onclick=()=>{enter();soundStartGesture();};$('exit').onclick=leave;
$('supportTab').onclick=()=>place('support');$('motherTab').onclick=()=>place('mother');
for(const k of Object.keys(bay))$(k+'Machine').onclick=()=>{if(k!==current||Date.now()-swipedAt<220)return;expanded=!expanded;draw(true)};
function button(label,action){
 const el=document.createElement('button');el.className='jade-key';el.textContent=label;
 el.onclick=()=>{if(action==='leave'){leave();return}const m=act(s,current,action,Date.now(),chosen[current]);if(m){if(action==='start')soundStartGesture();save();expanded=action!=='collect'&&action!=='remove';draw(true);note(m)}};
 return el;
}
function draw(force=false){
 if(!inside)return;const now=Date.now(),cfg=bay[current],b=s[current],p=view(s,current,now),sig=current+':'+p+':'+expanded;
 if(force||lastRender!==sig){lastRender=sig;
 $('track').style.setProperty('--position',current==='support'?'0%':'-100%');
 $('supportTab').hidden=current==='support';$('motherTab').hidden=current==='mother';
 $('bayLabel').textContent='Officina Fulmine · '+cfg.title;$('balance').textContent=s.balance+' crediti di prova';
 for(const k of Object.keys(bay)){
  const state=view(s,k,now),cell=$(k+'Cell'),m=$(k+'Machine'),empty=state==='empty';
  cell.setAttribute('aria-hidden',String(k!==current));cell.inert=k!==current;m.tabIndex=k===current?0:-1;m.dataset.empty=String(empty);m.dataset.wide=String(k==='mother'&&!empty);if(state==='working'&&cell.dataset.energized!=='true'){
   const job=s[k],elapsed=Math.max(0,now-job.due+bay[k].jobs[job.job].seconds*1000)/1000;
   cell.style.setProperty('--fulmine-offset',(-elapsed%3.2).toFixed(3)+'s');
  }
  cell.dataset.energized=String(state==='working');m.dataset.cellWorking=String(state==='working');m.setAttribute('aria-expanded',String(k===current&&expanded));
  m.setAttribute('aria-label',empty?'Usa la postazione '+bay[k].title:bay[k].name+' sulla piattaforma');m.querySelector('span').hidden=!empty;m.querySelector('img').hidden=empty;
 }
 $('name').textContent=p==='empty'?'Postazione libera':cfg.name;
 const c=$('controls');c.replaceChildren();$('progress').hidden=p!=='working';$('description').textContent='';
 if(p==='empty'&&expanded){$('description').textContent='Scegli la macchina da lasciare.';c.append(button('Posiziona '+cfg.name,'deposit'))}
 if(p==='docked'&&expanded){
  const sel=document.createElement('select');sel.setAttribute('aria-label','Scegli il lavoro');
  cfg.jobs.forEach((j,i)=>{const a=document.createElement('option');a.value=i;a.textContent=j.label;sel.append(a)});sel.value=chosen[current];
  const go=button('Avvia','start');const update=()=>{const j=cfg.jobs[chosen[current]];$('description').textContent=j.cost+' crediti · '+j.seconds+' s di prova'+(s.balance<j.cost?' · crediti insufficienti':'');go.disabled=s.balance<j.cost};sel.onchange=()=>{chosen[current]=Number(sel.value);update()};update();c.append(sel,go,button('Riprendi','remove'));
 }
 if(p==='working'&&expanded)c.append(button('Esci e torna dopo','leave'));
 if(p==='ready'){$('description').textContent='Pronta per il ritiro';if(expanded)c.append(button('Ritira '+cfg.name,'collect'))}
 }
 if(p==='working'){const j=cfg.jobs[b.job],ms=Math.max(0,b.due-now);$('description').textContent=j.label+' · '+Math.ceil(ms/1000)+' s';$('progress').value=1-ms/(j.seconds*1000)}
 soundSync(now);
}
const stage=$('stage');
stage.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||e.target.closest('.bay-arrow'))return;origin={id:e.pointerId,x:e.clientX,y:e.clientY};});
stage.addEventListener('pointermove',e=>{if(!origin||origin.id!==e.pointerId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)*1.2)stage.setPointerCapture(e.pointerId)});
stage.addEventListener('pointerup',e=>{if(!origin||origin.id!==e.pointerId)return;const dx=e.clientX-origin.x,dy=e.clientY-origin.y;origin=null;if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy)*1.2){swipedAt=Date.now();place(dx<0?'mother':'support')}});
stage.addEventListener('pointercancel',()=>origin=null);stage.addEventListener('dragstart',e=>e.preventDefault());
addEventListener('keydown',e=>{if(!inside||e.target instanceof HTMLSelectElement)return;if(e.key==='ArrowRight')place('mother');if(e.key==='ArrowLeft')place('support');if(e.key==='Escape')leave()});
const SOUND_WAV={supporto,madre,stop};
const soundCycle=3.2;
const speaker=$('sound-toggle');
let soundMuted=false, soundContext=null, soundTrack=null, soundWantsGesture=false;
const soundBuffers={};
function soundButton(){
 const label=soundMuted?'Audio disattivato':soundWantsGesture?'Attiva audio':'Audio attivo';
 speaker.setAttribute('aria-pressed',String(!soundMuted&&!soundWantsGesture));speaker.setAttribute('aria-label',label);
 speaker.title=label;speaker.classList.toggle('muted',soundMuted||soundWantsGesture);
}
function soundBuffer(k){
 if(soundBuffers[k])return soundBuffers[k];
 const wav=atob(SOUND_WAV[k]), data=wav.length-44, b=soundContext.createBuffer(1,data/2,24000), channel=b.getChannelData(0);
 for(let i=0;i<channel.length;i++){const n=wav.charCodeAt(44+i*2)|(wav.charCodeAt(45+i*2)<<8);channel[i]=((n&32768)?n-65536:n)/32768;}
 return soundBuffers[k]=b;
}
function soundPlay(id,loop,offset=0){
 const ac=soundContext,t=ac.currentTime, src=ac.createBufferSource(), gain=ac.createGain();
 src.buffer=soundBuffer(id);src.loop=loop;gain.gain.setValueAtTime(0,t);
 gain.gain.linearRampToValueAtTime(loop ? .73 : .45,t+.07);
 src.connect(gain);gain.connect(ac.destination);src.onended=()=>{src.disconnect();gain.disconnect()};
 src.start(t,offset);
 return {src,gain};
}
function soundStop(finished=false){
 if(!soundTrack)return;
 const {src,gain}=soundTrack,t=soundContext.currentTime;soundTrack=null;
 if(soundContext.state==='running'){
  if(gain.gain.cancelAndHoldAtTime)gain.gain.cancelAndHoldAtTime(t);
  else {gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);}
  gain.gain.linearRampToValueAtTime(0,t+.09);
  try{src.stop(t+.10)}catch{}
  if(finished&&!soundMuted&&!document.hidden)try{soundPlay('stop',false)}catch{}
 }else try{src.stop()}catch{}
}
function soundStartGesture(){
 if(soundMuted)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC){soundMuted=true;soundButton();return;}
  soundContext ||= new AC();
  if(soundContext.state!=='running')soundContext.resume().then(()=>{soundWantsGesture=false;soundButton();soundSync()}).catch(()=>{soundWantsGesture=true;soundButton()});
  else {soundWantsGesture=false;soundButton();soundSync()}
 }catch{soundWantsGesture=true;soundButton()}
}
function soundSync(now=Date.now()){
 const job=s[current], active=inside&&!document.hidden&&!soundMuted, p=view(s,current,now);
 $('inside').dataset.r83NativeWorking=String(p==='working');
 if(soundTrack&&(!active||p!=='working'||soundTrack.id!==current||soundTrack.due!==job.due))soundStop(active&&soundTrack.id===current&&p==='ready');
 if(active&&p==='working'&&soundContext?.state==='running'&&!soundTrack){
  const elapsed=Math.max(0,now-job.due+bay[current].jobs[job.job].seconds*1000)/1000;
  try{soundTrack={...soundPlay(current==='mother'?'madre':'supporto',true,elapsed%soundCycle),id:current,due:job.due}}catch{}
 }
}
speaker.onclick=()=>{
 if(soundWantsGesture){soundMuted=false;soundStartGesture();soundSync();return;}
 soundMuted=!soundMuted;soundButton();if(soundMuted)soundStop();else soundStartGesture();
};
soundButton();
addEventListener('pagehide',()=>soundStop());

if(hosted||params.get('prova')==='1')enter();
setInterval(draw,200);document.addEventListener('visibilitychange',()=>{if(document.hidden)soundStop();draw(true);soundSync();});
