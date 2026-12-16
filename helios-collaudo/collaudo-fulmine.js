/* Anteprima Campagna 2040: innesto sulla Home Helios del gioco, non una seconda Home. */
(() => {
 'use strict';
 const origin=location.origin;
 const localCity=new URL('./fulmine/index.html?vista=citta&cornice=helios&ed=voltillery1',document.currentScript.src);
 const modernCrypto=typeof crypto.randomUUID==='function';
 if(!modernCrypto)return;
 let city, stage, opener, route, balanceObserver;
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
 function exit(){
  if(!stage||stage.hidden)return;
  stage.hidden=true;el('root').inert=false;
  if(opener?.isConnected)opener.focus({preventScroll:true});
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
 window.addEventListener('message',e=>{
  if(e.origin!==origin||e.source!==city?.contentWindow||e.data?.type!=='campagna2040:fulmine')return;
  if(e.data.exit==='mappa')exit();
 });
 window.addEventListener('resize',fit);
 new MutationObserver(prepareRoute).observe(el('root'),{subtree:true,childList:true});
})();
