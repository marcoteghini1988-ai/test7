import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
const base=resolve(process.argv[2]||'.');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Intestazione: '+a);return s.replace(a,()=>b);};
const patch=async(path,fn)=>{const file=join(base,path);await writeFile(file,fn(await readFile(file,'utf8')));};
// Resolve coordinates at the real HUD, even when a nested browsing context
// adds its own offset. Recalculate after the parent switches to immersive mode.
const install=(el,room)=>`function allineaHudStanza(){
 const observers=[], contexts=[window];let target=null,raf=0,stopped=false;
 const update=()=>{
  if(stopped)return;
  try{
   let scope=window, dy=0, frame;
   for(let depth=0;depth<5;depth++){
    frame=scope.frameElement;if(!frame)break;
    dy+=frame.getBoundingClientRect().top+frame.clientTop;
    const hud=frame.ownerDocument.querySelector('.pull-home-hud .helios-thread');
    scope=scope.parent;
    if(hud){
      if(!target){target=frame;target.dataset.internoImmersivo='${room}';
       const obs=new ResizeObserver(refresh);obs.observe(hud);obs.observe(frame);observers.push(obs);
       const change=new MutationObserver(refresh);if(frame.parentElement)change.observe(frame.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});observers.push(change);}
      ${el}.style.setProperty('--stage-control-offset',Math.max(0,Math.ceil(hud.getBoundingClientRect().bottom-dy))+'px');return;
    }
   }
  }catch{}
 };
 const refresh=()=>{update();cancelAnimationFrame(raf);raf=requestAnimationFrame(update);};
 try{let scope=window;while(scope!==scope.parent&&contexts.length<5){scope=scope.parent;contexts.push(scope);}}catch{}
 for(const scope of contexts)try{scope.addEventListener('resize',refresh);scope.visualViewport?.addEventListener('resize',refresh);}catch{}
 refresh();
 return ()=>{stopped=true;cancelAnimationFrame(raf);for(const ob of observers)ob.disconnect();
  for(const scope of contexts)try{scope.removeEventListener('resize',refresh);scope.visualViewport?.removeEventListener('resize',refresh);}catch{}
  if(target?.dataset.internoImmersivo==='${room}')delete target.dataset.internoImmersivo;
 };
}`;
const header=`max(calc(var(--stage-control-offset, 0px) + 7px), calc(env(safe-area-inset-top,0px) + 7px))`;
await Promise.all([
 patch('fulmine/torre/scene.js',s=>{
  const lo=s.indexOf(' let frame=null,reflow=null;'),hi=s.indexOf('\n',s.indexOf('delete frame.dataset.internoImmersivo;}',lo));
  if(lo<0||hi<0)throw Error('Manca il raccordo HUD Torre');
  s=s.slice(0,lo)+'\n '+install('el','torre')+'\n let libera=()=>{};'+s.slice(hi);
  return one(s,'el.showModal();misura();','el.showModal();libera=allineaHudStanza();');
 }),
 patch('fulmine/torre/scene.css',s=>s+`
/* Keep the actual tap target outside the native player strip. */
:root body dialog.tf-room[open] button.tf-exit:not([hidden]){
 top:${header}!important;left:max(9px,env(safe-area-inset-left,0px))!important;bottom:auto!important;z-index:8
}
:root body dialog.tf-room[open] .tf-stamp{top:${header}!important;min-height:46px;align-content:center}
:root body dialog.tf-room[open] .tf-optic-caption{top:calc(${header} + 6px)!important}
`),
 patch('fulmine/decisioni/scene.js',s=>{
  s=one(s,"  title.append(node('p','fd-kicker','Città Fulmine'),node('h2','','Stanza delle decisioni'));","  title.append(node('h2','','Stanza delle decisioni'));");
  s=one(s,"setAttribute('aria-label','Torna a Città Fulmine')","setAttribute('aria-label','Torna in città')"); // accessible control
  s=one(s,"exit.title='Torna a Città Fulmine'","exit.title='Torna in città'");
  s=one(s,"  el.append(world,title,exit,footer,panel,status);","  el.append(world,title,exit,footer,panel,status);\n "+install('el','decisioni')+"\n let liberaHud=()=>{};");
  s=one(s,'timer);clearTimeout(toastTimer);sound?.pause();measure.disconnect();','timer);clearTimeout(toastTimer);sound?.pause();measure.disconnect();liberaHud();');
  return one(s,'el.showModal();measure.observe(el);','el.showModal();liberaHud=allineaHudStanza();measure.observe(el);');
 }),
 patch('fulmine/decisioni/scene.css',s=>s+`
:root body dialog.fd-room[open] button.fd-exit:not([hidden]){
 top:${header}!important;left:max(9px,env(safe-area-inset-left,0px))!important;bottom:auto!important
}
:root body dialog.fd-room[open] .fd-title{
 top:${header};min-height:46px;display:grid;align-content:center;
 width:min(calc(100% - 115px),520px)
}
:root body dialog.fd-room .fd-title h2{
 margin:0;font:700 clamp(15px,4.2vw,24px)/1.16 Georgia,serif
}
`)
]);
