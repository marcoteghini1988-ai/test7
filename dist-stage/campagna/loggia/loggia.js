(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const key='eclissi.campagna.chiave-cripta.v1';
const elements=Object.freeze(['fulmine','fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
// A clue can be earned and tracked before its final narrative and visual are authored.
const rewards=Object.freeze({
 ghiaccio:Object.freeze({fragment:'Gemma Ghiaccio',source:'belvedere-del-prisma',clue:Object.freeze({id:'anello-indizio-ghiaccio',title:'Indizio sull’anello',content:null})}),
 terra:Object.freeze({fragment:'Gemma Terra',source:'gallerie-della-vena-nera',clue:Object.freeze({id:'anello-indizio-terra',title:'Indizio sull’anello',content:null})}),
 metallo:Object.freeze({fragment:'Gemma Metallo',source:'terminale-merci-darsena',clue:Object.freeze({id:'anello-indizio-metallo',title:'Indizio sull’anello',content:null})}),
 ombra:Object.freeze({fragment:'Gemma Ombra',source:'castello-della-soglia',clue:Object.freeze({id:'anello-indizio-ombra',title:'Indizio sull’anello',content:null})}),
 fulmine:Object.freeze({fragment:'Frammento di Fulmine',source:'torre-vetta',clue:Object.freeze({id:'anello-indizio-fulmine',title:'Indizio sull’anello',content:null})}),
 acqua:Object.freeze({fragment:'Gemma Acqua',source:'loggia-delle-maree',clue:Object.freeze({id:'anello-indizio-acqua',title:'Indizio sull’anello',content:'Cerca il segno della corrente dove l’acqua passa sotto la pietra.'})}),
 luce:Object.freeze({fragment:'Frammento di Luce',source:'casa-degli-specchi',clue:Object.freeze({id:'anello-indizio-luce',title:'Indizio sull’anello',content:null})}),
 vento:Object.freeze({fragment:'Gemma Vento',source:'belvedere-delle-arpe-eolie',clue:Object.freeze({id:'anello-indizio-vento',title:'Indizio sull’anello',content:null})}),
 fuoco:Object.freeze({fragment:'Gemma Fuoco',source:'braciere-delle-sette-fiamme',clue:Object.freeze({id:'anello-indizio-fuoco',title:'Indizio sull’anello',content:null})}),
 gravita:Object.freeze({fragment:'Gemma Gravità',source:'pendolo-dei-due-cieli',clue:Object.freeze({id:'anello-indizio-gravita',title:'Indizio sull’anello',content:null})})
});
const fresh=()=>({version:1,fragments:Object.fromEntries(elements.map(id=>[id,false])),clues:{},ring:{found:false,assembled:false}});
let volatileState=fresh(), storageFailed=false;
function read(){
 if(storageFailed)return volatileState;
 const state=fresh();
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  if(saved?.version!==1)return state;
  for(const id of elements)state.fragments[id]=saved.fragments?.[id]===true;
  for(const id of Object.keys(rewards)){
   const clue=rewards[id].clue.id;
   if(saved.clues?.[clue]===true)state.clues[clue]=true;
  }
  state.ring.found=saved.ring?.found===true;
  state.ring.assembled=state.ring.found&&Object.values(state.fragments).every(Boolean)&&saved.ring?.assembled===true;
  return state;
 }catch{return state;}
}
function collect(element){
 if(!Object.hasOwn(rewards,element))return null;
 const state=read(),reward=rewards[element],first=!state.fragments[element]||state.clues[reward.clue.id]!==true;
 if(first){
  state.fragments[element]=true;state.clues[reward.clue.id]=true;
  try{localStorage.setItem(key,JSON.stringify(state));}
  catch{storageFailed=true;volatileState=state;}
  window.dispatchEvent(new CustomEvent('eclissi:anello-frammento',{detail:{element}}));
 }
 return {...reward,first};
}
window.EclissiAnelloCripta=Object.freeze({read,collect,rewards});
})();

