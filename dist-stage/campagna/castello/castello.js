/* R82-local original physical foley, no external recordings or music. */
;(()=>{'use strict';if(window.__eclissiR82Local)return;
const profiles={glass:[.85,[1760,2471,3150],.25,4,0],mirror:[1,[1140,2130,3410],.21,6,0],splash:[2.17,[95,205],.75,7,0],trolley:[2.65,[71,286,515],.43,12,1],hoist:[4.1,[47,123,296],.38,15,1],ice:[2.55,[650,1270,2530],.52,8,2],canopy:[4.9,[88,205],.65,5,0],gravity:[3.6,[45,67,133],.23,4,1],copper:[3.6,[107,374,813],.32,12,2],rock:[3.6,[42,117,239],.65,8,2],shadow:[.76,[52,163],.46,3,0],gate:[1.8,[75,159,426],.53,6,2],magnet:[6.2,[48,210,585],.31,13,1],flame:[1.3,[82,211],.67,9,0],pendulum:[3.5,[38,91,170],.25,5,1],cable:[9.2,[73,150,313],.31,20,1],elevator:[8.95,[42,111,225],.34,18,1],well:[7.6,[57,132,260],.52,18,1],stairs:[5.1,[100,185,305],.67,11,2],lock:[.48,[480,838,1591],.22,3,2],chain:[.82,[186,523,992],.37,7,2],brake:[.45,[68,192,460],.29,3,2]};
let ac,bus,lim,gesture=false;const cache=new Map(),active=new Map(),counts={started:0,stopped:0,muted:0};const enabled=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}};
const visible=d=>!!d&&d.isConnected&&d.open&&!d.hidden&&!document.hidden&&(!document.querySelector('#app')||document.querySelector('#app').dataset.presente!=='false');
function init(){if(!gesture||!enabled())return false;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;if(!ac){ac=new AC();bus=ac.createGain();bus.gain.value=.46;lim=ac.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=6;lim.ratio.value=5;bus.connect(lim).connect(ac.destination);}if(ac.state==='suspended')void ac.resume().catch(()=>{});return true;}catch{return false;}}
function buffer(name,len){let profile=profiles[name];if(!profile)return null;const [def,hz,mix,nominalHits,mode]=profile;len=Math.max(.12,Math.min(10,Number(len)||def));const hits=name==='stairs'?Math.max(1,Math.round(len*2.15)):nominalHits;let key=name+':'+len;if(cache.has(key))return cache.get(key);let rate=22050,N=Math.floor(rate*len),buf=ac.createBuffer(1,N,rate),a=buf.getChannelData(0),seed=Array.from(name).reduce((s,c)=>(s*31+c.charCodeAt(0))>>>0,7234),low=0,mid=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1;},tau=Math.PI*2;
 for(let i=0;i<N;i++){const t=i/rate,q=t/len,white=rand();low=.978*low+.022*white;mid=.78*mid+.22*white;
 const phase=t*hits/len,fract=phase-Math.floor(phase),impact=Math.exp(-fract*(mode===2?23:9))*(1-Math.exp(-fract*75));let resonance=0;
 for(let j=0;j<hz.length;j++){let shift=mode===1?1+.045*Math.sin(tau*(1.1+j*.2)*q):1;resonance+=Math.sin(tau*hz[j]*t*shift+j*.7)/(j+2);}
 const texture=name==='ice'||name==='glass'||name==='mirror'?white-mid:name==='flame'||name==='splash'?mid*.85+white*.15:low*1.6+mid*.64;
 const env=Math.min(1,t/.045)*Math.min(1,(len-t)/Math.min(.26,len*.24));let move=mode===0?.34+.66*Math.sin(Math.PI*q)**2:mode===1?.37+.50*Math.sin(Math.PI*q)**2:.1+.9*impact;if(name==='stairs')move=impact;
 a[i]=Math.max(-.8,Math.min(.8,env*(mix*texture*move+(1-mix)*resonance*move*(mode===2?impact:.30))*.75));}
 cache.set(key,buf);if(cache.size>60)cache.delete(cache.keys().next().value);return buf;
}
function stop(d,name){for(const [n,o] of [...active])if(o.d===d&&(!name||o.name===name)){active.delete(n);try{n.stop();}catch{}counts.stopped++;}}
function sweep(){for(const [n,o] of [...active])if(!visible(o.d)||!enabled()){active.delete(n);try{n.stop();}catch{}counts.stopped++;}}
function play(d,name,len,vol=.72){if(!visible(d)||!enabled()||!init()||!profiles[name]){counts.muted++;return false;}stop(d,name);const b=buffer(name,len);if(!b)return false;const n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=Math.min(.85,Math.max(0,vol));n.connect(g).connect(bus);active.set(n,{d,name});n.onended=()=>active.delete(n);n.start();counts.started++;return true;}
function activate(){gesture=true;init();}
window.__eclissiR82Local=Object.freeze({play,stop,snapshot:()=>({...counts,active:[...active.values()].map(o=>o.name)})});
document.addEventListener('pointerdown',activate,true);document.addEventListener('keydown',activate,true);document.addEventListener('visibilitychange',sweep);window.addEventListener('storage',sweep);window.addEventListener('pagehide',()=>{for(const o of [...active.values()])stop(o.d);try{ac?.suspend()}catch{}});
new MutationObserver(sweep).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','data-presente']});
})();

