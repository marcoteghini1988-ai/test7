(() => {
 'use strict';
 const cities = new Set(['fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra','gravita']);
 const slug = new URLSearchParams(location.search).get('c');
 if (!cities.has(slug)) return;
 const app = document.querySelector('#app'), stage = document.querySelector('#stage'),
       backdrop = document.querySelector('#sfondo'), foreground = document.querySelector('#occlusione-primo-piano'),
       foes = document.querySelector('#personaggi');
 if (!app || !stage || !backdrop || !foreground || !foes) return;
 const reduced = matchMedia('(prefers-reduced-motion: reduce)'), baseURL = new URL('./citta/'+slug+'/', location.href);
 const hostFrame = window.frameElement;
 const planes = new Map(), css = document.createElement('style');
 css.textContent = 'html[data-moto-pausa=true] [data-piano-moto],html[data-moto-pausa=true] [data-piano-moto] *{animation-play-state:paused!important}';
 document.head.append(css);
 let instance, started = false, inView = false, suspended = false, closed = false, last;
 function plane(name) {
   if (name !== 'ambiente' && name !== 'scena') throw new TypeError('Piano di animazione non disponibile');
   if (!planes.has(name)) {
     const node = document.createElement('div');
     node.dataset.pianoMoto = name;
     node.setAttribute('aria-hidden', 'true');
     Object.assign(node.style,{position:'absolute',inset:'0',width:'100%',height:'100%',overflow:'clip',pointerEvents:'none',zIndex:name==='ambiente'?'1':'2'});
     if (name==='ambiente') stage.insertBefore(node, stage.querySelector('#strutture'));
     else stage.insertBefore(node, foes);
     planes.set(name,node);
   }
   return planes.get(name);
 }
 function pause(force=false){
   const next=closed || suspended || reduced.matches || document.hidden || !!hostFrame?.hidden || !inView || stage.hidden || app.dataset.scena!=='citta';
   if(!force && next===last)return;
   last=next;
   document.documentElement.dataset.motoPausa=String(next);
   try{instance?.setPaused?.(next);}catch(e){console.warn('Sospensione animazione',slug,e);}
 }
 const watcher=new MutationObserver(()=>{pause();void init();});
 watcher.observe(stage,{attributes:true,attributeFilter:['hidden']});
 watcher.observe(app,{attributes:true,attributeFilter:['data-scena','data-citta']});
 if(hostFrame)watcher.observe(hostFrame,{attributes:true,attributeFilter:['hidden']});
 const io = new IntersectionObserver(([event]) => {inView=!!event?.isIntersecting;pause();}, {threshold:0.01});
 io.observe(stage);
 document.addEventListener('visibilitychange',()=>pause());
 reduced.addEventListener('change',()=>pause());
 window.addEventListener('pagehide',event=>{
   if(event.persisted){suspended=true;pause();return;}
   closed=true;watcher.disconnect();io.disconnect();pause();
   try{instance?.destroy?.();}catch(e){console.warn('Chiusura animazione',slug,e);}
 });
 window.addEventListener('pageshow',()=>{suspended=false;pause();});
 async function init(){
   if(closed || started || stage.hidden || app.dataset.citta!==slug)return;
   started=true;
   try{
     const effect=await import(new URL('motion.js',baseURL).href);
     if(closed) return;
     if(typeof effect.mount!=='function')throw new Error('montaggio non disponibile');
     instance=await effect.mount({app,stage,backdrop,baseURL,plane,getCentralLevel:()=>{
       const level=Number(app.dataset.livello);
       return Number.isInteger(level)&&level>=0&&level<=3?level:0;
     }});
     if(closed){instance?.destroy?.();return;}
     app.dataset.motoCitta='attivo';
   }catch(e){app.dataset.motoCitta='non-disponibile';for(const el of planes.values())el.remove();planes.clear();console.warn('Animazione locale',slug,e);}
   pause(true);
 }
 pause();
 void init();
})();
