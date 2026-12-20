import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const runtime=await readFile(new URL('./runtime.js',import.meta.url),'utf8');
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw Error('Prismi due passaggi: aggancio non univoco '+a.slice(0,125));
 return s.replace(a,b);
};
const range=(s,head,tail,text)=>{
 if(s.split(head).length!==2)throw Error('Prismi due passaggi: inizio non univoco '+head.slice(0,125));
 const a=s.indexOf(head),b=s.indexOf(tail,a+head.length);
 if(b<0)throw Error('Prismi due passaggi: fine mancante '+tail.slice(0,125));
 return s.slice(0,a)+text+s.slice(b);
};
export function dialogues(s){
 s=one(s,'function confirmPrisms(name,text,quote,onConfirm){',runtime+'\nfunction confirmPrisms(name,text,quote,onConfirm){');
 return one(s,'art,rush,confirmPrisms,after','art,rush,confirmPrisms,previewPayment:stagePaymentSteps.open,after');
}
export function volteraExterior(s){
 const a='   const result=apply();\n   if(result.reason!==\'confirm-prisms\'){report(result);return;}\n   dialoghi?.confirmPrisms(B[id].nome,';
 const ending='report(apply(result.prisms)));';
 return range(s,a,ending,`   const read=()=>{
    const snap=vol.snapshot(),spec=vol.builds[id];
    if(!snap||!spec||snap.restored.includes(id)||snap.pending[id]||(id==='arena'&&!snap.boss)||Object.keys(snap.pending).length>=2)return null;
    const paidNormal=Math.min(snap.normal,spec.normal),paidEnergy=Math.min(snap.energy,spec.energy);
    const missing={normal:spec.normal-paidNormal,energy:spec.energy-paidEnergy};
    const normal='Crediti normali',energy='Energia Fulmine';
    return {ok:true,total:[[normal,spec.normal],[energy,spec.energy]],paid:[[normal,paidNormal],[energy,paidEnergy]],
     short:[[normal,missing.normal],[energy,missing.energy]],prisms:vol.prismCost(missing),detail:spec.minutes+' min · Saldo invariato fino alla conferma.'};
   };
   dialoghi?.previewPayment({id:'preventivo-restauro-voltera',title:'Costo del restauro · '+B[id].nome,read,
    valid:()=>scene==='citta'&&sel===id,onInvalid:()=>jade.notice('Restauro non disponibile.' )})
    .then(accepted=>{
     if(!accepted||scene!=='citta'||sel!==id)return;
     const live=read();
     if(!live||JSON.stringify(live)!==JSON.stringify(accepted)){jade.notice('Il preventivo è cambiato. Controlla il costo aggiornato.');return;}
     report(apply(accepted.prisms));
    });
   /* fine anteprima restauro */`).replace('/* fine anteprima restauro */'+ending,'');
}
export function volteraCentral(s){
 return one(s,'   const apply=(yes)=>plant[operation](rooms[i].id,yes);',`   if(operation==='start'){
    const read=()=>{
     const snap=plant.status(),deposit=snap.deposits?.[rooms[i].id],cost=deposit?.nextCost;
     if(!snap.active||!Number.isSafeInteger(cost)||!deposit||deposit.remaining>0)return null;
     const label='Crediti Fulmine',paid=Math.min(snap.credits,cost),missing=cost-paid;
     if(missing>0&&!snap.unlimitedPrisms)return null;
     const prisms=Number(snap.missingPrisms?.[rooms[i].id]??0);
     return {ok:true,total:[[label,cost]],paid:[[label,paid]],short:[[label,missing]],prisms,
      detail:'Livello '+(deposit.level+1)+' → '+(deposit.level+2)+' · '+deposit.nextMinutes+' min.'};
    };
    window.FulmineDialoghi?.previewPayment({id:'preventivo-deposito-voltera',title:'Costo del miglioramento · '+rooms[i].title,
     read,valid:()=>!ended&&i===active,onInvalid:()=>show({ok:false,reason:'invalid'},operation)})
     .then(accepted=>{
      if(!accepted||ended||i!==active)return;
      const live=read();
      if(!live||JSON.stringify(live)!==JSON.stringify(accepted)){show({ok:false,reason:'quote'},operation);return;}
      show(plant.start(rooms[i].id,accepted.prisms),operation);
     });
    return;
   }
   const apply=(yes)=>plant[operation](rooms[i].id,yes);`);
}
function genericAdapter(){
 return ` (element,raw)=>{
  if(!raw?.ok)return null;
  const label='Crediti '+element;
  return {ok:true,total:[[label,raw.cost]],paid:[[label,raw.credits]],short:[[label,raw.missing]],prisms:raw.prisms,
   detail:'Livello '+raw.from+' → '+(raw.from+1)+'.',revision:raw.revision,raw};
 }`;
}
export function genericCentral(s){
 s=one(s,'let active;',runtime+'\nconst adaptCentralQuote='+genericAdapter()+';\nlet active;');
 s=s.replaceAll('quoteDialog?.open','stagePaymentSteps.openNow');
 s=one(s,'let current=0,quoteDialog=null,timer;','let current=0,timer;');
 s=range(s,' function begin(){'," dialog.addEventListener('pointerdown'",` async function begin(){
  if(stagePaymentSteps.openNow)return;
  const quote=await stagePaymentSteps.open({id:'preventivo-centrale-generica',title:'Costo del potenziamento',
   read:()=>adaptCentralQuote(element,eco.quoteUpgrade()),valid:()=>dialog.open,
   onInvalid:()=>{const q=eco.quoteUpgrade();put(info,messages[q.reason]||messages.invalid);draw();}});
  if(!quote||!dialog.open)return;
  const reply=eco.upgrade(quote);
  if(reply.ok){onUpdate?.();put(info,'Potenziamento completato.');}
  else {put(info,messages[reply.reason]||messages.invalid);if(reply.reason==='quote')void begin();}
  draw();
 }
 `);
 s=one(s,'if(stagePaymentSteps.openNow)quoteDialog.close();','stagePaymentSteps.close();');
 return one(s,'window.CampagnaCentrale=Object.freeze({open});',`window.CampagnaCentrale=Object.freeze({open,previewPayment:stagePaymentSteps.open,quoteView:adaptCentralQuote});`);
}
export function genericExterior(s){
 if(!s.includes('function confermaCentraleGenerica('))throw Error('Manca preventivo centrale generica.');
 return range(s,' function confermaCentraleGenerica('," function renderPopover(){",` function potenziaCentrale(){
   const preview=window.CampagnaCentrale?.previewPayment,adapt=window.CampagnaCentrale?.quoteView;
   if(!preview||!adapt)return false;
   const valid=()=>!plate.hidden||room?.role==='production';
   preview({id:'preventivo-centrale-generica',title:'Costo del potenziamento',
    read:()=>adapt(cfg.element,eco.quoteUpgrade()),valid})
    .then(quote=>{
     if(!quote||!valid())return;
     const r=eco.upgrade(quote);
     if(r.ok){refreshEconomy();say(words.production+' · '+words.level+' '+eco.status().level+'/'+CampagnaEconomia.maxLevel);if(!plate.hidden){renderPopover();jade.focus();}}
     else if(r.reason==='quote'){say('Il preventivo è cambiato. Controlla il costo aggiornato.');potenziaCentrale();}
     else failure(r.reason);
    });
   return false;
 }
 `);
}
export function office(s){
 s=one(s,'let volteraPrismDialog=null;',runtime+'\nlet volteraPrismDialog=null;');
 s=one(s,' if(volteraPrismDialog)return;', ' if(volteraPrismDialog||stagePaymentSteps.openNow)return;');
 s=s.replaceAll('||volteraPrismDialog||e.target','||volteraPrismDialog||stagePaymentSteps.openNow||e.target');
 const start='  const quote=volteraService.quote(s.from,s.to), prismQuote=quote?.prisms??0;';
 const end="  if(!useVolteraOfficina()||D()!==d||active!==k||d[k]!==b||phase(b,clock())!=='docked')return;";
 s=range(s,start,end,`  const get=()=>{
   const q=volteraService.quote(s.from,s.to),cost=window.VolteraOfficina?.recipes?.[s.to];
   if(!q?.ok||!cost)return null;
   const element=C().title,l1='Crediti '+element,l2='Energia '+element;
   const credits=Math.min(cost.credits,q.paidCredits??q.credits),energy=Math.min(cost.energy,q.paidEnergy??q.energy);
   if(!Number.isFinite(credits)||!Number.isFinite(energy))return null;
   return {ok:true,total:[[l1,cost.credits],[l2,cost.energy]],paid:[[l1,credits],[l2,energy]],
    short:[[l1,cost.credits-credits],[l2,cost.energy-energy]],prisms:q.prisms??0,detail:s.from+' → '+s.to+' · '+cost.minutes/60+' h.',raw:q};
  };
  const still=()=>useVolteraOfficina()&&D()===d&&active===k&&d[k]===b&&phase(b,clock())==='docked';
  const quote=await stagePaymentSteps.open({id:'preventivo-officina',title:'Costo dell’evoluzione',read:get,valid:still,
   onInvalid:()=>noteOfficeProblem(volteraService.quote(s.from,s.to)?.reason)});
  if(!quote)return;
  const prismQuote=quote.prisms??0;
 `);
 const arg=/  \},prismQuote(?:,nativeElementalWorkshop\(\)\?quote:undefined)?\);/g;
 const args=Array.from(s.matchAll(arg),m=>m[0]);if(args.length!==1)throw Error('Prismi due passaggi: argomenti spesa Officina');
 return one(s,args[0],'  },prismQuote,quote);');
}
export function service(s){
 if(!s.includes('persistTicket,approvedPrisms,approvedPayment')){
  s=one(s,'persistTicket,approvedPrisms){','persistTicket,approvedPrisms,approvedPayment){');
  s=one(s,'    let t=ticket;',`    if(approvedPayment&&q?.ok&&!['paidCredits','paidEnergy','missingCredits','missingEnergy','prisms'].every(k=>approvedPayment[k]===q[k]))return error('quote_changed');
    let t=ticket;`);
  s=one(s,'await pool.spend(plan.credits,plan.energy,t.id)','await pool.spend(plan.credits,plan.energy,t.id,approvedPayment)');
 }
 return s;
}
export function wallets(s){
 const start=s.indexOf('function createVoltera(options={})'),end=s.indexOf(' function create(element,options={}){',start);
 if(start<0||end<0)throw Error('Prismi due passaggi: solo economia isolata');
 let stage=s.slice(start,end);
 stage=one(stage,'if(rawWorld(access())?.unlimitedPrisms===true)return {...response(true),credits:s.credits,energy:s.energy,prisms};',
  `if(rawWorld(access())?.unlimitedPrisms===true){
   const paidCredits=Math.min(credits,s.credits),paidEnergy=Math.min(energy,s.energy);
   return {...response(true),credits:s.credits,energy:s.energy,paidCredits,paidEnergy,missingCredits:credits-paidCredits,missingEnergy:energy-paidEnergy,prisms};
  }`);
 stage=one(stage,'  spend(credits,energy,id){','  spend(credits,energy,id,approved){');
 stage=one(stage,'   const q=workshopQuote(credits,energy);if(!q.ok)return q;',
  `   const q=workshopQuote(credits,energy);if(!q.ok)return q;
   if((q.prisms??0)>0||(approved?.prisms??0)>0){
    if(!approved||!['paidCredits','paidEnergy','missingCredits','missingEnergy','prisms'].every(k=>approved[k]===q[k]))return {...response(false,'quote_changed')};
   }`);
 return s.slice(0,start)+stage+s.slice(end);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'dist-staging');if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Solo postbuild dist-staging.');
 const files={'fulmine/dialoghi/scene.js':dialogues,'fulmine/prova.js':volteraExterior,'fulmine/centrale/scene.js':volteraCentral,
  'campagna/centrali/scene.js':genericCentral,'campagna/territorio.js':genericExterior,'collaudo/officine/index.html':office,
  'collaudo/officine/voltera-evoluzione.js':service,'campagna/economia.js':wallets};
 const edits=await Promise.all(Object.entries(files).map(async([name,patch])=>[join(root,name),patch(await readFile(join(root,name),'utf8'))]));
 await Promise.all(edits.map(([path,s])=>writeFile(path,s)));
 console.log('Prismi: costo prima, copertura deficit esplicita, conferma separata; solo in collaudo.');
}