(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src), root=document.querySelector('#app');
const key='eclissi.collaudo.ombra.castello.v1', title='Castello della Soglia', reduce=matchMedia('(prefers-reduced-motion: reduce)');
const guardians=[
 {name:'Marek',role:'Custode dell’Archivio',line:'Queste ombre conservano ciò che la luce ha dimenticato. Se vuoi oltrepassare la soglia, dovrai prima superarmi.'},
 {name:'Vesper',role:'Custode del Sigillo',line:'La pietra non è la vera barriera. È il patto che custodiamo da generazioni. Dimostrami di essere degno di spezzarlo.'},
 {name:'Edran',role:'Custode della Soglia',line:'Tre ombre, un solo segreto. Quando l’ultima svanirà, la sala rivelerà ciò che custodiamo.'}
];
const url=n=>new URL('arte/'+(/^(?:custode|ritratto)-[1-3]$/.test(n)?'r158-':'')+n+'.webp',media).href;
const node=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt)a.textContent=txt;return a;};
const btn=(cls,label,txt)=>{const a=node('button',cls,txt);a.type='button';a.setAttribute('aria-label',label);return a;};
const img=(cls,name)=>Object.assign(node('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
function read(){try{const a=JSON.parse(localStorage.getItem(key))?.won;return new Set(Array.isArray(a)?a.filter(i=>Number.isInteger(i)&&i>=0&&i<3):[]);}catch{return new Set();}}
function persist(won){try{localStorage.setItem(key,JSON.stringify({won:[...won]}));}catch{}}
function audio(){
 let ctx; const allowed=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true'&&!document.hidden;}catch{return false;}};
 return {play(type){if(!allowed())return;try{
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  ctx??=new Audio();void ctx.resume().catch(()=>{});
  const t=ctx.currentTime, duration=type==='wall'?1.65:type==='gem'?.72:.48;
  const gain=ctx.createGain(),o=ctx.createOscillator(),o2=ctx.createOscillator();
  gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.045,t+.07);gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.type='sine';o2.type='triangle';o.frequency.setValueAtTime(type==='gem'?440:72,t);o.frequency.exponentialRampToValueAtTime(type==='gem'?660:38,t+duration);
  o2.frequency.setValueAtTime(type==='gem'?550:96,t);o2.frequency.exponentialRampToValueAtTime(type==='gem'?880:52,t+duration);
  o.connect(gain);o2.connect(gain);gain.connect(ctx.destination);o.start();o2.start();o.stop(t+duration);o2.stop(t+duration);
 }catch{}},end(){if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});}};
}
/* R170 physical landmark rewards: independent real object hit targets, official per-part ledger and native inventory flight. */
function r170Pair({city,gemTitle,clueTitle,media,dialog,status,visible,ready,preview,fx,legacyClass='',review=false}){
 const trial=()=>false;
 const make=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
 const group=make('div','r170-landmark-pair '+legacyClass);group.setAttribute('aria-label',gemTitle+' e indizio');
 const amount={gem:false,clue:false};
 const gem=make('img','r170-landmark-item r170-gem-item');Object.assign(gem,{src:new URL('../../r127-gems/'+city+'.webp',media).href,alt:gemTitle,decoding:'async',draggable:false});
 const title=window.EclissiAnelloCripta?.rewards?.[city]?.clue?.title||clueTitle;
 const clue=window.EclissiAnelloCripta?.clueImage(city,'r170-landmark-item r170-clue-item');if(!clue)throw Error('Indizio ufficiale non disponibile: '+city);clue.setAttribute('aria-label',title);clue.alt=title;clue.draggable=false;
 const button=(kind,item,label)=>{const a=make('button','r170-landmark-reward r170-'+kind);a.type='button';a.dataset.reward=kind;a.setAttribute('aria-label','Raccogli '+label);a.append(item);return a;};
 const gemButton=button('fragment',gem,gemTitle),clueButton=button('clue',clue,title);group.append(gemButton,clueButton);
 const repeat=make('button','jade-key r170-landmark-review');repeat.type='button';repeat.textContent='Rivedi premi';repeat.setAttribute('aria-label','Rivedi la comparsa di gemma e indizio senza duplicare i premi');repeat.hidden=true;if(review)dialog.append(repeat);
 let localPreview=false,note='',noteId=0;
 const actual=()=>{const s=window.EclissiAnelloCripta?.read?.();return {gem:s?.fragments?.[city]===true,clue:s?.clues?.['anello-indizio-'+city]===true};};
 const isPreview=()=>localPreview||!!preview?.();
 const got=()=>isPreview()?amount:actual();
 function refresh(){
  const show=!!visible(),can=!!ready(),g=got(),real=actual(),both=g.gem&&g.clue;
  group.hidden=!show;gemButton.hidden=!show||g.gem;clueButton.hidden=!show||g.clue;
  gemButton.disabled=!can||gemButton.hidden;clueButton.disabled=!can||clueButton.hidden;
  dialog.dataset.r170Preview=String(isPreview());dialog.dataset.r170Reward=can?(both?'collected':'available'):'waiting';
  if(status){status.hidden=!can;status.textContent=note||(isPreview()?(both?'Prova completata · nessun premio duplicato.':g.gem?'Prova visiva · tocca l’indizio.':g.clue?'Prova visiva · tocca la gemma.':'Prova visiva · tocca i reperti.'):both?gemTitle+' e indizio raccolti.':g.gem?'Tocca l’indizio.':g.clue?'Tocca la gemma.':'Tocca la gemma e l’indizio.');}
  repeat.hidden=!(review&&trial()&&can&&real.gem&&real.clue&&both);
 }
 function flash(label){note=label;const n=++noteId;refresh();setTimeout(()=>{if(dialog.isConnected&&n===noteId){note='';refresh();}},1750);}
 function collect(kind){
  const isGem=kind==='fragment',flag=isGem?'gem':'clue',item=isGem?gem:clue,control=isGem?gemButton:clueButton,label=isGem?gemTitle:title;
  if(!dialog.isConnected||!ready()||got()[flag]||control.hidden||control.disabled)return;control.disabled=true;
  if(isPreview()){amount[flag]=true;window.EclissiRewardFx?.landmark(control,'img,svg',{preview:false});flash(label+' · prova visiva');return;}
  const receipt=window.EclissiAnelloCripta?.collectPart(city,kind);
  if(!receipt?.ok){control.disabled=false;flash('Non è stato possibile salvare. Riprova.');return;}
  if(receipt.first&&!window.EclissiRewardFx?.pickup(item,'inventory'))fx?.();
  flash(label+' · nella valigetta');
 }
 gemButton.onclick=()=>collect('fragment');clueButton.onclick=()=>collect('clue');
 function resetPreview(){amount.gem=amount.clue=false;note='';noteId++;refresh();}
 function reveal(){const g=got(),count=Number(!g.gem)+Number(!g.clue);if(!count)return;delete group.dataset.r170Reveal;void group.offsetWidth;group.dataset.r170Reveal='true';window.EclissiRewardFx?.play('reveal',{count});}
 repeat.onclick=()=>{const real=actual(),g=got();if(!trial()||!ready()||!real.gem||!real.clue||!g.gem||!g.clue)return;localPreview=true;resetPreview();reveal();focus();};
 function focus(){(!gemButton.hidden?gemButton:!clueButton.hidden?clueButton:repeat.hidden?null:repeat)?.focus({preventScroll:true});}
 return {group,refresh,resetPreview,reveal,focus};
}
let opened=false;
function open({onClose}={}){
 if(opened||!root)return false;opened=true;
 const won=new Set([0,1,2]);const firstOpen=read().size!==3;
 let active=-1,phase='hall',busy=false,closed=false,wait=0,dialogue=false,held=false;
 const d=node('dialog','castello-scene');d.id='castello-della-soglia';d.setAttribute('aria-label',title);
 const world=node('div','castello-world'),canvas=node('div','castello-canvas'), base=img('castello-fondo','sala'), secret=img('castello-fondo castello-segreta','r170-segreta-vuota');secret.fetchPriority='high';const secretReady=secret.decode().then(()=>true).catch(()=>false);
 const gate=node('div','castello-porta');gate.append(node('div','castello-porta-interno'),node('div','castello-anta sinistra'),node('div','castello-anta destra'));
 const statues=[],actors=[];
 guardians.forEach((g,i)=>{
  // The statue is already part of the painted architecture; its hit area draws nothing.
  const s=btn('castello-statua','Esamina la statua '+(i+1));s.dataset.i=i;statues.push(s);
  // One continuous character silhouette, materialising only after emerging from the stone.
  const a=btn('castello-custode','Parla con '+g.name);a.dataset.i=i;
  a.append(img('castello-silhouette','custode-'+(i+1)),img('castello-figura',reduce.matches?'custode-'+(i+1):'r163-custode-'+(i+1)+'-motion'));actors.push(a);
 });
 const entry=btn('castello-varco','Entra nella sala segreta');
 const status=node('p','r170-landmark-status');status.setAttribute('role','status');
 canvas.append(base,gate,...statues,...actors,entry,secret);world.append(canvas);
 const top=node('header','castello-top'),heading=node('h2','',title);
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,heading);
 const dialogueBox=node('section','fa-speech castello-vignetta');dialogueBox.setAttribute('aria-label','Incontro con il custode');
 const portrait=img('fa-speech-portrait castello-ritratto','ritratto-1'), speech=node('div','fa-speech-copy castello-testo');
 const speaker=node('h3'),role=node('small'),line=node('p','fa-quote');
 const challenge=btn('castello-btn','Sfida il custode senza duello nel collaudo','Sfida'),dismiss=btn('castello-btn castello-alt','Chiudi dialogo','Chiudi');
 const opts=node('div','castello-opzioni');opts.append(challenge,dismiss);speech.append(speaker,role,line,opts);dialogueBox.append(portrait,speech);
 d.append(world,top,dialogueBox,status);document.body.append(d);
 const pair=r170Pair({city:'ombra',gemTitle:'Gemma Ombra',clueTitle:'Indizio 4 · Metallo',media,dialog:d,status,visible:()=>phase==='secret'&&!busy,ready:()=>phase==='secret'&&!busy&&!dialogue&&won.size===3,fx:()=>fx.play('gem'),review:true});
 canvas.append(pair.group);
 let hudObserver=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--castello-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudObserver=new ResizeObserver(resize);hudObserver.observe(hdr);hudObserver.observe(frame);resize();}
 }catch{}
 const fx=audio();
 function render(){
  d.dataset.fase=phase;d.dataset.vinti=String(won.size);d.dataset.incontro=busy?'movimento':dialogue?'dialogo':'libero';
  base.hidden=phase==='secret';secret.hidden=phase!=='secret';gate.hidden=phase==='secret'||won.size!==3;
  gate.classList.toggle('aperta',won.size===3&&!busy);
  statues.forEach((s,i)=>{s.hidden=phase!=='hall'||won.has(i)||active===i;s.disabled=busy||dialogue||held;});
  actors.forEach((a,i)=>{a.hidden=phase!=='hall'||won.has(i)||active!==i;a.disabled=busy||dialogue;}); 
  entry.hidden=phase!=='hall'||won.size!==3||busy;
  dialogueBox.hidden=!dialogue;pair.refresh();
 }
 function talk(i){
  if(closed||busy||dialogue||won.has(i)||phase!=='hall')return;
  active=i;dialogue=true;const g=guardians[i];speaker.textContent=g.name;role.textContent=g.role;line.textContent=g.line;portrait.src=url('ritratto-'+(i+1));render();challenge.focus({preventScroll:true});
 }
 statues.forEach((s,i)=>s.onclick=()=>{if(busy||dialogue||won.has(i)||phase!=='hall')return;
  active=i;busy=true;const actor=actors[i];actor.classList.remove('svanisce','comparsa');
  actor.classList.add('comparsa');window.__eclissiR82Local.play(d,"shadow",reduce.matches?.12:1.75);render();
  wait=setTimeout(()=>{if(closed)return;busy=false;actor.classList.remove('comparsa');talk(i);},reduce.matches?55:2300);
 });
 actors.forEach((a,i)=>a.onclick=()=>talk(i));
 dismiss.onclick=()=>{dialogue=false;active=-1;render();};
 challenge.onclick=()=>{if(!dialogue||active<0||won.has(active))return;const i=active;dialogue=false;busy=true;window.__eclissiR82Local.play(d,"shadow",reduce.matches?.12:.65);actors[i].classList.remove('comparsa');actors[i].classList.add('svanisce');render();
  wait=setTimeout(()=>{if(closed)return;won.add(i);persist(won);active=-1;busy=won.size===3;render();
    if(won.size===3){window.__eclissiR82Local.play(d,"gate",reduce.matches?.12:1.8);requestAnimationFrame(()=>{if(closed)return;gate.classList.add('apertura');wait=setTimeout(()=>{if(closed)return;busy=false;render();entry.focus({preventScroll:true});},reduce.matches?60:1800);});}
  },reduce.matches?65:740);
 };
 entry.onclick=async()=>{if(won.size!==3||busy)return;busy=true;render();
  const ok=await secretReady||await secret.decode().then(()=>true).catch(()=>false);if(closed)return;
  if(!ok||!secret.naturalWidth){busy=false;render();status.hidden=false;status.textContent='La sala segreta non è pronta. Riprova.';return;}
  phase='secret';render();
  // Wait for the actual composited room animation, not an assumed timer:
  // a slow phone/CI GPU may start CSS animations a frame later.
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));if(closed)return;
  const transition=secret.getAnimations().filter(a=>a.animationName==='castello-room');
  await Promise.all(transition.map(a=>a.finished.catch(()=>{})));if(closed)return;
  busy=false;render();pair.reveal();pair.focus();
 };
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);hudObserver?.disconnect();fx.end();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(dialogue)dismiss.click();else close();});
 d.showModal();if(firstOpen){busy=true;render();base.decode().then(()=>{if(closed)return;window.__eclissiR82Local.play(d,'gate',reduce.matches?.12:1.8);gate.classList.add('apertura');wait=setTimeout(()=>{if(closed)return;busy=false;persist(won);render();entry.focus({preventScroll:true});},reduce.matches?60:1800);}).catch(()=>{if(!closed){busy=false;render();}});}else render();exit.focus({preventScroll:true});return true;
}
window.CastelloSoglia=Object.freeze({open});
})();

/* R80 reward hook */
