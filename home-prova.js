/* Demo-only Home view. Assets derive from test7 76290c2, ExplorationHome.jsx
 * and its approved CryptExterior.jsx. No saving or progression here. */
(() => {
 'use strict';
 let serial=0;
 const W=1024,H=1536;
 const svgNS='http://www.w3.org/2000/svg';
 const paths={
   floor:'M -22 1376 C 36 1375 98 1400 140 1427 C 185 1455 221 1463 267 1460 C 315 1457 348 1439 378 1408 C 405 1380 429 1344 447 1316 C 454 1305 459 1294 460 1285',
   threshold:'M 459.9 1286 C 460.8 1278.5 462.3 1272.5 465 1261'
 };
 const art=(filename)=>globalThis.__SIX_ART__?.[filename]||'./art/'+filename;
 function element(tag,className='',content=''){
   const n=document.createElement(tag);if(className)n.className=className;if(content)n.textContent=content;return n;
 }
 function point(n,x,y){n.style.left=(100*x/W)+'%';n.style.top=(100*y/H)+'%';}
 function picture(name,label,x,y,w,h){
   const el=new Image();el.src=art(name);el.alt=label;el.draggable=false;
   if(x!=null){point(el,x,y);el.style.width=(w/W*100)+'%';el.style.height=(h/H*100)+'%';}
   return el;
 }
 function svgNode(name,attrs={}){
   const node=document.createElementNS(svgNS,name);
   Object.entries(attrs).forEach(([k,v])=>node.setAttribute(k,v));return node;
 }
 function cable(d,id,door=false){
   const root=svgNode('svg',{viewBox:'0 0 1024 1536',preserveAspectRatio:'none','aria-hidden':'true',class:'fulmine-home-condotto'+(door?' fulmine-home-soglia':'')});
   const defs=svgNode('defs');
   const glow=svgNode('filter',{id:'fulmine-home-glow-'+id,x:'-30%',y:'-60%',width:'160%',height:'230%',colorInterpolationFilters:'sRGB'});
   glow.append(svgNode('feGaussianBlur',{stdDeviation:door?'3.2':'3.8'}));defs.append(glow);root.append(defs);
   const p=(cls,width,extra={})=>svgNode('path',{d,class:cls,'stroke-width':width,...extra});
   const cast=p('fhc-shadow',door?13:19);
   cast.setAttribute('transform',door?'translate(1 1.8)':'translate(2.4 3.2)');
   const shell=p('fhc-copper-outline',door?9.5:15);
   const tube=p('fhc-copper',door?8:12.3);
   const inset=p('fhc-inset',door?4.7:7);
   const lit=p('fhc-glow',door?13:21,{filter:'url(#fulmine-home-glow-'+id+')'});
   const sheen=p('fhc-lumen',door?3.5:5.2);
   const spark=p('fhc-current',door?2.5:3.1,{pathLength:'100'});
   const ring=p('fhc-flare',door?1.6:2);
   ring.setAttribute('transform',door?'translate(-1.1 -0.5)':'translate(-2 -1.05)');
   root.append(cast,shell,tube,ring,inset,lit,sheen,spark);
   if(!door){
     const length=shell.getTotalLength();
     const stops=[.15,.26,.38,.50,.61,.73,.85,.96];
     const clamps=stops.map(f=>{
       const a=shell.getPointAtLength(f*length),b=shell.getPointAtLength(f*length+1);
       const rotation=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
       return svgNode('rect',{x:a.x-4,y:a.y-7.5,width:8,height:15,rx:1.9,transform:'rotate('+rotation+' '+a.x+' '+a.y+')',class:'fhc-clamp'});
     });
     inset.before(...clamps);
   }else{
     const o=svgNode('g',{transform:'translate(465 1260) rotate(13)'});
     o.append(svgNode('rect',{x:-8,y:-6,width:16,height:12,rx:2,class:'fhc-socket'}),svgNode('rect',{x:-5,y:-3.2,width:10,height:6.4,rx:1.15,class:'fhc-socket-core'}));
     root.append(o);
   }
   return root;
 }
 function create(container,{onEnterCity}={}){
   if(!container?.append) return null;
   const root=element('section','fulmine-home');
   root.setAttribute('aria-label','Mappa della Home');
   root.dataset.acceso='false';
   const map=element('div','fulmine-home-map');
   const bg=picture('home-valle.webp','');bg.className='fulmine-home-painting';
   const threshold=picture('home-cripta.webp','',305,1155,320,150);threshold.className='fulmine-home-cripta';
   const id=++serial;
   map.append(bg,cable(paths.floor,id+'-p'),threshold,cable(paths.threshold,id+'-t',true));
   const city=element('button','fulmine-home-city');
   city.type='button';
   city.setAttribute('aria-label','Entra a Città Fulmine');
   const bolt=svgNode('svg',{viewBox:'0 0 25 27',width:23,height:25,'aria-hidden':'true'});
   bolt.append(svgNode('path',{d:'M5 8 12.5 2 20 8v12l-7.5 5L5 20Z',class:'fhc-city-shield'}),svgNode('path',{d:'M13.5 4.9 9 13h3l-1 7 6-9h-3.5l.8-6.1Z',class:'fhc-city-bolt'}));
   const cityText=element('span','fulmine-home-city-text');
   cityText.append(element('strong','','Città Fulmine'),element('small','','Entra in città'));
   city.append(bolt,cityText,element('span','fulmine-home-city-chevron','›'));
   city.lastChild.setAttribute('aria-hidden','true');
   // The hotspot stays on the stone approach (not the distant decorative portal).
   point(city,340,1438);
   city.addEventListener('click',()=>onEnterCity?.());
   map.append(city);
   const name=element('div','fulmine-home-crypt-name');
   name.append(element('i','fulmine-home-crypt-dot'),element('span','','Cripta'));
   name.firstChild.setAttribute('aria-hidden','true');
   point(name,521,1301);map.append(name);
   const fade=element('div','fulmine-home-shade');
   fade.setAttribute('aria-hidden','true');
   const header=element('div','fulmine-home-header');
   header.append(element('span','','HOME'),element('h2','','Mappa'));
   const state=element('p','fulmine-home-state');state.setAttribute('role','status');
   root.append(map,fade,header,state);container.append(root);
   function fit(){
     const w=root.clientWidth,h=root.clientHeight;
     if(!w||!h)return;
     // Bottom alignment keeps the original Cripta and the full local route
     // visible on tall phones, split/flat foldables and desktop screens.
     // Super-wide layouts use a taller scene panel to avoid hiding the crypt.
     const s=Math.max(h/H,Math.min(w/W,h/550));
     map.style.width=(s*W)+'px';map.style.height=(s*H)+'px';
   }
   const observer=(typeof ResizeObserver==='function')?new ResizeObserver(fit):null;
   observer?.observe(root);
   window.addEventListener('resize',fit,{passive:true});
   fit();
   function render({acceso=false}={}){
     const powered=acceso===true;
     root.dataset.acceso=String(powered);
     state.textContent=powered?'Il condotto di Fulmine alimenta la Cripta.':'Condotto di Fulmine spento.';
     fit();
   }
   render();
   return {render,root,destroy(){observer?.disconnect();window.removeEventListener('resize',fit);root.remove();}};
 }
 globalThis.FulmineHome={create};
})();
