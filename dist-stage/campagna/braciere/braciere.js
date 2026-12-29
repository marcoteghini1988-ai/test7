/* R84 regional physical contacts */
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
const key='eclissi.collaudo.fuoco.braciere.v1', title='Braciere delle Sette Fiamme', reduce=matchMedia('(prefers-reduced-motion: reduce)');
const guardians=[
 {name:'Aren',role:'Custode delle Braci',line:'Custodisco le prime due fiamme del braciere. Supera la mia prova e si placheranno.'},
 {name:'Calda',role:'Custode delle Fucine',line:'Le prime fiamme si sono placate. Le prossime sono affidate a me. Dimostra di saper dominare il calore.'},
 {name:'Teren',role:'Custode del Braciere',line:'Quattro fiamme si sono placate. Se superi anche la mia prova, il braciere svelerà ciò che custodisce.'}
];
const url=n=>new URL('arte/'+n+'.webp',media).href;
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
 const trial=()=>window.__eclissiStageStorage===true&&window.__eclissiProgressionTrial!==true;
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
  if(isPreview()){amount[flag]=true;window.EclissiRewardFx?.landmark(control,'img,svg',{preview:true});flash(label+' · prova visiva');return;}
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
 const firstOpen=read().size!==3;let won=new Set([0,1,2]),replay=false;
 let active=-1,phase=firstOpen?'hall':'secret',busy=false,closed=false,wait=0,dialogue=false,held=false,serial=0;
 const d=node('dialog','braciere-scene braciere-r172');d.id='braciere-della-soglia';d.setAttribute('aria-label',title);
 const world=node('div','braciere-world'),canvas=node('div','braciere-canvas'),hall=node('div','braciere-hall-r11 braciere-hall-r172');
 const base=img('braciere-fondo','r172-hall'),recess=img('braciere-recess-r172','r172-brazier-recess'),openDoor=img('braciere-open-r172','r172-brazier-open'),hatch=node('div','braciere-hatch-r172');const doorLeft=img('braciere-leaf-r172 braciere-leaf-left','r172-brazier-door-left'),doorRight=img('braciere-leaf-r172 braciere-leaf-right','r172-brazier-door-right');hatch.append(doorLeft,doorRight);
 const fire=node('div','braciere-fires-r172');fire.setAttribute('aria-hidden','true');
 const flames=Array.from({length:7},(_,i)=>{const f=img('braciere-fiamma-r172','r172-flame');f.dataset.i=i;f.setAttribute('aria-hidden','true');fire.append(f);return f;});
 const actors=[],frames=[];
 const poses=['idle','profile','front'];
 const preload=source=>{const a=new Image();a.decoding='async';a.src=source;return a.decode().then(()=>true,()=>false);};
 const artReady=[];
 guardians.forEach((g,i)=>{
  const a=btn('braciere-custode','Parla con '+g.name);a.dataset.i=i;
  const figure=img('braciere-figura','r172-custode-'+(i+1)+'-idle');figure.loading='eager';figure.dataset.r172Pose='idle';a.append(figure);actors.push(a);
  const uses=Object.fromEntries(poses.map(p=>[p,url('r172-custode-'+(i+1)+'-'+p)]));frames.push({figure,uses});for(const source of Object.values(uses))artReady.push(preload(source));
 });
 [base,recess,openDoor,doorLeft,doorRight,...flames].forEach(a=>artReady.push(preload(a.src)));
 let artPrepared=Promise.allSettled(artReady);
 const status=node('p','r170-landmark-status r172-a11y-status');status.setAttribute('role','status');
 hall.append(base,recess,openDoor,hatch,fire,...actors);canvas.append(hall);world.append(canvas);
 const top=node('header','braciere-top'),heading=node('h2','',title),retry=btn('braciere-btn braciere-replay-r11','Ripeti la sequenza nel collaudo','Riprova');
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,heading,retry);
 const dialogueBox=node('section','fa-speech braciere-vignetta');dialogueBox.setAttribute('aria-label','Incontro con il custode');
 const portrait=img('fa-speech-portrait braciere-ritratto','ritratto-1'),speech=node('div','fa-speech-copy braciere-testo');
 const speaker=node('h3'),role=node('small'),line=node('p','fa-quote');
 const challenge=btn('braciere-btn','Sfida il custode senza duello nel collaudo','Sfida'),dismiss=btn('braciere-btn braciere-alt','Chiudi dialogo','Chiudi');
 const opts=node('div','braciere-opzioni');opts.append(challenge,dismiss);speech.append(speaker,role,line,opts);dialogueBox.append(portrait,speech);
 d.append(world,top,dialogueBox,status);document.body.append(d);
 const pair=r170Pair({city:'fuoco',gemTitle:'Gemma Fuoco',clueTitle:'Indizio 8 · Terra',media,dialog:d,status,visible:()=>phase==='secret',ready:()=>phase==='secret'&&!busy&&!dialogue&&won.size===3,preview:()=>replay,fx:()=>fx.play('gem')});
 hall.append(pair.group);
 let hudObserver=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--braciere-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');hudObserver=new ResizeObserver(resize);hudObserver.observe(hdr);hudObserver.observe(frame);resize();}
 }catch{}
 const fx=audio();
 const delay=ms=>new Promise(resolve=>{wait=setTimeout(resolve,reduce.matches?25:ms);});
 function setPose(i,p){const f=frames[i];f.figure.src=f.uses[p];f.figure.dataset.r172Pose=p;actors[i].dataset.pose=p;}
 async function turn(i,front,token){
  await artPrepared;if(closed||token!==serial)return false;
  setPose(i,'profile');await delay(145);if(closed||token!==serial)return false;
  setPose(i,front?'front':'idle');await delay(145);return !closed&&token===serial;
 }
 function render(){
  d.dataset.fase=phase;d.dataset.vinti=String(won.size);d.dataset.incontro=busy?'movimento':dialogue?'dialogo':'libero';
  d.dataset.r172Hatch=phase==='hall'?'closed':phase==='approach'?'opening':'open';
  actors.forEach((a,i)=>{a.disabled=busy||dialogue||held||phase!=='hall'||won.has(i)||i!==won.size;a.dataset.active=String(i===won.size&&phase==='hall'&&!dialogue&&!busy);a.dataset.defeated=String(won.has(i));a.setAttribute('aria-label',guardians[i].name+(', custode del braciere'));});
  flames.forEach((f,i)=>{f.dataset.active=String(won.size<3&&i>=won.size*2);});
  retry.hidden=true;
  dialogueBox.hidden=!dialogue;pair.refresh();
 }
 async function talk(i){
  if(closed||busy||dialogue||won.has(i)||i!==won.size||phase!=='hall')return;
  active=i;busy=true;const token=++serial;render();
  if(!await turn(i,true,token))return;
  busy=false;dialogue=true;const g=guardians[i];speaker.textContent=g.name;role.textContent=g.role;line.textContent=g.line;portrait.src=url('ritratto-'+(i+1));render();challenge.focus({preventScroll:true});
 }
 actors.forEach((a,i)=>a.onclick=()=>{if(i===won.size)void talk(i)});
 dismiss.onclick=async()=>{if(!dialogue||active<0)return;const i=active,token=++serial;dialogue=false;busy=true;render();if(!await turn(i,false,token))return;active=-1;busy=false;render();actors[i].focus({preventScroll:true});};
 async function openHatch(token){
  if(closed||token!==serial||won.size!==3)return;
  phase='approach';render();
  window.__eclissiR82Local.play(d,'gate',reduce.matches?.12:1.75,.45);
  await delay(1550);if(closed||token!==serial)return;
  phase='secret';busy=false;render();pair.reveal();pair.focus();
 }
 challenge.onclick=async()=>{
  if(!dialogue||active!==won.size||won.has(active))return;
  const i=active,token=++serial;dialogue=false;busy=true;render();
  await delay(250);if(closed||token!==serial)return;
  won.add(i);window.__eclissiR82Local.play(d,'flame',reduce.matches?.12:1.3);if(!replay)persist(won);render();
  if(!await turn(i,false,token))return;
  active=-1;await delay(650);if(closed||token!==serial)return;
  if(won.size===3){await openHatch(token);return;}
  busy=false;render();actors[won.size].focus({preventScroll:true});
 };
 retry.onclick=()=>{if(busy||dialogue||held)return;serial++;replay=true;won=new Set();phase='hall';active=-1;for(let i=0;i<actors.length;i++)setPose(i,'idle');pair.resetPreview();render();actors[0].focus({preventScroll:true});};
 function close(){if(closed)return;closed=true;serial++;opened=false;clearTimeout(wait);hudObserver?.disconnect();fx.end();d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(dialogue)dismiss.click();else close();});
 d.showModal();render();if(firstOpen){busy=true;const token=++serial;artPrepared.then(async()=>{if(closed||token!==serial)return;await openHatch(token);if(!closed&&token===serial)persist(won);});}exit.focus({preventScroll:true});return true;
}
window.FuocoBraciere=Object.freeze({open});
})();

/* R80 reward hook */
