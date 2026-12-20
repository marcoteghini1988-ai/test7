import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=fileURLToPath(new URL('.',import.meta.url));
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw new Error('Immersione Luce: aggancio non univoco: '+a.slice(0,100));
 return s.replace(a,()=>b);
};
export function patchLuce(s){
 if(s.includes('luce-registrazione'))return s;
 s=one(s,"const button=(name,cls,click)=>{const b=el('button','jade-key cgc-button '+cls,name);b.type='button';b.addEventListener('click',click);return b;};",`const button=(name,cls,click)=>{
 const b=el('button','jade-key cgc-button '+cls,name);b.type='button';
 let touch, suppressClickUntil=0;
 // Some mobile fullscreen iframe configurations dispatch the touch release
 // without synthesizing click after a rail gesture. A stationary touch still
 // activates the real button exactly once; keyboard/mouse stay native.
 b.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'&&e.isPrimary?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;});
 b.addEventListener('pointercancel',()=>touch=null);
 b.addEventListener('pointerup',e=>{
  const down=touch;touch=null;
  if(!down||e.pointerId!==down.id||b.disabled||Math.hypot(e.clientX-down.x,e.clientY-down.y)>12)return;
  suppressClickUntil=performance.now()+500;click(e);
 });
 b.addEventListener('click',e=>{if(e.detail!==0&&performance.now()<suppressClickUntil){e.preventDefault();return;}click(e);});
 return b;
};`);
 s=one(s,` const ambient=el('div','luce-ambient');art.append(ambient);`,` const rail=el('div','luce-rail');art.append(rail);`);
 s=one(s,`  const pict=el('img','cgc-image luce-paint');pict.src=new URL(id+'.webp',here);pict.alt='';pict.draggable=false;
  stage.append(pict);`,`  const surface=el('div','luce-superficie'),picture=el('picture','luce-dipinto');
  const portrait=el('source');portrait.media='(max-aspect-ratio:1/1)';portrait.srcset=new URL(id+'-ritratto.webp',here).href;
  const pict=el('img','cgc-image luce-paint');pict.src=new URL(id+'.webp',here);pict.alt='';pict.draggable=false;
  const registration=el('div','luce-registrazione');
  picture.append(portrait,pict);surface.append(picture,registration);stage.append(surface);`);
 s=one(s,'   stage.append(optics);','   registration.append(optics);');
 s=one(s,'  stage.append(operator);','  registration.append(operator);');
 s=one(s,'  art.append(stage);return stage;','  rail.append(stage);return stage;');
 s=one(s,` const meter=el('section','cgc-meter'),nav=el('nav','cgc-views');
 nav.setAttribute('aria-label','Stanze della centrale');
 const tabs=plantId.map((id,i)=>button(titleFor[id],'cgc-tab',()=>switchTo(i)));
 nav.append(...tabs);
 const prev=button('‹','cgc-prev',()=>switchTo(0)),next=button('›','cgc-next',()=>switchTo(1));
 prev.setAttribute('aria-label','Vai al deposito Crediti');next.setAttribute('aria-label','Vai al deposito Energia');`,` const meter=el('section','cgc-meter'),nav=el('p','luce-gesto');
 nav.setAttribute('aria-live','polite');
 name.setAttribute('aria-live','polite');`);
 s=one(s,' dialog.append(art,top,back,prev,next,meter);',' dialog.append(art,top,back,meter);');
 s=one(s,`  if(dialog.dataset.chamber!==id)ambient.style.backgroundImage='url('+new URL(id+'.webp',here).href+')';
  dialog.dataset.chamber=id;dialog.dataset.phase=phase;
  set(name,titleFor[id]);views.forEach((v,j)=>v.hidden=j!==i);
  tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  prev.hidden=i===0;next.hidden=i===1;`,`  dialog.dataset.chamber=id;dialog.dataset.phase=phase;
  rail.dataset.index=String(i);
  set(name,titleFor[id]);set(nav,'Deposito '+(i+1)+' di 2 · Scorri lateralmente');
  views.forEach((v,j)=>{v.toggleAttribute('data-attiva',j===i);v.inert=j!==i;v.setAttribute('aria-hidden',String(j!==i));});`);
 s=one(s,`  if(j===i||payment.openNow)return;
  i=j;lastState=null;set(notice,'');draw();tabs[j].focus({preventScroll:true});`,`  if(j<0||j>=plantId.length||j===i||payment.openNow)return;
  i=j;lastState=null;set(notice,'');draw();`);
 const start=s.indexOf("dialog.addEventListener('pointerdown'");
 const end=s.indexOf("dialog.addEventListener('keydown'",start);
 if(start<0||end<0)throw Error('Manca il blocco gesto originale');
 s=s.slice(0,start)+`dialog.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||payment.openNow||e.target.closest('button'))return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,horizontal:false};
 });
 const clearDrag=()=>{gesture=null;delete rail.dataset.drag;rail.style.removeProperty('--luce-drag');};
 dialog.addEventListener('pointermove',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
  if(!gesture.horizontal){
   if(Math.abs(dy)>18&&Math.abs(dy)>Math.abs(dx)){clearDrag();return;}
   if(Math.abs(dx)<9||Math.abs(dx)<Math.abs(dy)*1.3)return;
   gesture.horizontal=true;rail.dataset.drag='true';
   try{dialog.setPointerCapture(e.pointerId);}catch{}
  }
  const between=i===0?Math.min(0,dx):Math.max(0,dx);
  rail.style.setProperty('--luce-drag',Math.max(-dialog.clientWidth,Math.min(dialog.clientWidth,between))+'px');
 });
 dialog.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  const {x,y}=gesture,dx=e.clientX-x,dy=e.clientY-y;
  clearDrag();
  if(Math.abs(dx)>=45&&Math.abs(dx)>=Math.abs(dy)*1.3)switchTo(i+(dx<0?1:-1));
 });
 dialog.addEventListener('pointercancel',clearDrag);
 dialog.addEventListener('lostpointercapture',clearDrag);
 `+s.slice(end);
 s=one(s," dialog.addEventListener('close',",` let parentFrame,parentHud,hudSize;
 const frameHud=()=>{
  try{
   parentFrame=window.frameElement;
   if(parentFrame?.dataset.territorio!=='luce'){parentFrame=null;return;}
   parentFrame.dataset.luceImmersione='true';
   parentHud=parentFrame.ownerDocument.querySelector('.pull-home-hud');
   if(!parentHud)return;
   const updateHud=()=>dialog.style.setProperty('--luce-hud-bottom',Math.max(0,parentHud.getBoundingClientRect().bottom-parentFrame.getBoundingClientRect().top)+'px');
   hudSize=new ResizeObserver(updateHud);hudSize.observe(parentHud);hudSize.observe(parentFrame);updateHud();
  }catch{}
 };
 const releaseHud=()=>{hudSize?.disconnect();if(parentFrame)delete parentFrame.dataset.luceImmersione;};
 dialog.addEventListener('close',`);
 s=one(s,'()=>{clearInterval(tick);','()=>{clearInterval(tick);releaseHud();');
 s=one(s,'dialog.showModal();opened=true;','dialog.showModal();opened=true;frameHud();');
 return one(s,'catch{dialog.remove();opened=false;','catch{releaseHud();dialog.remove();opened=false;');
}
export function patchLuceCSS(s,immersion){
 if(s.includes('.luce-rail'))return s;
 const from=s.indexOf('/* The architecture remains visible around the scene');
 const to=s.indexOf('/* Each technician belongs to this physical room');
 if(from<0||to<0)throw Error('Blocchi ritaglio Luce non trovati.');
 return s.slice(0,from)+s.slice(to)+'\n'+immersion;
}
export function patchParentCSS(s,extra){
 return s.includes('data-luce-immersione')?s:s+'\n'+extra;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo nel gioco di collaudo.');
 const mode=process.argv[2],root=resolve(process.argv[3]||'.');
 if(mode==='source'){
  const file=join(root,'src/overhaul/CampagnaCollaudo.css');
  await writeFile(file,patchParentCSS(await readFile(file,'utf8'),await readFile(join(here,'parent.css'),'utf8')));
 }else if(mode==='stage'){
  const dest=join(root,'campagna/centrali/luce'), js=join(dest,'luce.js'),css=join(dest,'luce.css');
  const changed=patchLuce(await readFile(js,'utf8'));
  const painted=patchLuceCSS(await readFile(css,'utf8'),await readFile(join(here,'immersione.css'),'utf8'));
  for(const name of ['crediti-ritratto.webp','energia-ritratto.webp'])await copyFile(join(here,name),join(dest,name));
  await Promise.all([writeFile(js,changed),writeFile(css,painted)]);
 }else throw Error('Modalità source o stage richiesta.');
}