(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src), root=document.querySelector('#app'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='eclissi.collaudo.acqua.loggia.v1', title='Loggia delle Maree';
const rooms=[
 {name:'Iria',role:'Custode della Sponda',line:'Quando il fiume arrivò alla terza tacca, chiudemmo gli archi. Siamo rimasti a custodirli. Se vuoi passare, la prima soglia è mia.'},
 {name:'Nerio',role:'Custode della Corrente',line:'Senti il canale sotto i piedi? Il fiume passa anche quando noi non lo vediamo. La seconda cascata si apre soltanto a chi mi supera.'},
 {name:'Selva',role:'Custode dell’Altare',line:'Non proteggo l’oro. Dietro quest’acqua c’è la gemma che manca all’anello. Se mi superi, sarà la corrente a mostrartela.'}
];
const url=(name)=>new URL('arte/'+name+'.webp',media).href;
const node=(tag,cls,txt)=>{const a=document.createElement(tag);if(cls)a.className=cls;if(txt)a.textContent=txt;return a;};
const btn=(cls,name,txt)=>{const a=node('button',cls,txt);a.type='button';a.setAttribute('aria-label',name);return a;};
const img=(cls,name)=>Object.assign(node('img',cls),{src:url(name),alt:'',decoding:'async',draggable:false});
// Warm only Acqua's first view, before the player taps the entrance.
const warmed=new Map();
const warm=(asset,priority='low')=>{if(warmed.has(asset)){if(priority==='high')warmed.get(asset).fetchPriority=priority;return;}const im=new Image();im.decoding='async';im.fetchPriority=priority;im.src=url(asset);warmed.set(asset,im);void im.decode().catch(()=>{});};
if(new URLSearchParams(location.search).get('c')==='acqua')for(const [asset,priority] of [['custode-1','high'],['sala-1','auto'],['cascata','auto']])warm(asset,priority);

const read=()=>{try{const n=JSON.parse(localStorage.getItem(KEY))?.cleared;return Number.isInteger(n)&&n>=0&&n<=3?n:0;}catch{return 0;}};
let opened=false;
function makeAudio(){
 let ctx,stream,amp,filter,unlocked=false;
 const permitted=()=>{try{return localStorage.getItem('eclissi_muted_sfx')!=='true';}catch{return false;}};
 const volume=(state)=>{if(!ctx||ctx.state==='closed')return;filter.frequency.setTargetAtTime(state===1?2600:1550,ctx.currentTime,.25);amp.gain.setTargetAtTime(permitted()&&!document.hidden?(state===0?.12:state===1?.035:.0):0,ctx.currentTime,.19);};
 function unlock(){
  if(!permitted())return;
  if(ctx){if(ctx.state==='suspended')void ctx.resume().catch(()=>{});return;}
  const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;
  try{
   ctx=new Audio();amp=ctx.createGain();amp.gain.value=0;filter=ctx.createBiquadFilter();filter.type='lowpass';filter.Q.value=.4;
   const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=noise.getChannelData(0);let last=0;
   for(let i=0;i<samples.length;i++){last=.87*last+.2*(Math.random()*2-1);samples[i]=.45*last+.18*(Math.random()*2-1);}
   stream=ctx.createBufferSource();stream.buffer=noise;stream.loop=true;stream.connect(filter).connect(amp).connect(ctx.destination);stream.start();
   void ctx.resume().catch(()=>{});unlocked=true;
  }catch{}
 }
 return {unlock,volume,end(){if(ctx&&ctx.state!=='closed')void ctx.close().catch(()=>{});},get unlocked(){return unlocked;}};
}
// The arch and masonry stay fixed. Flow leaves the lip first and finishes at the floor.
const FLOW_DUR=2350;
function makeFall(canvas){
 const g=canvas.getContext('2d',{alpha:true}), W=384,H=400;
 canvas.width=W;canvas.height=H;
 const texture=new Image(), tile=document.createElement('canvas'), foamTile=document.createElement('canvas');
 foamTile.width=W;foamTile.height=80;
 tile.width=W;tile.height=H;
 texture.onload=()=>{
  const gg=tile.getContext('2d'), w=texture.naturalWidth,h=texture.naturalHeight;
  gg.drawImage(texture,w*.055,h*.09,w*.89,h*.76,0,0,W,H);
  const fade=gg.createLinearGradient(0,0,0,H);
  for(const [y,a] of [[0,0],[.22,1],[.78,1],[1,0]])fade.addColorStop(y,`rgba(0,0,0,${a})`);
  gg.globalCompositeOperation='destination-in';gg.fillStyle=fade;gg.fillRect(0,0,W,H);
  const fg=foamTile.getContext('2d');
  fg.drawImage(texture,0,h*.868,w,h*.13,0,0,W,80);
  const mask=fg.createLinearGradient(0,0,0,80);
  for(const [y,a] of [[0,0],[.44,.22],[.72,1],[.96,.98],[1,0]])mask.addColorStop(y,`rgba(0,0,0,${a})`);
  fg.globalCompositeOperation='destination-in';fg.fillStyle=mask;fg.fillRect(0,0,W,80);
  if(reduce.matches)paint(performance.now());
 };
 texture.src=url('cascata');
 const clamp=x=>Math.max(0,Math.min(1,x)), smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
 let start=null, shut=false, phase=0, prev=0, flow=1, id=0, running=true;
 const offsets=[.07,.42,.18,.61,.03,.34,.56,.14,.7,.27,.11,.44,.58];
 const noise=i=>((Math.sin(i*97.59+6.78)*43758.54)%1+1)%1;
 function paint(t){
  if(!g||!running)return;
  const delta=prev?Math.min(80,t-prev):16;prev=t;
  const elapsed=start===null?0:t-start;
  flow=shut?0:1-smooth(elapsed/1250);
  phase+=delta*(.00032+.0009*flow);
  const local=(y,i)=>shut?0:1-smooth((elapsed-y*520-offsets[i]*560)/1120);
  g.clearRect(0,0,W,H);
  if(!shut&&texture.complete&&texture.naturalWidth){
   const size=W/offsets.length;
   // Every water layer moves; the arch opening is the only background.
   g.globalCompositeOperation='source-over';
   for(let plate=0;plate<2;plate++){
    const f=(phase*(plate?.81:1.04)+plate*.52)%1, top=f*H*.88, height=H*.88;
    g.globalAlpha=plate?.51:.83;
    g.drawImage(tile,0,top-height,W,height);
    g.drawImage(tile,0,top,W,height);
    g.drawImage(tile,0,top+height,W,height);
   }
   if(start!==null){
    const mask=g.createLinearGradient(0,0,0,H);
    for(let i=0;i<=12;i++){
     const y=i/12, water=.3*local(y,2)+.4*local(y,5)+.3*local(y,11);
     mask.addColorStop(y,`rgba(0,0,0,${water})`);
    }
    g.globalCompositeOperation='destination-in';g.globalAlpha=1;
    g.fillStyle=mask;g.fillRect(0,0,W,H);
   }
   g.globalCompositeOperation='source-over';
   for(let j=0;j<2;j++){
    const swell=Math.sin(phase*(j?18:11)+j*2);
    g.globalAlpha=(.30+.08*swell)*local(.99,7);
    g.drawImage(foamTile,-W*.035+swell*8,H*.85+swell*2,W*1.07,H*.153);
   }
   g.globalCompositeOperation='screen';
   for(let i=0;i<90;i++){
    const yy=((noise(i+90)+phase*(.8+noise(i)*1.5))%1+1)%1;
    const x=W*(.02+.96*noise(i+170)), a=local(yy,Math.floor(x/size));
    if(a<.01)continue;
    g.globalAlpha=a*(.11+.31*noise(i+290));
    g.fillStyle=i%4===0?'#abedf0':'#b8e3dc';
    g.fillRect(x+(Math.sin(i+yy*8)*2),yy*H,noise(i+80)*1.3+.35,2+yy*(3+noise(i+30)*7));
   }
   g.globalCompositeOperation='destination-in';g.globalAlpha=1;
   const bottomFade=g.createLinearGradient(0,0,0,H);[[0,1],[.87,1],[.94,.76],[.985,.15],[1,0]].forEach(([p,a])=>bottomFade.addColorStop(p,'rgba(0,0,0,'+a+')'));g.fillStyle=bottomFade;g.fillRect(0,0,W,H);
   g.globalCompositeOperation='source-over';g.globalAlpha=1;
  }
  canvas.dataset.afflusso=flow.toFixed(3);
  canvas.dataset.schiuma=(shut?0:local(.98,5)).toFixed(3);
  if(!reduce.matches&&!shut)id=requestAnimationFrame(paint);
 }
 function immediate(){cancelAnimationFrame(id);prev=0;paint(performance.now());}
 return {reset(open){start=null;shut=open;immediate();}, drain(){start=performance.now();}, destroy(){running=false;cancelAnimationFrame(id);texture.onload=null;}};
}
function open({onClose}={}){
 if(opened||!root)return false;opened=true;
 let cleared=read(), index=Math.min(cleared,2), pending=false, story=false, finished=cleared===3, closed=false, wait=0, generation=0, held=false;
 const d=node('dialog','loggia-scene');d.id='loggia-delle-maree';d.setAttribute('aria-label',title);
 const world=node('div','loggia-world'), canvas=node('div','loggia-canvas'), base=img('loggia-fondo','sala-'+(index+1));
 const door=node('div','loggia-porta'), water=node('canvas','loggia-acqua');water.setAttribute('aria-hidden','true');door.append(water);
 const fall=makeFall(water);
 const actor=btn('loggia-custode','Parla con il custode'), actorPic=img('loggia-figura','custode-'+(index+1));actor.append(actorPic);
 const through=btn('loggia-passo','Attraversa l’arco');
 const altar=btn('loggia-altare','Esamina l’altare');
 canvas.append(base,door,actor,through,altar);world.append(canvas);
 const top=node('header','loggia-top'), heading=node('h2','',title);
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,heading);
 const caption=node('p','loggia-caption');caption.setAttribute('role','status');
 const card=node('section','fa-speech loggia-vignetta');card.setAttribute('aria-label','Incontro con il custode');
 const portrait=img('fa-speech-portrait loggia-ritratto','ritratto-1'), speech=node('div','fa-speech-copy loggia-testo');
 const speaker=node('h3'), subtitle=node('small'), line=node('p','fa-quote');
 const proceed=btn('loggia-btn','Continua senza duello','Continua'), dismiss=btn('loggia-btn loggia-alt','Chiudi dialogo','Chiudi');
 const tools=node('div','loggia-options');tools.append(proceed,dismiss);speech.append(speaker,subtitle,line,tools);card.append(portrait,speech);
 const prize=node('section','loggia-premio');prize.setAttribute('aria-label','Gemma Acqua e indizio');
 const prizeTitle=node('h3','','Gemma Acqua'), hint=node('p','','Indizio sull’anello: cerca il segno della corrente dove l’acqua passa sotto la pietra.');
 const claim=btn('loggia-btn','Raccogli gemma Acqua e indizio','Raccogli'), closePrize=btn('loggia-btn loggia-alt','Chiudi ricompensa','Chiudi'), receipt=node('p','loggia-ricevuta');receipt.setAttribute('role','status');
 prize.append(img('loggia-reperto','altare'),prizeTitle,hint,claim,closePrize,receipt);
 d.append(world,top,caption,card,prize);document.body.append(d);
 for(const prefix of ['sala','custode','ritratto'])for(let i=1;i<=3;i++)warm(prefix+'-'+i,i===index+1?'high':'low');
 const audio=makeAudio();
 const syncAudio=()=>audio.volume(pending?1:cleared>index?2:0);
 const activity=()=>{audio.unlock();syncAudio();};
 const setting=e=>{if(e.key===null||e.key==='eclissi_muted_sfx'||e.type==='visibilitychange')syncAudio();};
 addEventListener('storage',setting);document.addEventListener('visibilitychange',setting);d.addEventListener('pointerdown',activity);
 let life=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--loggia-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');life=new ResizeObserver(resize);life.observe(hdr);life.observe(frame);resize();}
 }catch{}
 function render(){
  const g=rooms[index],openDoor=cleared>index;
  d.dataset.sala=String(index+1);d.dataset.soglia=pending?'drenaggio':openDoor?'aperta':'chiusa';
  actor.hidden=openDoor||story||pending;actor.setAttribute('aria-label','Parla con '+g.name);
  const residentSprite=(!actor.hidden&&false&&!document.hidden)?new URL('../../npc-custodi-r7/acqua-'+(index+1)+'.webp',url('custode-1')).href:url('custode-'+(index+1));if(actorPic.src!==residentSprite)actorPic.src=residentSprite;
  through.hidden=!openDoor||pending||index===2;through.setAttribute('aria-label','Entra nella sala '+(index+2));
  altar.hidden=!openDoor||pending||index!==2||held;
  caption.hidden=story||held;
  caption.textContent=pending?'':openDoor?(index===2?'Tocca l’altare':'Attraversa l’arco'):'Tocca il custode';
  card.hidden=!story;
  prize.hidden=!held;
  const collected=window.EclissiAnelloCripta?.read().fragments.acqua===true;
  claim.hidden=collected;receipt.textContent=collected?'Gemma Acqua e indizio raccolti.':'';
 }
 function load(i){
  index=i;story=false;held=false;pending=false;
  base.src=url('sala-'+(i+1));actorPic.src=url('custode-'+(i+1));fall.reset(cleared>index);render();syncAudio();
 }
 actor.onclick=()=>{
  if(pending||cleared>index||story)return;activity();story=true;
  const g=rooms[index];speaker.textContent=g.name;subtitle.textContent=g.role;line.textContent=g.line;
  portrait.src=url('ritratto-'+(index+1));render();proceed.focus({preventScroll:true});
 };
 dismiss.onclick=()=>{story=false;render();actor.focus({preventScroll:true});};
 proceed.onclick=()=>{
  if(!story||pending||cleared!==index)return;activity();story=false;pending=true;fall.drain();render();syncAudio();
  const id=++generation;wait=setTimeout(()=>{
   if(closed||id!==generation)return;
   cleared=index+1;pending=false;finished=cleared===3;
   try{localStorage.setItem(KEY,JSON.stringify({cleared}));}catch{}
   fall.reset(true);render();syncAudio();(finished?altar:through).focus({preventScroll:true});
  },reduce.matches?65:FLOW_DUR);
 };
 through.onclick=()=>{if(!pending&&cleared>index&&index<2){load(index+1);actor.focus({preventScroll:true});}};
 altar.onclick=()=>{if(!finished||pending)return;held=true;render();window.EclissiRewardFx?.revealLandmark(prize);(claim.hidden?closePrize:claim).focus({preventScroll:true});};
 claim.onclick=()=>{if(!held||!finished)return;const earned=window.EclissiAnelloCripta?.collect('acqua');if(earned?.first)window.EclissiRewardFx?.landmark(prize,'img');render();closePrize.focus({preventScroll:true});};
 closePrize.onclick=()=>{held=false;render();altar.focus({preventScroll:true});};
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);fall.destroy();life?.disconnect();audio.end();removeEventListener('storage',setting);document.removeEventListener('visibilitychange',setting);d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(held)closePrize.click();else if(story)dismiss.click();else close();});
 d.showModal();load(index);activity();exit.focus({preventScroll:true});return true;
}
window.LoggiaMaree=Object.freeze({open});
})();


/* R80 reward hook */
