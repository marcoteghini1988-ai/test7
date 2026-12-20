import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Lucchetto: aggancio non univoco: '+a.slice(0,100));return s.replace(a,b);};
export function patch(s){
 s=one(s,"  world.append(hatch,coinLayer);",`  const mounted=makeLock('fd-mounted-lock');
  hatch.append(mounted);
  world.append(hatch,coinLayer);
  function lockPart(file,cls){
   const el=node('img',cls);el.alt='';el.draggable=false;el.src=new URL('lucchetto-'+file+'.webp',base).href;return el;
  }
  function makeLock(cls){
   const lock=node('span',cls);lock.setAttribute('aria-hidden','true');
   lock.append(lockPart('attacco','fd-lock-mount'),lockPart('arco','fd-lock-shackle'),lockPart('corpo','fd-lock-body'));return lock;
  }`);
 s=one(s,"hatch.setAttribute('aria-label','Botola'+(s.unlocked?' aperta':s.count===3?', inserisci le lettere':' chiusa'));","hatch.setAttribute('aria-label',s.unlocked?'Botola aperta':'Lucchetto della botola');");
 s=one(s,"hatchMark.textContent=s.unlocked?'Aperta':s.count===3?'Inserisci le lettere':'';","hatchMark.textContent=s.unlocked?'Botola aperta':'';");
 const start=s.indexOf('  function showLock(){'),end=s.indexOf('  function reveal(){',start);
 if(start<0||end<0||s.indexOf('function showLock(){',start+23)>=0)throw Error('Manca lucchetto nativo');
 s=s.slice(0,start)+`  function showLock(){
   if(mode!=='owner')return;
   if(s.unlocked){reveal();return;}
   showPanel('lock','Lucchetto della botola','Gira le ruote. Leggi le lettere dei bauli da sinistra a destra.');
   const face=makeLock('fd-lock-close');face.removeAttribute('aria-hidden');const bank=node('div','fd-lock-wheels');
   face.append(bank);panel.append(face);
   const problem=node('p','fd-error','');problem.setAttribute('role','status');
   const symbols='ABCDEFGHIJKLMNOPQRSTUVWXYZ', values=[0,0,0], wrap=n=>(n+26)%26;
   const locked=()=>mode!=='lock';
   for(let i=0;i<3;i++){
    const col=node('div','fd-lock-col'), wheel=node('div','fd-letter-wheel');
    wheel.setAttribute('role','spinbutton');wheel.setAttribute('aria-label','Lettera '+(i+1));wheel.setAttribute('aria-valuemin','1');wheel.setAttribute('aria-valuemax','26');wheel.tabIndex=0;
    const prev=node('span','fd-glyph-edge'),middle=node('strong','fd-glyph-center'),next=node('span','fd-glyph-edge');
    for(const n of [prev,middle,next])n.setAttribute('aria-hidden','true');
    const strip=node('span','fd-wheel-strip');strip.append(prev,middle,next);wheel.append(strip);
    function paintWheel(){
     const p=values[i];prev.textContent=symbols[wrap(p-1)];middle.textContent=symbols[p];next.textContent=symbols[wrap(p+1)];
     wheel.setAttribute('aria-valuenow',p+1);wheel.setAttribute('aria-valuetext',symbols[p]);
    }
    function rotate(delta){if(locked()||!delta)return;values[i]=wrap(values[i]+delta);problem.textContent='';paintWheel();
     if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      strip.getAnimations().forEach(a=>a.cancel());
      strip.animate([{transform:'translateY('+Math.sign(delta)*33+'%)'},{transform:'translateY(0)'}],{duration:155,easing:'cubic-bezier(.16,.76,.35,1)'});
     }
    }
    const up=button('▴',()=>rotate(-1),'fd-wheel-step'), down=button('▾',()=>rotate(1),'fd-wheel-step');
    up.setAttribute('aria-label','Lettera precedente, ruota '+(i+1));down.setAttribute('aria-label','Lettera successiva, ruota '+(i+1));
    let drag;
    wheel.addEventListener('pointerdown',e=>{
     if(locked()||!e.isPrimary||e.button!==0||drag)return;
     drag={id:e.pointerId,y:e.clientY};wheel.setPointerCapture(e.pointerId);
    });
    wheel.addEventListener('pointermove',e=>{
     if(!drag||drag.id!==e.pointerId)return;
     const step=Math.max(15,wheel.clientHeight/3),n=Math.trunc((drag.y-e.clientY)/step);
     if(n){drag.y-=n*step;rotate(n%26);}
    });
    const stop=e=>{if(drag?.id===e.pointerId)drag=null;};
    for(const k of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(k,stop);
    wheel.addEventListener('keydown',e=>{
     if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();rotate(e.key==='ArrowDown'?1:-1);}
     else if(/^[a-z]$/i.test(e.key)&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!locked()){e.preventDefault();rotate(symbols.indexOf(e.key.toUpperCase())-values[i]);}
    });
    wheel.addEventListener('wheel',e=>{if(document.activeElement!==wheel||locked())return;e.preventDefault();rotate(e.deltaY>0?1:-1);},{passive:false});
    paintWheel();col.append(up,wheel,down);bank.append(col);
   }
   const confirm=button('Prova il lucchetto',()=>{
    if(locked())return;
    if(s.count<3){problem.textContent='Trova prima le lettere nei tre bauli.';return;}
    if(values.map(v=>symbols[v]).join('')!==letters.join('')){problem.textContent='Combinazione errata. Il lucchetto resta chiuso.';return;}
    mode='unlocking';confirm.disabled=true;cancel.disabled=true;
    for(const control of bank.querySelectorAll('button,[role=spinbutton]')){control.disabled=true;control.tabIndex=-1;}
    face.dataset.unlocked='true';mounted.dataset.unlocked='true';problem.textContent='Il lucchetto si apre.';ding('incastro');
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    timer=setTimeout(()=>{
     s.unlocked=true;save();update();ding('pavimento');hatch.dataset.pulse='';
     face.dataset.cleared='true';
     timer=setTimeout(()=>{if(!closing)reveal();},reduced?30:580);
    },reduced?30:500);
   });
   panel.append(problem,confirm);const cancel=closePanel('Torna nella stanza',hatch);
   bank.querySelector('[role=spinbutton]').focus();
  }
`+s.slice(end);
 s=one(s,"if(mode==='depositing')return;","if(mode==='depositing'||mode==='unlocking')return;");
 return s;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const pack=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(pack)))throw Error('Solo collaudo');
 const folder=join(pack,'fulmine/decisioni'),js=join(folder,'scene.js'),css=join(folder,'scene.css');
 const source=patch(await readFile(js,'utf8'));
 const styles=await readFile(new URL('lucchetto.css',import.meta.url),'utf8');
 for(const part of ['corpo','arco','attacco']){
  const name='lucchetto-'+part+'.webp';await copyFile(new URL(name,import.meta.url),join(folder,name));
 }
 await writeFile(js,source);await writeFile(css,(await readFile(css,'utf8'))+'\n'+styles);
}
