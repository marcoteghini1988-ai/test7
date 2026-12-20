import {readFile, writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const room=join(resolve(process.argv[2]||'.'),'campagna','specchi');
const file=join(room,'casa.js'),style=join(room,'casa.css');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Specchi: '+a);return s.replace(a,()=>b);};
let js=await readFile(file,'utf8');
js=one(js,' if(!root||view)return false;',` if(!root||view)return false;
 // An isolated presentation sequence, not a victory or a change to the save.
 state={cleared:0,shown:0,reward:false};pending=null;
 let frame=null,reflow=null;
 function misura(d){
  try{
   frame=window.frameElement;
   const hud=frame?.ownerDocument.querySelector('.pull-home-hud .helios-thread');
   if(!frame||!hud)return;
   frame.dataset.internoImmersivo='specchi';
   const sync=()=>d.style.setProperty('--specchi-hud',Math.max(0,hud.getBoundingClientRect().bottom-frame.getBoundingClientRect().top)+'px');
   reflow=new ResizeObserver(sync);reflow.observe(hud);reflow.observe(frame);sync();
  }catch{}
 }
 function libera(){reflow?.disconnect();if(frame?.dataset.internoImmersivo==='specchi')delete frame.dataset.internoImmersivo;}`);
js=one(js,"const write=()=>{try{localStorage.setItem(stateKey,JSON.stringify(state));}catch{}};","const write=()=>{}; // Watch-only collaudo; preserve native campaign data.");
js=one(js,"'Inizia il duello','Sfida'","'Continua dopo il dialogo','Continua'");
js=one(js,'fight.disabled=!!pending||self===parent;','fight.disabled=turning;');
const a=js.indexOf(' fight.onclick=()=>{'),b=js.indexOf(' function close()',a);
if(a<0||b<0)throw Error('Punto di avanzamento specchio assente.');
js=js.slice(0,a)+` fight.onclick=()=>{
  const index=state.shown;
  if(done||turning||index!==state.cleared+1||index>3)return;
  state={...state,cleared:index};note='';render();mirror.focus({preventScroll:true});
 };
`+js.slice(b);
js=one(js,'clearTimeout(timer);view=null;d.close();','clearTimeout(timer);view=null;libera();d.close();');
js=one(js,' d.showModal();render();',' d.showModal();misura(d);render();');
js=one(js,'Se vuoi vedere oltre il riflesso, sfidami.','Quando sei pronto, ruota ancora lo specchio.');
js=one(js,'Il primo mi ha detto che sei preparato: vediamo come reagisci quando cambia il tuo piano.','Non fidarti della prima immagine: a ogni giro cambia il punto da cui la guardi.');
await writeFile(file,js);
await writeFile(style,(await readFile(style,'utf8'))+`
#casa-degli-specchi.specchi-room{inset:0 auto auto 0}
#casa-degli-specchi .specchi-exit{top:calc(var(--specchi-hud,env(safe-area-inset-top,0px)) + 7px)}
#casa-degli-specchi .specchi-title{top:calc(var(--specchi-hud,env(safe-area-inset-top,0px)) + 14px)}
`);
