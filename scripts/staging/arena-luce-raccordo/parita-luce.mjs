import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const root=resolve(process.argv[2]||'.');
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Arena Luce/parità: '+a.slice(0,95));return s.replace(a,()=>b);};
const city=join(root,'campagna','arena-luce'), ful=join(root,'fulmine','arena');
const territory=join(root,'campagna','territorio.js');
const native=await readFile(join(ful,'scene.js'),'utf8');
let s=native.replaceAll('Arena di Voltillery','Arena di Eclisse Reale').replaceAll('Soreno Nerqavol','Vamor Vemarquil')
 .replaceAll('Voltillery','Eclisse Reale').replaceAll('Voltèra','Città Luce').replaceAll('Città Fulmine','Città Luce').replaceAll('di Fulmine','di Luce').replaceAll('Crediti Fulmine','Crediti Luce').replaceAll(' · Fulmine',' · Luce').replaceAll('Guaritore di Flotta','Sacrificatore degli Scarti');
s=one(s,"'use strict';","'use strict';\nif(window.__eclissiStageStorage!==true)return;");
s=one(s, " {id:9,tier:'Facile',name:'Ufficiale del reattore'", " {id:1,tier:'Facile',name:'Ingresso occidentale'");
s=one(s, " {id:3,tier:'Media',name:'Tecnico del sacrificio'", " {id:5,tier:'Media',name:'Ingresso centrale'");
s=one(s, " {id:1,tier:'Difficile',name:'Juqelvessa'", " {id:9,tier:'Difficile',name:'Ingresso orientale'");
s=one(s, "{9:15,3:30,1:45}","{1:15,5:30,9:45}");
s=one(s,"const el=create('dialog','fa-room');", "const el=create('dialog','fa-room arena-luce-native');");
s=one(s, "const portrait=create('img','fa-speech-portrait');portrait.alt='';", "const portrait=create('img','fa-speech-portrait');portrait.alt='';portrait.hidden=true;");
s=one(s, "   if(!portrait.src)portrait.src=new URL('./soreno.webp',base).href;\n", "");
s=one(s, " 'Prima che prendessi Eclisse Reale, questa città dipendeva da una sola macchina per tenere accese le luci.',\n 'Ora tutti vogliono che la riporti nella Cripta. Tu vuoi riprendertela? Vieni a prenderla.'", " 'L’Eclisse Reale custodisce il riflesso della valle. Ora è nelle mie mani.',\n 'Se vuoi restituirla alla Cripta, vieni a prendertela.'");
s=one(s, "if(duelSent||ended||phase()!=='prima')return;", "if(duelSent||ended||phase()!=='prima'||!eligible(plans[0],current()))return;");
s=one(s,"  duelSent=true;close();onSorenoDuel?.();","  duelSent=true;if(typeof onSorenoDuel==='function')onSorenoDuel();else challenge('boss');line=-1;refresh();");
s=one(s,"if(line===-1&&typeof onSorenoDuel==='function')advance();","if(line===-1&&eligible(plans[0],current()))advance();");
s=one(s,"  roster.hidden=intro;","  roster.hidden=talking||(intro&&!!figures&&can&&!figuresError);");
s=one(s,"  bossTap.hidden=!intro||talking||!figures||typeof onSorenoDuel!=='function';","  bossTap.hidden=!intro||talking||!figures||!can;");
s=one(s,"  bossTap.hidden=!target||phase()!=='prima'||!speech.hidden||typeof onSorenoDuel!=='function';","  bossTap.hidden=!target||phase()!=='prima'||!speech.hidden||!eligible(plans[0],current());");
s=one(s,"  if(!load)void startOrbit();","  if(!load)void startOrbit();else if(paint)paint(wrap(point,plans.length));");
s=one(s,"  fired=now;if(eligible(p,s))challenge(p.id);else trial(p.id);","  fired=now;if(eligible(p,s)){if(p.id==='boss')advance();else challenge(p.id);}else trial(p.id);");
s=one(s,"  if(intro){\n   modelStatus.hidden=talking||(!figuresError&&!!figures);","  if(intro){\n   modelStatus.hidden=talking||(!figuresError&&!!figures)||!roster.hidden;");
const offset=`
 // Walk all frames to the component that actually owns the player toolbar.
 const frames=[];let host=null,hud=null,w=window,watcher=null;
 try{
  while(w!==w.parent){
   const f=w.frameElement;if(!f)break;
   frames.push(f);w=w.parent;
   hud=w.document.querySelector('.pull-home-hud .helios-thread');
   if(hud){host=f;break;}
  }
 }catch{}
 function layoutHUD(){
  if(!host||!hud)return;
  const origin=frames.reduce((n,f)=>n+f.getBoundingClientRect().top+f.clientTop,0);
  const hudBottom=Math.max(hud.getBoundingClientRect().bottom,...[...hud.querySelectorAll('.home-pilot-mark,.collaudo2040-zaino,.thread-repairs,.helios-settings')].map(e=>e.getBoundingClientRect().bottom));
  el.style.setProperty('--luce-arena-clear',Math.max(0,Math.ceil(hudBottom-origin))+'px');
 }
 function attachHUD(){
  if(!host||!hud)return;
  host.dataset.internoImmersivo='arena-luce';
  watcher=new ResizeObserver(layoutHUD);
  watcher.observe(hud);frames.forEach(f=>watcher.observe(f));
  w.addEventListener('resize',layoutHUD,{passive:true});window.addEventListener('resize',layoutHUD,{passive:true});
  layoutHUD();requestAnimationFrame(layoutHUD);
 }
 function detachHUD(){
  watcher?.disconnect();
  w.removeEventListener('resize',layoutHUD);window.removeEventListener('resize',layoutHUD);
  if(host?.dataset.internoImmersivo==='arena-luce')delete host.dataset.internoImmersivo;
 }
`;
s=one(s," dialog=el;"," dialog=el;"+offset);
s=one(s,"  el.close();el.remove();dialog=null;","  detachHUD();el.close();el.remove();dialog=null;");
s=one(s," document.body.append(el);el.showModal();app.dataset.arenaInterno='aperto';"," document.body.append(el);el.showModal();attachHUD();app.dataset.arenaInterno='aperto';");
s=one(s,'window.FulmineArena=Object.freeze({open});',`
window.LuceArena=Object.freeze({open(o){
 const go=id=>o.challenge(id);
 return open({progress:()=>{
    const r=o.state();
    return {won:r.wonCount,bossDefeated:r.won,bossAvailable:r.boss,restored:r.restored,
      crossCity:r.crossCity,available:[1,5,9].filter(o.available),elementArena:true};
  },challenge:go, onSorenoDuel:()=>go('boss'),onClose:o.close});
 },refresh:()=>app.dispatchEvent(new Event('fulmine:arena-progress')),get opened(){return !!dialog?.isConnected;}});
`);
const css=(await readFile(join(ful,'scene.css'),'utf8'))+`
/* Same arena chrome and the same controls as Fulmine, with the original Luce plate. */
.arena-luce-native .fa-panorama::after{background:linear-gradient(180deg,#131e2160,transparent 28% 66%,#28221b9f);background-size:auto}
.arena-luce-native .fa-sky{background:#596e76 url('./ambulacro-spento.webp') center /cover no-repeat}
.arena-luce-native .fa-sign{top:calc(var(--luce-arena-clear,env(safe-area-inset-top,0px)) + 9px);width:min(calc(100vw - 106px),38rem)}
.arena-luce-native button.fa-exit{top:calc(var(--luce-arena-clear,env(safe-area-inset-top,0px)) + 7px)}
.arena-luce-native button.fa-door{left:var(--luce-arena-varco-x,50%);top:var(--luce-arena-varco-y,56%);height:var(--luce-arena-varco-h,11%);width:clamp(70px,12dvh,130px);border-radius:0;padding:0 6px}
.arena-luce-native .fa-door-name{display:block;width:max-content;max-width:100%;margin:auto;text-shadow:0 1px 5px #090a0d,0 1px 2px #090a0d}
.arena-luce-native .fa-speech{display:block}.arena-luce-native .fa-speech-copy{display:flow-root}
`;
const gltf='https://raw.githubusercontent.com/marcoteghini1988-ai/test7/834c1bb60e4cf7021c1141795c2d004a572ae709/public/world2475/assets/';
let models=await readFile(join(ful,'encounter3d.js'),'utf8');
models=one(models,"['soreno.glb',-.197,0,floorDepth.soreno,.174,.18,false]","['"+gltf+"character-art-compact/boss-character-17.glb',-.197,0,floorDepth.soreno,.174,.18,false]");
models=one(models,"['voltillery.glb',.156,.027,floorDepth.voltillery,.085,-.37,true]","['"+gltf+"mother-art-compact/L01-Leggendaria.glb',.156,.027,floorDepth.voltillery,.085,-.37,true]");
models=one(models,"camera.setViewOffset(width,height,0,height*.285,width,height);","camera.setViewOffset(width,height,0,height*.184,width,height);");
let t=await readFile(territory,'utf8');
t=one(t,"state:()=>({won:wonBoss,restored:wonBoss&&restored.has(it.id),boss:!!ponte?.available('boss')}),","state:()=>({won:wonBoss,restored:wonBoss&&restored.has(it.id),boss:!!ponte?.available('boss'),wonCount:wins.size,crossCity:!!ponte?.active}),");
await Promise.all([
 writeFile(territory,t),writeFile(join(city,'room.js'),s),writeFile(join(city,'room.css'),css),
 writeFile(join(city,'encounter3d.js'),models),copyFile(new URL('./parita-orbita.js',import.meta.url),join(city,'orbit.js'))
]);
