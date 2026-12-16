/* Anteprima Campagna 2040: innesto sulla Home Helios del gioco, non una seconda Home. */
(() => {
 'use strict';
 const origin=location.origin;
 const localCity=new URL('./fulmine/index.html?vista=citta&cornice=helios',document.currentScript.src);
 const modernCrypto=typeof crypto.randomUUID==='function';
 if(!modernCrypto)return;
 let city, stage, opener, powered=false, route, balanceObserver, ground, groundFrame;
 const svgNS='http://www.w3.org/2000/svg';
 function el(id){return document.getElementById(id);}
 function mountCity(){
  if(city)return;
  stage=document.createElement('section');stage.hidden=true;stage.id='collaudo-fulmine';
  stage.setAttribute('aria-label','Prova di Città Fulmine');
  city=document.createElement('iframe');city.title='Città Fulmine';city.src=localCity;city.allowFullscreen=true;
  stage.append(city);document.body.append(stage);
 }
 function enter(e){
  if(e) opener=e.currentTarget;
  mountCity();stage.hidden=false;el('root').inert=true;
  city.focus({preventScroll:true});
 }
 function exit(view){
  if(!stage||stage.hidden)return;
  stage.hidden=true;el('root').inert=false;
  if(view==='cripta'){
   const grip=document.querySelector('.pull-grip[aria-expanded=true]');
   if(grip)grip.click();
   requestAnimationFrame(()=>document.querySelector('.approved-village-city')?.focus({preventScroll:true}));
  }else if(opener?.isConnected){opener.focus({preventScroll:true});}
 }
 function fit(){
  if(!route?.isConnected)return;
  const container=route.parentElement, art=container.querySelector('img');
  if(!art?.naturalWidth)return;
  const rect=art.getBoundingClientRect(), box=container.getBoundingClientRect();
  const scale=Math.min(rect.width/art.naturalWidth,rect.height/art.naturalHeight);
  const xStart=rect.left-box.left+(rect.width-art.naturalWidth*scale)/2;
  const yStart=rect.top-box.top+(rect.height-art.naturalHeight*scale)/2;
  route.style.left=(xStart+608*scale)+'px';route.style.top=(yStart+194*scale)+'px';
  route.style.width=Math.max(54,184*scale)+'px';
  route.style.height=Math.max(44,131*scale)+'px';
 }
 function prepareRoute(){
  const place=el('helios-pull-content');if(!place||route?.parentElement===place)return;
  route=document.createElement('button');route.type='button';route.id='fulmine-mappa';route.setAttribute('aria-label','I · Entra a Città Fulmine');
  const label=document.createElement('span');label.textContent='Città Fulmine';route.append(label);
  route.addEventListener('click',enter);place.append(route);
  const art=place.querySelector('img');art.addEventListener('load',fit,{once:true});
  balanceObserver?.disconnect();balanceObserver=new ResizeObserver(fit);balanceObserver.observe(place);balanceObserver.observe(art);fit();
 }
 function drawGround(){
  const frame=document.querySelector('.approved-village-city');
  if(frame!==groundFrame){ground?.remove();ground=null;groundFrame=frame;}
  if(!powered||!frame){ground?.setAttribute('hidden','');return;}
  const doc=frame.contentDocument, main=doc?.querySelector('main'), crypt=main?.querySelector('img[data-plot="museum"]');
  if(!main||!crypt)return;
  if(!ground?.isConnected){
   const style=doc.createElement('style');style.textContent='#fulmine-condotto-helios{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:2}main.interior #fulmine-condotto-helios,#fulmine-condotto-helios[hidden]{display:none}#fulmine-condotto-helios path{fill:none;stroke-linecap:round;stroke-linejoin:round}#fulmine-condotto-helios .impulso{stroke-dasharray:6 21;animation:fulmine-helios 1.65s linear infinite}@keyframes fulmine-helios{to{stroke-dashoffset:-27}}@media(prefers-reduced-motion:reduce){#fulmine-condotto-helios .impulso{animation:none}}';
   doc.head.append(style);
   ground=doc.createElementNS(svgNS,'svg');ground.id='fulmine-condotto-helios';ground.setAttribute('role','img');ground.setAttribute('aria-label','Condotto di Fulmine attivo verso la Cripta');
   for(const [color,size,opacity,cl] of [['#172b39',8,.76,''],['#31aaff',10,.26,''],['#63caff',3.4,.95,''],['#e1faff',2.2,1,'impulso']]){
    const path=doc.createElementNS(svgNS,'path');path.setAttribute('stroke',color);path.setAttribute('stroke-width',size);path.setAttribute('opacity',opacity);path.setAttribute('pathLength','108');if(cl)path.setAttribute('class',cl);ground.append(path);
   }
   main.append(ground);
  }
  ground.removeAttribute('hidden');
  const box=main.getBoundingClientRect(), r=crypt.getBoundingClientRect();
  if(!box.width||!r.width)return;
  const w=box.width,h=box.height,x=r.left-box.left+r.width*.145,y=r.top-box.top+r.height*.89;
  ground.setAttribute('viewBox','0 0 '+w+' '+h);
  const d=`M ${w+.5} ${h*.894} C ${w*.9} ${h*.886} ${Math.max(w*.65,x+144)} ${y+53} ${x+42} ${y+57} Q ${x+17} ${y+55} ${x+24} ${y+29} Q ${x+23} ${y+11} ${x} ${y}`;
  for(const path of ground.children)path.setAttribute('d',d);
 }
 window.addEventListener('message',e=>{
  if(e.origin!==origin||e.source!==city?.contentWindow||e.data?.type!=='campagna2040:fulmine')return;
  if(typeof e.data.powered==='boolean'){powered=e.data.powered;drawGround();}
  if(e.data.exit==='mappa'||e.data.exit==='cripta')exit(e.data.exit);
 });
 window.addEventListener('resize',()=>{fit();drawGround();});
 new MutationObserver(()=>{prepareRoute();drawGround();}).observe(el('root'),{subtree:true,childList:true});
 let prev=0;
 function pulse(t){if(powered&&t-prev>100){drawGround();prev=t;}requestAnimationFrame(pulse);}
 requestAnimationFrame(pulse);
})();
