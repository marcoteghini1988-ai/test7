import {readFile,writeFile,copyFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
const [mode,path='.']=process.argv.slice(2),root=resolve(path);
if(process.env.ECLISSI_STAGE_ONLY!=='1'||(mode==='stage'&&basename(root)!=='dist-staging'))throw Error('Solo nel gioco di collaudo.');
const one=(body,from,to)=>{if(body.split(from).length!==2)throw Error('Arene: '+from.slice(0,100));return body.replace(from,()=>to);};
const patch=async (name,fn)=>{const file=join(root,name);await writeFile(file,fn(await readFile(file,'utf8')));};
if(mode==='source'){
 await patch('src/overhaul/ArenaOrbit.jsx',s=>one(s,'const height=.30*focal/depth;','const height=.226*focal/depth;'));
}else if(mode==='stage'){
 const css=await readFile(new URL('../home-return/ritorno-home.css',import.meta.url),'utf8').catch(()=>readFile(join(root,'fulmine/comandi-home.css'),'utf8').then(s=>s.slice(s.indexOf('/* Native Home/Hangar pictogram'))));
 const icon='<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 11 6 19v10h7v-7h5v7h7V19l-10-8Zm-12 9 12-11 13 11M13 4H3m4-3L3 4l4 4"/></svg>';
 const hud=`
 let stopHUD=()=>{};
 function arenaHUD(){
  const frames=[],observers=[];let host=null,hud=null,w=window,frame=0;
  try{while(w!==w.parent){
   const f=w.frameElement;if(!f)break;
   frames.push(f);w=w.parent;
   hud=w.document.querySelector('.pull-home-hud .helios-thread');
   if(hud){host=f;break;}
  }}catch{}
  if(!host||!hud)return ()=>{};
  const room=el.classList.contains('arena-luce-native')?'arena-luce':'arena-fulmine';
  host.dataset.internoImmersivo=room;
  const place=()=>{
   const origin=frames.reduce((n,f)=>n+f.getBoundingClientRect().top+f.clientTop,0);
   const bottom=Math.max(hud.getBoundingClientRect().bottom,...[...hud.querySelectorAll('.home-pilot-mark,.collaudo2040-zaino,.thread-repairs,.helios-settings')].map(e=>e.getBoundingClientRect().bottom));
   el.style.setProperty('--arena-hud-clear',Math.max(0,Math.ceil(bottom-origin))+'px');
  };
  const measure=()=>{place();cancelAnimationFrame(frame);frame=requestAnimationFrame(place);};
  const ob=new ResizeObserver(measure);ob.observe(hud);frames.forEach(f=>ob.observe(f));observers.push(ob);
  if(host.parentElement){
   const change=new MutationObserver(measure);change.observe(host.parentElement,{attributes:true,attributeFilter:['data-inside','style','hidden']});observers.push(change);
  }
  w.addEventListener('resize',measure,{passive:true});window.addEventListener('resize',measure,{passive:true});
  w.visualViewport?.addEventListener('resize',measure,{passive:true});
  measure();
  return ()=>{observers.forEach(o=>o.disconnect());cancelAnimationFrame(frame);w.removeEventListener('resize',measure);window.removeEventListener('resize',measure);
   w.visualViewport?.removeEventListener('resize',measure);
   if(host.dataset.internoImmersivo===room)delete host.dataset.internoImmersivo;
  };
 }
 `;
 const common=(s,isLuce)=>{
  const city=isLuce?'Città Luce':'Città Fulmine';
  s=one(s,`header.append(create('p','','${city}'),create('h2','',`,"header.append(create('h2','',");
  s=s.replace(/const exit=button\('fa-exit',[^\n]*\n exit\.title=[^\n]*\n exit\.innerHTML=[^\n]*/, `const exit=button('fa-exit eclissi-room-return','Torna in città');
 exit.title='Torna in città';
 exit.innerHTML=${JSON.stringify(icon)};`);
  if(!s.includes("const exit=button('fa-exit eclissi-room-return'"))throw Error('Uscita Arena non trovata.');
  s=s.replaceAll('a '+city,'in città').replaceAll('a Voltèra per','in città per');
  if(isLuce){
   const a=s.indexOf(' // Walk all frames'),b=s.indexOf(" const viewport=create",a);
   if(a<0||b<0)throw Error('Manca controllo Luce precedente');
   s=s.slice(0,a)+s.slice(b);s=s.replace('detachHUD();','').replace('attachHUD();','');
  }
  s=one(s," dialog=el;"," dialog=el;"+hud);
  s=one(s,"  el.close();el.remove();dialog=null;","  stopHUD();el.close();el.remove();dialog=null;");
  s=one(s,"el.showModal();app.dataset.arenaInterno='aperto';","el.showModal();stopHUD=arenaHUD();app.dataset.arenaInterno='aperto';");
  // Boot and fallback use the rendered frame of the exact approved GLB pair,
  // with the same focal length as the live projections, not alternate art.
  const model=isLuce
   ? {file:'vamor-eclisse.webp',x:268,y:433,width:233,pitch:.316,hY:510.9842}
   : {file:'soreno-voltillery.webp',x:268,y:387,width:208,pitch:.215,hY:420.0842};
  s=one(s," encounter.append(actors);",` const rest=create('img','fa-actor-preview');
 rest.alt='';rest.setAttribute('aria-hidden','true');
 rest.src=new URL(${JSON.stringify(model.file)},base).href;
 encounter.append(rest,actors);`);
  s=one(s,"if(ended||!paint)return;","if(ended)return;");
  s=one(s,"  paint(wrap(point,plans.length));\n  figures?.resize(w,h,ratio);",`  paint?.(wrap(point,plans.length));
  const size=Math.max(h*.59,w*.41)/531;
  rest.style.left=w*.5+(${model.x}-360)*size+'px';
  rest.style.top=h*${model.pitch}+(${model.y}-900*${model.pitch})*size+'px';
  rest.style.width=${model.width}*size+'px';
  figures?.resize(w,h,ratio);
  rest.hidden=!!figures&&actors.dataset.rendered==='true';`);
  s=one(s,"  const target=figures?.bossTarget(w,h);",`  const target=figures?.bossTarget(w,h)||{x:w*.5+(288.3514-360)*size,y:h*${model.pitch}+(${model.hY}-900*${model.pitch})*size,width:44,height:Math.max(44,63.2836*size+12)};`);
  const canTalk=isLuce ?"eligible(plans[0],current())":"(typeof onSorenoDuel==='function'||eligible(plans[0],current())||trialEligible(plans[0],current()))";
  if(!isLuce){
   s=one(s,"  duelSent=true;close();onSorenoDuel?.();","  const s=current(),go=typeof onSorenoDuel==='function'?onSorenoDuel:eligible(plans[0],s)?()=>challenge('boss'):trialEligible(plans[0],s)?()=>trial('boss'):null;if(!go)return;\n  duelSent=true;close();go();");
   s=one(s,"if(line===-1&&typeof onSorenoDuel==='function')advance();",`if(line===-1){if(${canTalk})advance();else block();}`);
   s=one(s,"fired=now;if(eligible(p,s))challenge(p.id);else trial(p.id);","fired=now;if(p.id==='boss')advance();else if(eligible(p,s))challenge(p.id);else trial(p.id);");
  }else{
   s=one(s,"if(line===-1&&eligible(plans[0],current()))advance();",`if(line===-1){if(${canTalk})advance();else block();}`);
  }
  s=s.replace(/  bossTap\.hidden=!target\|\|[^;]+;/,"  bossTap.hidden=phase()!=='prima'||!speech.hidden||!info.hidden;").replace(/  bossTap\.hidden=!intro\|\|[^;]+;/,"  bossTap.hidden=!intro||talking||!info.hidden;");
  s=one(s,"   modelStatus.textContent=figuresError?'La scena 3D non si è caricata. Riapri l’Arena per riprovare.':'Caricamento dell’Arena…';","   modelStatus.hidden=talking||!notice||!info.hidden;modelStatus.textContent=notice;");
  s=one(s," refresh();viewport.focus({preventScroll:true});return true;"," refresh();resize();viewport.focus({preventScroll:true});return true;");
  return s;
 };
 const chrome=`
/* Native Home control and transparent player strip, both above the arena sky. */
:root body dialog.fa-room[open] button.fa-exit.eclissi-room-return:not([hidden]){
 top:max(calc(var(--arena-hud-clear,0px) + 7px),calc(env(safe-area-inset-top,0px) + 7px))!important;
 left:max(9px,env(safe-area-inset-left,0px))!important;bottom:auto!important;z-index:8
}
:root body dialog.fa-room[open] .fa-sign{
 top:max(calc(var(--arena-hud-clear,0px) + 7px),calc(env(safe-area-inset-top,0px) + 7px))!important;
 min-height:46px;display:grid;align-content:center;
 width:min(calc(100% - 115px),520px)
}
.fa-room .fa-actor-preview{position:absolute;height:auto;max-width:none;pointer-events:none;z-index:1}
:root body dialog.fa-room .fa-sign h2{margin:0;font:700 clamp(15px,4.2vw,24px)/1.16 Georgia,serif}
`;
 // The Luce action belongs to the physical door, as in the other arenas.
 // Keep the text status for genuine progression locks, but no secondary action menu.
 const orbitClean=`
.arena-luce-native .fa-action{display:none!important}
.arena-luce-native[data-fase=aperta] .fa-rostrum{pointer-events:none}
.arena-luce-native[data-fase=aperta] .fa-info{pointer-events:auto}
`;
 await Promise.all([
  copyFile(new URL('./soreno-voltillery.webp',import.meta.url),join(root,'fulmine/arena/soreno-voltillery.webp')),
  copyFile(new URL('./vamor-eclisse.webp',import.meta.url),join(root,'campagna/arena-luce/vamor-eclisse.webp')),
  patch('fulmine/arena/orbit.js',s=>one(s,'const person=workers[i];if(!person)return [];','const person=workers?.[i];if(!person)return [];')),
  patch('fulmine/arena/scene.js',s=>common(s,false)),
  patch('fulmine/arena/scene.css',s=>s+'\n'+css+chrome),
  patch('campagna/arena-luce/room.js',s=>common(s,true)),
  patch('campagna/arena-luce/room.css',s=>s+'\n'+css+chrome+orbitClean)
 ]);
}else throw Error('Arene: usare source o stage.');
