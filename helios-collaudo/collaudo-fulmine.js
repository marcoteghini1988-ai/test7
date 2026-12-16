/* Anteprima Campagna 2040: routing dei villaggi sulla pergamena di Helios.
 * Ordine: CAMPAGNA_2040_DECISIONI_2026-12-15 e CAMPAGNA_TOUCH_TERRITORI (test7).
 * Le ancore sono centrate sui punti I–X della pergamena originale 1052×1494.
 * XI e XII sono disegni storici, non destinazioni né aree segrete di questa prova. */
(() => {
 'use strict';
 const script=document.currentScript;
 if(!script||typeof crypto.randomUUID!=='function')return;
 const origin=location.origin;
 const localCity=new URL('./fulmine/index.html?vista=citta&cornice=helios&ed=campagna1',script.src);
 // Prova isolata: soltanto le città già previste per questo collaudo.
 const sharedCity=new URL('./campagna/territorio.html',script.src);
 const villages=Object.freeze([{"id": "fulmine", "label": "Città Fulmine", "mark": "I", "x": 608, "y": 194}, {"id": "fuoco", "label": "Città Fuoco", "mark": "II", "x": 786, "y": 325}, {"id": "acqua", "label": "Città Acqua", "mark": "III", "x": 379, "y": 391}, {"id": "ombra", "label": "Città Ombra", "mark": "IV", "x": 633, "y": 518}, {"id": "metallo", "label": "Città Metallo", "mark": "V", "x": 191, "y": 615}, {"id": "ghiaccio", "label": "Città Ghiaccio", "mark": "VI", "x": 488, "y": 670}, {"id": "vento", "label": "Città Vento", "mark": "VII", "x": 865, "y": 685}, {"id": "luce", "label": "Città Luce", "mark": "VIII", "x": 785, "y": 873}, {"id": "terra", "label": "Città Terra", "mark": "IX", "x": 294, "y": 876}, {"id": "gravita", "label": "Città Gravità", "mark": "X", "x": 466, "y": 996}]);
 const MAP_W=1052,MAP_H=1494, frames=new Map();
 let stage,active,opener,map,art,layer,list,observer;
 const el=id=>document.getElementById(id);
 const root=el('root');
 if(!root)return;
 function mount(village){
  if(frames.has(village.id))return frames.get(village.id);
  if(!stage){
   stage=document.createElement('section');stage.hidden=true;stage.id='collaudo-fulmine';
   stage.setAttribute('aria-label','Prova dei territori della Campagna 2040');
   document.body.append(stage);
  }
  const url=village.id==='fulmine'?localCity:new URL(sharedCity);
  if(village.id!=='fulmine')url.searchParams.set('c',village.id);
  const scene=document.createElement('iframe');
  scene.title=village.label;scene.src=url.href;scene.allowFullscreen=true;scene.hidden=true;
  scene.dataset.territorio=village.id;stage.append(scene);
  frames.set(village.id,scene);
  return scene;
 }
 function enter(e,village){
  if(stage&&!stage.hidden)return;
  opener=e.currentTarget;
  active=mount(village);active.hidden=false;
  stage.hidden=false;root.inert=true;
  active.focus({preventScroll:true});
 }
 function exit(){
  if(!stage||stage.hidden||!active)return;
  const id=active.dataset.territorio;
  active.hidden=true;active=null;
  stage.hidden=true;root.inert=false;
  const available=b=>b?.isConnected&&!b.closest('[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden';
  const fallback=layer?.querySelector('[data-territorio="'+id+'"]');
  const restore=()=>{
   if(available(opener))opener.focus({preventScroll:true});
   else if(available(fallback))fallback.focus({preventScroll:true});
   else document.querySelector('.pull-grip')?.focus({preventScroll:true});
  };
  restore();
 }
 function fit(){
  if(!map?.isConnected||!art?.naturalWidth||!layer)return;
  const rect=art.getBoundingClientRect(), box=map.getBoundingClientRect();
  const scale=Math.min(rect.width/MAP_W,rect.height/MAP_H);
  if(!(scale>0))return;
  const xStart=rect.left-box.left+(rect.width-MAP_W*scale)/2;
  const yStart=rect.top-box.top+(rect.height-MAP_H*scale)/2;
  for(let i=0;i<villages.length;i++){
   const {x,y}=villages[i], b=layer.children[i];
   b.style.left=(xStart+x*scale)+'px';b.style.top=(yStart+y*scale)+'px';
  }
  // Give a comfortable list only if two 44px map targets may crowd each other.
  const compact=MAP_W*scale<255;
  if(list){list.hidden=!compact;if(!compact)list.open=false;}
 }
 function labelFor(village){
  return village.id==='fulmine'?'I · Entra a Città Fulmine':village.mark+' · Entra nel territorio '+village.label;
 }
 function control(village,inList=false){
  const button=document.createElement('button');button.type='button';
  button.dataset.territorio=village.id;button.setAttribute('aria-label',labelFor(village));
  const label=document.createElement('span');
  label.textContent=inList?village.mark+' · '+village.label:village.label;
  button.append(label);
  if(!inList){
   button.className='territorio-mappa';
   if(village.id==='fulmine')button.id='fulmine-mappa';
  }
  button.addEventListener('click',e=>enter(e,village));
  return button;
 }
 function prepareRoute(){
  const place=el('helios-pull-content'), image=place?.querySelector(':scope > img');
  if(!place||!image)return;
  if(map===place&&art===image&&layer?.parentElement===place)return;
  observer?.disconnect();
  layer?.remove();list?.remove();
  map=place;art=image;
  layer=document.createElement('nav');layer.className='territori-mappa';
  layer.setAttribute('aria-label','Territori della Campagna 2040');
  for(const village of villages)layer.append(control(village));
  list=document.createElement('details');list.className='territori-elenco';list.hidden=true;
  const summary=document.createElement('summary');summary.textContent='Elenco territori';
  const stack=document.createElement('ol');
  for(const village of villages){const row=document.createElement('li');row.append(control(village,true));stack.append(row);}
  list.append(summary,stack);
  place.append(layer,list);
  art.addEventListener('load',fit,{once:true});
  observer=new ResizeObserver(fit);observer.observe(place);observer.observe(art);fit();
 }
 window.addEventListener('message',e=>{
  if(e.origin!==origin||!active||e.source!==active.contentWindow||stage?.hidden)return;
  const data=e.data;
  if(data?.exit==='mappa'&&(data.type==='campagna2040:fulmine'||data.type==='campagna2040:territorio'))exit();
 });
 window.addEventListener('resize',fit,{passive:true});
 new MutationObserver(prepareRoute).observe(root,{subtree:true,childList:true});
 prepareRoute();
})();
