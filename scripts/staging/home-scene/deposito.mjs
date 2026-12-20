import {readFile, writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const base=join(resolve(process.argv[2]||'.'),'fulmine');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Dep. Fulmine: '+a.slice(0,100));return s.replace(a,()=>b);};
const patch=async (name,change)=>{const p=join(base,name);return writeFile(p,change(await readFile(p,'utf8')));};
await Promise.all([
 patch('centrale/scene.js',s=>{
  s=one(s," const el=label(create('dialog','fc-room'),'Centrale di Fulmine');",` const el=label(create('dialog','fc-room'),'Centrale di Fulmine');
 let hFrame=null,hMeasure=null;
 function misura(){
  try{
   hFrame=window.frameElement;
   const hud=hFrame?.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(!hFrame||!hud)return;
   hFrame.dataset.internoImmersivo='centrale-fulmine';
   const sync=()=>el.style.setProperty('--fc-hud',Math.max(0,hud.getBoundingClientRect().bottom-hFrame.getBoundingClientRect().top)+'px');
   hMeasure=new ResizeObserver(sync);hMeasure.observe(hud);hMeasure.observe(hFrame);sync();
  }catch{}
 }
 function libera(){hMeasure?.disconnect();if(hFrame?.dataset.internoImmersivo==='centrale-fulmine')delete hFrame.dataset.internoImmersivo;}`);
  s=one(s,'  audio.close();session=null;el.remove();','  audio.close();libera();session=null;el.remove();');
  s=one(s,'document.body.append(el);el.showModal();silenceCity(true);','document.body.append(el);el.showModal();misura();silenceCity(true);');
  return s;
 }),
 patch('centrale/scene.css',s=>s+`
.fc-room .fc-title{top:calc(var(--fc-hud,env(safe-area-inset-top,0px)) + 11px)}
.fc-room .fc-heading{font-size:clamp(18px,4.55vw,28px)}
.fc-room button.fc-return{top:calc(var(--fc-hud,env(safe-area-inset-top,0px)) + 7px);bottom:auto;left:max(8px,env(safe-area-inset-left))}
`),
 patch('residenti/scene.js',s=>{
  s=one(s," let active=false,arrived=false,speaking=false,started=false,timer=0,dead=false,count=0;",` let active=false,arrived=false,speaking=false,started=false,timer=0,dead=false,count=0,round=0;
 function stopRound(){
  clearTimeout(round);round=0;delete actor.dataset.giro;
  if(arrived)actor.dataset.state='lavoro';
 }
 function scheduleRound(){
  stopRound();
  if(!active||!arrived||speaking||reduced.matches||dead)return;
  round=setTimeout(()=>{
   if(dead||!active||speaking||doc.hidden){scheduleRound();return;}
   actor.dataset.giro='andata';actor.dataset.state='cammino';
   round=setTimeout(()=>{
    actor.dataset.giro='lettura';actor.dataset.state='pronto';
    round=setTimeout(()=>{
     actor.dataset.giro='ritorno';actor.dataset.state='cammino';
     round=setTimeout(scheduleRound,1670);
    },1480);
   },1670);
  },key==='ennio'?6800:8200);
 }`);
  s=one(s,"  actor.dataset.speaking=String(on);root.setAttribute('aria-expanded',String(on));","  actor.dataset.speaking=String(on);root.setAttribute('aria-expanded',String(on));\n  if(on)stopRound();else scheduleRound();");
  s=one(s,'  if(active&&!modeSeen(id))setSpeech(true);','  if(active&&!modeSeen(id))setSpeech(true);else scheduleRound();');
  s=one(s,'  if(!on){++count;clearTimeout(timer);bubble.hidden=true;return;}','  if(!on){++count;clearTimeout(timer);stopRound();bubble.hidden=true;return;}');
  s=one(s,'dispose(){dead=true;clearTimeout(timer);fitting.disconnect();actor.remove();bubble.remove();}', 'dispose(){dead=true;clearTimeout(timer);stopRound();fitting.disconnect();actor.remove();bubble.remove();}');
  return s;
 }),
 patch('residenti/scene.css',s=>s+`
/* Step away from the contact, check the hand-held reading, then return to
   the same fixed socket. Nothing moves with the horizontal scene switch. */
.vt-centrale-persona[data-giro=andata][data-state=cammino] .vt-resident-sprite{animation-direction:reverse}
.vt-centrale-persona[data-giro=andata][data-state=cammino] .vt-centrale-step{transform:scaleX(-1)}
.vt-centrale-persona[data-giro=lettura] .vt-resident-a{opacity:1}
.vt-centrale-persona[data-giro=lettura] .vt-resident-b{opacity:0}
`)
]);
