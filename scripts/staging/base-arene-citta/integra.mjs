import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Arene città: aggancio non univoco: '+a.slice(0,100));return s.replace(a,b);};
export const SUPPORTED=Object.freeze(['fuoco','acqua','ombra','metallo','ghiaccio','vento','luce','terra']);
export const TIERS=Object.freeze({1:{name:'Facile',amount:15},5:{name:'Media',amount:30},9:{name:'Difficile',amount:45}});
export function patchBridge(s){
 const a="active==='fulmine'&&globalThis.__eclissiStageStorage===true&&event.data?.type==='campagna2040:arena-elementale'";
 const b="el.volteraArenaReward?.accept(opponent,attempt)";
 return one(one(s,a,`(['fulmine',${SUPPORTED.map(i=>JSON.stringify(i)).join(',')}].includes(active))&&globalThis.__eclissiStageStorage===true&&event.data?.type==='campagna2040:arena-elementale'`),b,"(active==='fulmine'?el.volteraArenaReward:el.campagnaArenaReward)?.accept(opponent,attempt)");
}
function cityHelpers(){return `
 const arenaStage=()=>window.__eclissiStageStorage===true;
 const arenaSupported=new Set(${JSON.stringify(SUPPORTED)});
 const arenaTiers=${JSON.stringify(TIERS)};
 let arenaPending=null,arenaSequence=0,arenaPreview=false,arenaNotice='';
 const earnedArenaReady=()=>arenaStage()&&arenaSupported.has(slug)&&ponte?.active===true&&wonBoss&&restored.has('arena')&&eco?.market?.isStageArenaRestored?.()===true;
 function bindArenaBridge(){
  const target=window.frameElement;if(!target||target.campagnaArenaReward)return false;
  target.campagnaArenaReward=Object.freeze({accept(opponent,attempt){
   const ticket=arenaPending;
   if(!earnedArenaReady()||room?.role!=='arena'||!ticket||ticket.opponent!==opponent||ticket.attempt!==attempt||!ponte.available(opponent))return null;
   arenaPending=null;let done=false;
   return Object.freeze({city:slug,opponent,settle(){
    if(done)return {ok:true,already:true};
    const result=eco.market.creditStageArena(attempt,opponent);
    if(result?.ok)done=true;
    if(result?.ok&&!result.already){
     arenaNotice=result.credited>0?'+'+result.credited+' Crediti '+cfg.element+(result.credited<ticket.offer?' · deposito al limite':''):'Deposito al limite · nessun credito aggiunto';
     if(room?.role==='arena'){renderRoom(false);refreshEconomy();}
    }
    return result?.ok?{...result,offered:ticket.offer,element:'Crediti '+cfg.element}:result;
   }});
  }});
  return true;
 }
 function startEarnedArena(opponent){
  if(!earnedArenaReady()||!Object.hasOwn(arenaTiers,opponent)||!ponte.available(opponent))return;
  bindArenaBridge();const attempt=[Date.now(),++arenaSequence,Math.random().toString(36).slice(2)].join(':');
  arenaPending={opponent,attempt,offer:arenaTiers[opponent].amount};
  parent.postMessage({type:'campagna2040:arena-elementale',opponent,attempt},location.origin);
 }
 function restoredArenaActions(it,title,body,cat,booked){
  text(title,it.name);text(cat,'Arena di '+cfg.element);
  const supported=arenaSupported.has(slug);
  let equipped='Boss: '+cfg.boss.name+(cfg.boss.machine!==cfg.boss.name?' · Madre: '+cfg.boss.machine:'');
  if(!ponte?.active){
   text(body,equipped+'. Vista di collaudo: apri dal gioco per combattere.');return;
  }
  if(!supported){
   text(body,equipped+'. L’Arena del Nadir è visitabile; Event Horizon non è ancora giocabile. Nessuno scontro o premio è simulato qui.');
  }else if(!wonBoss){
   text(body,equipped+'. Affronta il boss sul campo. Le tre rivincite si aprono dopo il restauro.');
   insActions.append(button('Sfida il boss',()=>ponte.challenge('boss'),{disabled:!ponte.available('boss'),control:'sfida-boss'}));
  }else if(!booked){
   text(body,'Il boss è stato sconfitto. Restaura l’Arena dall’esterno per aprire i tre ingressi.');
  }else{
   const balance=eco.crypt?.balance?.();
   text(body,'Scegli una rivincita reale. '+(Number.isSafeInteger(balance)?'Deposito: '+balance+' Crediti '+cfg.element+'. ':'')+(arenaNotice||'Premio previsto solo dopo una vera vittoria e nei limiti del deposito.'));
   const entries=document.createElement('div');entries.className='arena-ingressi';entries.setAttribute('aria-label','Ingressi delle rivincite');
   for(const [id,tier] of Object.entries(arenaTiers)){
    const opponent=Number(id),b=button(tier.name,()=>startEarnedArena(opponent),{disabled:!earnedArenaReady()||!ponte.available(opponent),control:'arena-'+tier.name.toLowerCase()});
    const score=document.createElement('small');score.textContent='+'+tier.amount+' crediti';b.append(score);
    b.setAttribute('aria-label',tier.name+' · '+tier.amount+' Crediti '+cfg.element);entries.append(b);
   }
   insActions.append(entries);
  }
  if(!booked&&it.restoredInterior){
   const toggle=button(arenaPreview?'Rivedi le rovine':'Anteprima visiva del restauro',()=>{
    arenaPreview=!arenaPreview;view(it);renderRoom(false);
   },{alt:true,control:'arena-anteprima'});
   toggle.setAttribute('aria-pressed',String(arenaPreview));insActions.append(toggle);
  }
 }
`;}
export function patchCity(s){
 if(!s.includes('officinaStage?.staged'))throw Error('Servono i controlli di città del collaudo.');
 s=one(s,' function restoreBuilding(it){',' '+cityHelpers()+'\n function restoreBuilding(it){\n   if(arenaStage()&&it.role===\'arena\'){\n     if(!ponte?.active||!wonBoss||!arenaSupported.has(slug)){failure(\'locked\');return false;}\n     if(restored.has(it.id)){failure(\'owned\');return false;}\n     if(!eco.market.restoreStageArena?.()){failure(\'invalid\');return false;}\n     restored.add(it.id);updateMarkers();refreshEconomy();say(CityJade.name(slug,it.id,it.name)+\' · \'+words.done);return true;\n   }');
 s=one(s,"cost:demo.restoreCost,fire:()=>{","cost:arena&&arenaStage()?null:demo.restoreCost,fire:()=>{");
 s=one(s,"   const pic=q('#foto-ispezione'), ok=restored.has(it.id);","   const pic=q('#foto-ispezione'), ok=restored.has(it.id)||(arenaStage()&&it.role==='arena'&&arenaPreview);");
 s=one(s,"   room=it;app.dataset.scena='ispezione';app.dataset.interno=it.id;","   room=it;arenaPreview=false;app.dataset.scena='ispezione';app.dataset.interno=it.id;");
 const guard="if(!done&&(wonBoss||officinaStage?.staged)&&repairable(it)){";
 s=one(s,guard,"if(!done&&(wonBoss||officinaStage?.staged)&&repairable(it)&&(!arena||!arenaStage()||(wonBoss&&arenaSupported.has(slug)))){");
 s=one(s,"   if(it.role==='arena'){\n     text(cat,ponte?.active?","   if(it.role==='arena'&&arenaStage())restoredArenaActions(it,title,body,cat,isRestored);\n   else if(it.role==='arena'){\n     text(cat,ponte?.active?");
 s=one(s,"(officinaStage?.staged&&it.role==='workshop'&&eco.workshop.isRestored()))restored.add(it.id);","(officinaStage?.staged&&it.role==='workshop'&&eco.workshop.isRestored())||(arenaStage()&&it.role==='arena'&&eco.market.isStageArenaRestored?.()))restored.add(it.id);");
 return s;
}
export function patchLedger(s){
 if(!s.includes("root.__eclissiStageStorage!==true"))throw Error('Solo registro economico di collaudo.');
 const at=s.indexOf(' function create(element,options={}){');
 if(at<0)throw Error('Registro generico non individuato.');
 const head=s.slice(0,at),body=s.slice(at);
 return head+one(body,'  const market=Object.freeze({',`  const market=Object.freeze({
   isStageArenaRestored(){return read().stageArenaRestored===true;},
   restoreStageArena(){
    if(!storage)return false;
    const s=read();return s.stageArenaRestored===true||write({...s,stageArenaRestored:true});
   },
   creditStageArena(attempt,opponent){
    const amounts={1:15,5:30,9:45};
    if(typeof attempt!=='string'||!/^\\d{10,16}:\\d{1,8}:[a-z0-9]{1,16}$/.test(attempt)||!Object.hasOwn(amounts,opponent)||!storage||label==='Fulmine'||label==='Gravità')return null;
    const s=read();if(s.stageArenaRestored!==true)return null;
    const receipts=s.stageArenaReceipts||{};
    if(Object.hasOwn(receipts,attempt))return {ok:true,already:true,credited:0};
    const remaining=Math.max(0,Math.floor(LEVELS[s.level].creditCapacity-s.credits));
    const credited=Math.min(amounts[opponent],remaining);
    return write({...s,credits:s.credits+credited,stageArenaReceipts:{...receipts,[attempt]:true},revision:s.revision+1})
     ?{ok:true,already:false,credited}:null;
   },`);
}
export function patchHtml(s){
 if(!s.includes('data-stage="eclissi-officine"'))throw Error('Solo pagina di collaudo.');
 return one(s,'</head>',`<style>
 #app[data-interno=arena] .arena-ingressi{display:flex;align-items:stretch;justify-content:center;gap:clamp(4px,2vw,16px);width:100%;margin:.25rem auto .5rem}
 #app[data-interno=arena] .arena-ingressi button{flex:1;min-width:0;min-height:44px;background:linear-gradient(170deg,transparent 15%,#0d141a 86%);border:0;border-bottom:1px solid var(--accento,#dbccb5);border-radius:0;color:#ffefcf;padding:4px 3px;text-shadow:0 2px 3px #000;}
 #app[data-interno=arena] .arena-ingressi small{display:block;font:600 clamp(9px,2.4vw,14px)/1.2 system-ui;color:#ded2b6;white-space:nowrap;margin-top:3px}
 #app[data-interno=arena] #foto-ispezione{object-position:center}
</style></head>`);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo collaudo.');
 const [mode,dir]=process.argv.slice(2),root=resolve(dir||'.');
 let items;
 if(mode==='source')items={'src/overhaul/CampagnaCollaudo.jsx':patchBridge};
 else if(mode==='dist'&&/stag|collaud/i.test(basename(root)))items={'campagna/territorio.js':patchCity,'campagna/economia.js':patchLedger,'campagna/territorio.html':patchHtml};
 else throw Error('Modalità ammessa: source o dist.');
 const next=await Promise.all(Object.entries(items).map(async([rel,f])=>[join(root,rel),f(await readFile(join(root,rel),'utf8'))]));
 await Promise.all(next.map(([file,value])=>writeFile(file,value)));
}

