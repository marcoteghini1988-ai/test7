import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw Error('Tre Lampade: aggancio non univoco '+a.slice(0,125));
 return s.replace(a,()=>b);
};
export function territory(s){
 s=one(s,' let wonBoss=false;',' let wonBoss=false,luceRebuilding=false;');
 s=one(s,"const central=it.role==='production', resource=central?eco.status():null;",
 "const central=it.role==='production', resource=central?eco.status():null;\n     const luceCentral=central&&slug==='luce';");
 s=one(s,"central?'Centrale · '+(resource.level?'livello '+resource.level+' di '+(slug==='luce'?4:3):'in rovina')",
 "luceCentral?'Centrale · '+(luceRebuilding?'ricostruzione in corso':done?'ricostruita':'in rovina'):central?'Centrale · '+(resource.level?'livello '+resource.level+' di 3':'in rovina')");
 s=one(s,"     text(desc,stato||it.description||'Edificio del villaggio.');",
 "     text(desc,luceCentral?(luceRebuilding?'Ricostruzione in corso.':(stato||(done?'Produzione e capienza si potenziano all’interno, separatamente in ogni deposito.':'Ricostruisci la centrale per accedere ai depositi.'))):(stato||it.description||'Edificio del villaggio.'));");
 s=one(s,"     if(central){\n       const box=bilancioCentrale();aggiornaBilancioCentrale(box,resource);\n       if(slug==='luce')actions.append(box);else actions.append(progressioneCentrale(resource.level),box);",
 "     if(central&&!luceCentral){\n       const box=bilancioCentrale();aggiornaBilancioCentrale(box,resource);\n       actions.append(progressioneCentrale(resource.level),box);");
 s=one(s,"     if(open)buttons.push({kind:arena","     if(open&&(!luceCentral||done))buttons.push({kind:arena");
 s=one(s,"     if(!done&&(wonBoss||officinaStage?.staged)&&repairable(it)&&(!arena||!arenaStage()||(wonBoss&&arenaSupported.has(slug)))){",
 "     if(!done&&(!luceCentral||!luceRebuilding)&&(wonBoss||officinaStage?.staged)&&repairable(it)&&(!arena||!arenaStage()||(wonBoss&&arenaSupported.has(slug)))){");
 s=one(s,`       buttons.push({kind:central?'rebuild':'restore',caption:central&&slug==='luce'?CityJade.t.rebuild:undefined,cost:arena&&arenaStage()?null:demo.restoreCost,fire:()=>{
         if(restoreBuilding(it)){renderPopover();jade.focus();}
       }});`,
 `       buttons.push({kind:central?'rebuild':'restore',caption:luceCentral?CityJade.t.rebuild:undefined,cost:arena&&arenaStage()?null:demo.restoreCost,fire:()=>{
         if(!luceCentral){if(restoreBuilding(it)){renderPopover();jade.focus();}return;}
         if(luceRebuilding||restored.has(it.id))return;
         luceRebuilding=true;renderPopover();say('Ricostruzione in corso.');
         // Native restore completes synchronously. Paint a busy frame and
         // prevent a second click without changing rules, prices or timing.
         requestAnimationFrame(()=>requestAnimationFrame(()=>{
          try{restoreBuilding(it);}finally{luceRebuilding=false;if(chosen?.type==='building'&&chosen.id===it.id){renderPopover();jade.focus();}}
         }));
       }});`);
 return one(s,"      level:central?resource.level:null,buttons,exit:()=>unchoose(true),",
 "      level:central&&!luceCentral?resource.level:null,busy:luceCentral&&luceRebuilding,buttons,exit:()=>unchoose(true),");
}
export function jade(s){
 s=one(s,'level,exit,summary,restored,entryNote})','level,exit,summary,restored,entryNote,busy=false})');
 s=one(s,'  const cap=level==null?1:city==="luce"&&id==="production"?4:CampagnaEconomia.maxLevel;',
  '  const luceBuilding=city==="luce"&&id==="production";\n  const cap=level==null?1:CampagnaEconomia.maxLevel;');
 s=one(s,"  heading.textContent=title+' · '+t.level+' '+current+'/'+cap;",
 "  heading.textContent=luceBuilding?(busy?title+' · Ricostruzione in corso':title):title+' · '+t.level+' '+current+'/'+cap;");
 s=one(s,"  const right=atMax?words.max:(upgrade?.caption||t.upgrade);",
 "  enter.hidden=luceBuilding&&!entry;up.hidden=luceBuilding&&!upgrade;\n  for(const control of [enter,up])control.style.setProperty('display',control.hidden?'none':'',control.hidden?'important':'');\n  if(busy)bar.setAttribute('aria-busy','true');else bar.removeAttribute('aria-busy');\n  const right=atMax?words.max:(upgrade?.caption||t.upgrade);");
 return s;
}
export function economy(s){
 return one(s,'nextCost:level?luceCosts[id][level-1]??null:null,nextMinutes:level?luceWork[level-1]??null:null,remaining,finishAt:due};',
  `nextCost:level?luceCosts[id][level-1]??null:null,nextMinutes:level?luceWork[level-1]??null:null,remaining,finishAt:due,
    nextCapacity:level&&level<luceCap.length?luceCap[level]:null,
    nextRate:level&&level<luceCap.length?(id==='crediti'?luceCap[level]/96:luceEnergy[level]):null};`);
}
export function room(s){
 s=one(s," timer.setAttribute('aria-atomic','true');notice.setAttribute('role','status');",
 ` timer.setAttribute('aria-atomic','true');notice.setAttribute('role','status');
 const growth=el('dl','luce-progressione');
 growth.setAttribute('aria-label','Valori del prossimo miglioramento');
 function field(label){const row=el('div','luce-dato'),value=el('dd');row.append(el('dt','',label),value);growth.append(row);return value;}
 const projectedCapacity=field('Capienza'),projectedRate=field('Produzione / ora');`);
 s=one(s,'meter.append(nav,level,amount,rate,timer,upgrade,speed,notice);','meter.append(nav,level,amount,rate,growth,timer,upgrade,speed,notice);');
 s=one(s,'  timer.hidden=!status.active;','  timer.hidden=!status.active;\n  growth.hidden=!status.active||d.nextCapacity===null;\n  if(!growth.hidden){set(projectedCapacity,n(d.capacity)+\' → \'+n(d.nextCapacity));set(projectedRate,n(d.rate)+\' → \'+n(d.nextRate));}');
 return one(s,"  set(timer,working?'Miglioramento '+d.level+' di 3'+dashes+remaining(d.remaining):",
 "  set(timer,working?'Miglioramento '+d.level+' di 3 in corso'+dashes+remaining(d.remaining):");
}
export function css(s){
 return s+`
/* Deposit-specific comparison, on the same footplate as the native action. */
.luce-plant .luce-progressione{
 display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.9rem;
 margin:.12rem 0 .24rem;padding:.24rem .5rem;min-width:min(100%,16rem);
 border-top:1px solid #d5b87991;border-bottom:1px solid #d5b87991;
 font:650 clamp(.71rem,2.85vw,.91rem)/1.13 Georgia,serif;color:#fff4d8;
}
.luce-plant .luce-progressione div{min-width:0;white-space:nowrap}
.luce-plant .luce-progressione dt{color:#f3d9a1}
.luce-plant .luce-progressione dd{margin:.16rem 0 0;font:700 1.1em/1.1 system-ui;font-variant-numeric:tabular-nums}
.luce-plant .luce-upgrade,.luce-plant .luce-speed{
 background:radial-gradient(ellipse at 42% 2%,#427e70,#1b534a 49%,#153035 78%);
 color:#fff4d6;border-color:#dcba7b;box-shadow:0 2px 6px #050e0bb6,inset 0 1px 1px #e3c88959;
}
`;
}
export async function integrate(pack){
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(pack)!=='dist-staging')throw Error('Solo nel gioco di collaudo.');
 const folder=join(pack,'campagna'),paths=[['territorio.js',territory],['edifici.js',jade],['economia.js',economy],['centrali/luce/luce.js',room],['centrali/luce/luce.css',css]];
 const output=await Promise.all(paths.map(async([n,fn])=>{const f=join(folder,n);return [f,fn(await readFile(f,'utf8'))];}));
 await Promise.all(output.map(([p,s])=>writeFile(p,s)));console.log('Tre Lampade: solo ricostruzione fuori, potenziamenti distinti dentro.');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)await integrate(resolve(process.argv[2]||'.'));
