import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(source,from,to)=>{
 if(source.split(from).length!==2)throw new Error('Conferme territori: aggancio non univoco: '+from.slice(0,120));
 return source.replace(from,()=>to);
};
export function patchTerritory(js){
 if(js.includes('function confirmTerritoryTrialCost('))return js;
 const helper=`
 // These are the generic campaign's displayed demo costs. This adapter does
 // not add an economy, debit money, intercept native markets, or alter combat.
 function confirmTerritoryTrialCost({id,title,read,valid,perform}){
   if(!valid())return;
   const initial=read();
   if(!initial||!initial.every(([,value])=>Number.isSafeInteger(value)&&value>=0)){failure('invalid');return;}
   if(!initial.some(([,value])=>value>0)){if(valid())perform();return;}
   const preview=window.CampagnaCentrale?.previewPayment;
   if(!preview){failure('invalid');return;}
   const readQuote=()=>{
    if(!valid())return null;
    const total=read();
    if(!total||!total.every(([,value])=>Number.isSafeInteger(value)&&value>=0)||!total.some(([,value])=>value>0))return null;
    return {ok:true,total,paid:[],short:[],prisms:0,
     detail:'Costo indicativo della prova. Nessuna risorsa viene addebitata in questa azione di collaudo.'};
   };
   void preview({id,title,read:readQuote,valid}).then(accepted=>{
    if(!accepted||!valid())return;
    if(JSON.stringify(accepted)!==JSON.stringify(readQuote())){
     say('Il costo è cambiato. Controlla il nuovo importo.');return;
    }
    perform();
   });
 }
`;
 js=one(js," function restoreBuilding(it){",helper+" function restoreBuilding(it){");
 js=one(js,`         if(!luceCentral){if(restoreBuilding(it)){renderPopover();jade.focus();}return;}
         if(luceRebuilding||restored.has(it.id))return;
         luceRebuilding=true;renderPopover();say('Ricostruzione in corso.');
         // Native restore completes synchronously. Paint a busy frame and
         // prevent a second click without changing rules, prices or timing.
         requestAnimationFrame(()=>requestAnimationFrame(()=>{
          try{restoreBuilding(it);}finally{luceRebuilding=false;if(chosen?.type==='building'&&chosen.id===it.id){renderPopover();jade.focus();}}
         }));`,`         const valid=()=>app.dataset.scena==='citta'&&!plate.hidden&&chosen?.type==='building'&&chosen.id===it.id&&
          !luceRebuilding&&!restored.has(it.id)&&(wonBoss||officinaStage?.staged)&&repairable(it)&&
          (!arena||!arenaStage()||(wonBoss&&arenaSupported.has(slug)));
         const perform=()=>{
          if(!valid())return;
          if(!luceCentral){if(restoreBuilding(it)){renderPopover();jade.focus();}return;}
          luceRebuilding=true;renderPopover();say('Ricostruzione in corso.');
          // No timer, animation or economy write begins before confirmation.
          requestAnimationFrame(()=>requestAnimationFrame(()=>{
           try{restoreBuilding(it);}finally{luceRebuilding=false;if(chosen?.type==='building'&&chosen.id===it.id){renderPopover();jade.focus();}}
          }));
         };
         if(window.__eclissiStageStorage!==true||(arena&&arenaStage())){perform();return;}
         confirmTerritoryTrialCost({id:'costo-restauro-territorio',title:'Costo del restauro · '+CityJade.name(slug,it.id,it.name),
          read:()=>[['Crediti',demo.restoreCost]],valid,perform});`);
 js=one(js,` function buy(kind){
   const r=eco.purchase(kind);
   if(!r.ok){failure(r.reason);return;}
   refreshEconomy();say(kind==='pack'?'Pacchetto registrato nel collaudo.':'Potenziamento registrato nel collaudo.');
 }`,` function buy(kind){
   const target=room;
   const perform=()=>{
    const r=eco.purchase(kind);
    if(!r.ok){failure(r.reason);return;}
    refreshEconomy();say(kind==='pack'?'Pacchetto registrato nel collaudo.':'Potenziamento registrato nel collaudo.');
   };
   if(window.__eclissiStageStorage!==true){perform();return;}
   confirmTerritoryTrialCost({id:'costo-acquisto-territorio',title:kind==='pack'?'Costo del pacchetto':'Costo del potenziamento',
    read:()=>{const p=eco.status().prices?.[kind];return p?[['Crediti '+cfg.element,p.credits],['Energia '+cfg.element,p.energy]]:null;},
    valid:()=>!!target&&room===target&&!inspection.hidden&&app.dataset.scena==='ispezione',perform});
 }`);
 js=one(js,`     if(demo.consumeCost){roomControls.consume=button('Prova consumo · '+demo.consumeCost+' energia',()=>{
       const r=eco.consume(demo.consumeCost);if(!r.ok){failure(r.reason);return;}refreshEconomy();say('Consumo di '+demo.consumeCost+' energia registrato nel collaudo.');
     },{alt:true,control:'consuma'});insActions.append(roomControls.consume);}`,`     if(demo.consumeCost){roomControls.consume=button('Prova consumo · '+demo.consumeCost+' energia',()=>{
       const perform=()=>{const r=eco.consume(demo.consumeCost);if(!r.ok){failure(r.reason);return;}refreshEconomy();say('Consumo di '+demo.consumeCost+' energia registrato nel collaudo.');};
       if(window.__eclissiStageStorage!==true){perform();return;}
       confirmTerritoryTrialCost({id:'costo-consumo-territorio',title:'Costo del consumo di prova',
        read:()=>[['Energia '+cfg.element,demo.consumeCost]],valid:()=>room===it&&!inspection.hidden&&app.dataset.scena==='ispezione',perform});
     },{alt:true,control:'consuma'});insActions.append(roomControls.consume);}`);
 return js;
}
export async function install(root){
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Conferme territori: solo postbuild dist-staging.');
 const file=join(root,'campagna','territorio.js');await writeFile(file,patchTerritory(await readFile(file,'utf8')));
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 await install(resolve(process.argv[2]||'dist-staging'));
}
