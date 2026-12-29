

(()=>{
'use strict';
if(window.__eclissiStageStorage!==true)return;
const media=new URL('./',document.currentScript.src), root=document.querySelector('#app'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const KEY='eclissi.collaudo.acqua.loggia.v1', title='Loggia delle Maree';
const rooms=[
 {name:'Iria',role:'Custode della Sponda',line:'Quando il fiume arrivò alla terza tacca, chiudemmo gli archi. Siamo rimasti a custodirli. Se vuoi passare, la prima soglia è mia.'},
 {name:'Nerio',role:'Custode della Corrente',line:'Senti il canale sotto i piedi? Il fiume passa anche quando noi non lo vediamo. La seconda cascata si apre soltanto a chi mi supera.'},
 {name:'Selva',role:'Custode dell’Altare',line:'Non proteggo l’oro. Dietro quest’acqua c’è una delle gemme che aprono la porta della Cripta. Se mi superi, sarà la corrente a mostrartela.'}
];
const url=(name)=>new URL('arte/'+(/^(?:custode|ritratto)-[1-3]$/.test(name)?'r158-':'')+name+'.webp',media).href;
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
 let cleared=read(), index=Math.min(cleared,2), pending=false, story=false, finished=cleared===3, closed=false, wait=0, generation=0, visualPreview=false, previewGot={gem:false,clue:false}, note='';
 const trial=()=>false;
 const d=node('dialog','loggia-scene');d.id='loggia-delle-maree';d.setAttribute('aria-label',title);
 const world=node('div','loggia-world'), canvas=node('div','loggia-canvas'), base=img('loggia-fondo','sala-'+(index+1));
 const door=node('div','loggia-porta'), water=node('canvas','loggia-acqua');water.setAttribute('aria-hidden','true');door.append(water);
 const fall=makeFall(water);
 const actor=btn('loggia-custode','Parla con il custode'), actorPic=img('loggia-figura',reduce.matches?'custode-'+(index+1):'r163-custode-'+(index+1)+'-motion');actor.append(actorPic);
 // R158: use the native transparent HD cutout at its authored aspect ratio.
 // Keep the existing floor point, no scaling of body parts or CSS morph.
 const residentAspects=[[648,1523],[806,1510],[684,1512]];const seedAspect=i=>{const [w,h]=residentAspects[i];actor.style.aspectRatio=w+'/'+h;};seedAspect(index);
 const sizeKeeper=()=>{if(actorPic.naturalWidth&&actorPic.naturalHeight)actor.dataset.r158Native=actorPic.naturalWidth+'x'+actorPic.naturalHeight;};actorPic.addEventListener('load',sizeKeeper);sizeKeeper();
 const through=btn('loggia-passo','Attraversa l’arco');
 // R155: the two real objects sit on the now-empty stone altar, independent hit targets.
 const treasure=node('div','loggia-tesori');treasure.setAttribute('aria-label','Gemma Acqua e indizio posati sull’altare');
 const gem=node('img','loggia-reward-icon loggia-gem');Object.assign(gem,{src:new URL('../../r127-gems/acqua.webp',media).href,alt:'Gemma Acqua',decoding:'async',draggable:false});
 const officialClue=window.EclissiAnelloCripta?.rewards?.acqua?.clue;
 const clue=window.EclissiAnelloCripta?.clueImage('acqua','loggia-reward-icon loggia-clue')||node('img','loggia-reward-icon loggia-clue');
 clue.alt=officialClue?.title||'Indizio 3 · Acqua';clue.draggable=false;
 const gemButton=btn('loggia-reward loggia-gem-button','Raccogli Gemma Acqua'),clueButton=btn('loggia-reward loggia-clue-button','Raccogli '+clue.alt);
 gemButton.dataset.reward='fragment';clueButton.dataset.reward='clue';gemButton.append(gem);clueButton.append(clue);treasure.append(gemButton,clueButton);treasure.hidden=true;
 canvas.append(base,door,actor,through,treasure);world.append(canvas);
 const top=node('header','loggia-top'), heading=node('h2','',title);
 const exit=btn('cgc-exit eclissi-room-return eclissi-room-return-corner','Torna al villaggio');
 exit.innerHTML='<svg viewBox="0 0 32 32" width="29" height="29" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';top.append(exit,heading);
 const caption=node('p','loggia-caption');caption.setAttribute('role','status');
 const card=node('section','fa-speech loggia-vignetta');card.setAttribute('aria-label','Incontro con il custode');
 const portrait=img('fa-speech-portrait loggia-ritratto','ritratto-1'), speech=node('div','fa-speech-copy loggia-testo');
 const speaker=node('h3'), subtitle=node('small'), line=node('p','fa-quote');
 const proceed=btn('loggia-btn','Continua senza duello','Continua'), dismiss=btn('loggia-btn loggia-alt','Chiudi dialogo','Chiudi');
 const tools=node('div','loggia-options');tools.append(proceed,dismiss);speech.append(speaker,subtitle,line,tools);card.append(portrait,speech);
 const review=btn('jade-key loggia-review','Rivedi la comparsa di gemma e indizio (prova)','Rivedi premi');review.hidden=true;
 d.append(world,top,caption,card,review);document.body.append(d);
 for(const prefix of ['sala','custode','ritratto'])for(let i=1;i<=3;i++)warm(prefix+'-'+i,i===index+1?'high':'low');
 const audio=makeAudio();
 const syncAudio=()=>audio.volume(pending?1:cleared>index?2:0);
 const activity=()=>{audio.unlock();syncAudio();};
 const setting=e=>{if(e.key===null||e.key==='eclissi_muted_sfx'||e.type==='visibilitychange')syncAudio();if((e.key===null||e.key==='eclissi.campagna.chiave-cripta.v1')&&e.type==='storage'&&!closed)render();};
 addEventListener('storage',setting);document.addEventListener('visibilitychange',setting);d.addEventListener('pointerdown',activity);
 let life=null;
 try{
  const hdr=window.parent.document.querySelector('.pull-home-hud .helios-thread'),frame=window.frameElement;
  if(hdr&&frame){const resize=()=>d.style.setProperty('--loggia-hud',Math.max(0,hdr.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');life=new ResizeObserver(resize);life.observe(hdr);life.observe(frame);resize();}
 }catch{}
 function existing(){const s=window.EclissiAnelloCripta?.read?.();return {gem:s?.fragments?.acqua===true,clue:s?.clues?.['anello-indizio-acqua']===true};}
 function shown(){return visualPreview?previewGot:existing();}
 function reveal(){const receipts=shown(),count=Number(!receipts.gem)+Number(!receipts.clue);if(!count)return;
  delete treasure.dataset.r155Reveal;void treasure.offsetWidth;treasure.dataset.r155Reveal='true';window.EclissiRewardFx?.play('reveal',{count});
 }
 function render(){
  const g=rooms[index],openDoor=cleared>index;
  d.dataset.sala=String(index+1);d.dataset.soglia=pending?'drenaggio':openDoor?'aperta':'chiusa';
  actor.hidden=true;actor.disabled=true;actor.setAttribute('aria-label','Parla con '+g.name);
  const residentSprite=url(reduce.matches?'custode-'+(index+1):'r163-custode-'+(index+1)+'-motion');if(actorPic.src!==residentSprite)actorPic.src=residentSprite;
  through.hidden=!openDoor||pending||index===2;through.setAttribute('aria-label','Entra nella sala '+(index+2));
  caption.hidden=story;card.hidden=!story;
  const atAltar=finished&&openDoor&&!pending&&index===2,got=shown(),real=existing(),both=got.gem&&got.clue;
  d.dataset.r155Preview=String(visualPreview);d.dataset.r155Reward=atAltar?(both?'raccolto':'premio'):'attesa';d.dataset.r155Cleared=String(cleared);
  treasure.hidden=!atAltar;gemButton.hidden=!atAltar||got.gem;clueButton.hidden=!atAltar||got.clue;
  gemButton.disabled=gemButton.hidden;clueButton.disabled=clueButton.hidden;
  review.hidden=!(atAltar&&trial()&&real.gem&&real.clue&&both);
  caption.textContent=note||(pending?'':atAltar?(visualPreview?(both?'Prova completata · nessun premio duplicato.':got.gem?'Prova visiva · tocca l’indizio sull’altare.':got.clue?'Prova visiva · tocca la gemma sull’altare.':'Prova visiva · tocca i reperti sull’altare.'):both?'Gemma Acqua e indizio raccolti.':got.gem?'Raccogli l’indizio sull’altare.':got.clue?'Raccogli la gemma sull’altare.':'Tocca la gemma e l’indizio sull’altare.'):openDoor?'Attraversa l’arco':'Il passaggio si libera…');
 }
 function load(i){
  index=i;story=false;pending=false;visualPreview=false;previewGot={gem:false,clue:false};note='';
  base.src=url('sala-'+(i+1));seedAspect(i);actorPic.src=url(reduce.matches?'custode-'+(i+1):'r163-custode-'+(i+1)+'-motion');fall.reset(cleared>index);render();syncAudio();if(cleared===index){const activeIndex=index;base.decode().then(()=>{if(!closed&&activeIndex===index)openPassage();}).catch(()=>{if(!closed){note='La sala non è pronta. Rientra.';render();}});}
 }
 actor.onclick=()=>{
  if(pending||cleared>index||story)return;activity();story=true;
  const g=rooms[index];speaker.textContent=g.name;subtitle.textContent=g.role;line.textContent=g.line;
  portrait.src=url('ritratto-'+(index+1));render();proceed.focus({preventScroll:true});
 };
 dismiss.onclick=()=>{story=false;render();actor.focus({preventScroll:true});};
 function openPassage(){
  if(pending||cleared!==index)return;activity();story=false;pending=true;fall.drain();render();syncAudio();
  const id=++generation;wait=setTimeout(()=>{
   if(closed||id!==generation)return;
   cleared=index+1;pending=false;finished=cleared===3;
   try{localStorage.setItem(KEY,JSON.stringify({cleared}));}catch{}
   fall.reset(true);render();syncAudio();
   if(finished){reveal();const next=!gemButton.hidden?gemButton:!clueButton.hidden?clueButton:exit;next.focus({preventScroll:true});}else through.focus({preventScroll:true});
  },reduce.matches?65:FLOW_DUR);
 }
 through.onclick=async()=>{if(pending||cleared<=index||index>=2||through.disabled||closed)return;const next=index+1;through.disabled=true;const assets=['sala-'+(next+1),reduce.matches?'custode-'+(next+1):'r163-custode-'+(next+1)+'-motion'];try{await Promise.all(assets.map(name=>{const im=new Image();im.src=url(name);return im.decode();}));if(closed||index+1!==next)return;load(next);actor.focus({preventScroll:true});}catch{if(!closed){note='La sala successiva non è ancora pronta: riprova.';render();}}finally{through.disabled=false;}};
 function collect(kind){
  if(closed||!finished||pending||index!==2||story)return;
  const isGem=kind==='fragment',before=shown(),control=isGem?gemButton:clueButton,item=isGem?gem:clue;
  if((isGem?before.gem:before.clue)||control.hidden||control.disabled)return;control.disabled=true;note='';
  if(visualPreview){previewGot={...previewGot,[isGem?'gem':'clue']:true};window.EclissiRewardFx?.landmark(control,'img,svg',{preview:true});render();return;}
  // Store ONLY the object actually touched. Use official per-part ledger and native reward flight.
  const earned=window.EclissiAnelloCripta?.collectPart('acqua',kind);
  if(!earned?.ok){control.disabled=false;note='Non è stato possibile salvare. Riprova.';caption.textContent=note;return;}
  if(earned.first)window.EclissiRewardFx?.pickup(item,'inventory');
  render();
 }
 gemButton.onclick=()=>collect('fragment');clueButton.onclick=()=>collect('clue');
 review.onclick=()=>{const real=existing(),got=shown();if(closed||!trial()||!finished||pending||index!==2||!real.gem||!real.clue||!got.gem||!got.clue)return;visualPreview=true;previewGot={gem:false,clue:false};note='';render();reveal();};
 function close(){if(closed)return;closed=true;opened=false;clearTimeout(wait);fall.destroy();life?.disconnect();audio.end();removeEventListener('storage',setting);document.removeEventListener('visibilitychange',setting);d.close();d.remove();onClose?.();}
 exit.onclick=close;d.addEventListener('cancel',e=>{e.preventDefault();if(story)dismiss.click();else close();});
 d.showModal();load(index);activity();exit.focus({preventScroll:true});return true;
}
window.LoggiaMaree=Object.freeze({open});
})();


/* R80 reward hook */
