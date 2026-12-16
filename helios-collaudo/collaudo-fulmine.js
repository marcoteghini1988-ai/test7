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
  const make=(p,tag,attributes={})=>{
   const n=doc.createElementNS(svgNS,tag);
   for(const [k,v] of Object.entries(attributes))n.setAttribute(k,v);
   p.append(n);return n;
  };
  if(!ground?.isConnected){
   const style=doc.createElement('style');style.textContent=`
     #fulmine-condotto-helios{position:absolute;inset:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:2}
     main.interior #fulmine-condotto-helios,#fulmine-condotto-helios[hidden]{display:none}
     #fulmine-condotto-helios path{fill:none;stroke-linecap:round;stroke-linejoin:round}
     #fulmine-condotto-helios .impulso{stroke-dasharray:13 95;animation:fulmine-helios 2.8s linear infinite}
     @keyframes fulmine-helios{to{stroke-dashoffset:-108}}
     @media(prefers-reduced-motion:reduce){#fulmine-condotto-helios .impulso{animation:none}}
   `;
   doc.head.append(style);
   ground=doc.createElementNS(svgNS,'svg');ground.id='fulmine-condotto-helios';ground.setAttribute('role','img');ground.setAttribute('aria-label','Condotto di Fulmine attivo verso la Cripta');
   const conduit=make(ground,'g',{class:'condotto-helios-linea'});
   for(const [color,size,opacity,cl] of [['#262521',7.9,.78,'sede'],['#95704f',5.8,1,'cavo'],['#4fc6ee',9,.18,'alone'],['#6ad7ff',2.45,.98,'nucleo'],['#e1faff',2.02,.92,'impulso']]){
    make(conduit,'path',{stroke:color,'stroke-width':size,opacity,class:cl,pathLength:108});
   }
   const clamps=make(ground,'g',{class:'condotto-helios-fissaggi'});
   for(let i=0;i<5;i++){
    const g=make(clamps,'g');make(g,'rect',{x:-2.2,y:-3.35,width:4.4,height:6.7,rx:.7,fill:'#765c45',stroke:'#c5a17c','stroke-width':.62});
    make(g,'path',{d:'M -1.35 -2.5 L 1.35 -2.5 M -1.35 2.55 L 1.1 2.55',stroke:'#d6ba94','stroke-width':.42,opacity:.8});
   }
   const terminal=make(ground,'g',{class:'condotto-helios-soglia'});
   make(terminal,'rect',{x:-3.8,y:-3,width:7.6,height:6,rx:1,fill:'#3c382a',stroke:'#bd9666','stroke-width':.72});
   make(terminal,'rect',{x:-2.15,y:-1.6,width:4.3,height:3.2,rx:.45,fill:'#b1efff'});
   main.append(ground);
  }
  ground.removeAttribute('hidden');
  const box=main.getBoundingClientRect(), r=crypt.getBoundingClientRect();
  if(!box.width||!r.width)return;
  const w=box.width,h=box.height,x=r.left-box.left+r.width*.166,y=r.top-box.top+r.height*.89;
  const stamp=[w,h,x,y].map(n=>n.toFixed(2)).join('|');if(ground.dataset.projection===stamp)return;
  ground.dataset.projection=stamp;
  ground.setAttribute('viewBox','0 0 '+w+' '+h);
  const scale=Math.min(1.13,Math.max(.82,h/720));
  const narrow=w/h<.70, contactY=h*(narrow?.902:.910),bankX=x+68*scale,turnX=x+31*scale;
  const bankY=Math.min(contactY,y+56*scale);
  // Comes from beyond the stone bridge; follows its landward edge, then
  // turns gently onto the limestone entrance path. Ends in the doorway.
  const d=`M ${w+.7} ${Math.min(h*(narrow?.900:.913),bankY+(narrow?4:12)*scale)} C ${w*.86} ${bankY+(narrow?-2:4)*scale} ${Math.max(w*.65,bankX+25*scale)} ${bankY-13*scale} ${bankX} ${bankY} Q ${turnX+3*scale} ${bankY+7*scale} ${turnX} ${y+35*scale} Q ${x+24*scale} ${y+14*scale} ${x} ${y}`;
  const paths=ground.querySelectorAll('.condotto-helios-linea path');
  for(const path of paths){
   path.setAttribute('d',d);
   const widths={'sede':7.9,'cavo':5.8,'alone':9,'nucleo':2.45,'impulso':2.02};
   path.setAttribute('stroke-width',widths[path.getAttribute('class')]*scale);
  }
  const curve=paths[0],length=curve.getTotalLength();
  [.15,.34,.52,.70,.87].forEach((part,i)=>{
   const a=curve.getPointAtLength(part*length),b=curve.getPointAtLength(part*length+1);
   const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
   ground.querySelector('.condotto-helios-fissaggi').children[i].setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${angle}) scale(${scale})`);
  });
  const a=curve.getPointAtLength(Math.max(0,length-1));
  ground.querySelector('.condotto-helios-soglia').setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(y-a.y,x-a.x)*180/Math.PI}) scale(${scale})`);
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
