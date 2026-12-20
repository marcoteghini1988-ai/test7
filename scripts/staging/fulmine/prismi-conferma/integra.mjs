import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join,basename} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Conferma Prismi: '+a.slice(0,125));return s.replace(a,b);};
export function wallet(s){
 s=one(s,'function start(id){id=idOf(id);','function start(id,confirmedPrisms){id=idOf(id);');
 s=one(s,'   const prisms=prismCost({normal:Math.max(0,spec.normal-s.normal),energy:Math.max(0,spec.energy-s.energy)});',`   const missing={normal:Math.max(0,spec.normal-s.normal),energy:Math.max(0,spec.energy-s.energy)};
   const prisms=prismCost(missing);
   if(prisms>0&&confirmedPrisms===undefined)return {...fail('confirm-prisms'),prisms,missing};
   if(confirmedPrisms!==undefined&&confirmedPrisms!==prisms)return {...fail('quote'),prisms,missing};`);
 s=one(s,"  if(expected!==undefined&&expected!==q.cost)return {...fail('quote'),...{cost:q.cost}};","  if(expected===undefined)return {...fail('confirm-prisms'),prisms:q.cost};\n  if(!int(expected)||expected<q.cost)return {...fail('quote'),cost:q.cost};");
 return s;
}
export function city(s){
 s=one(s,"   const result=vol.start(id);if(!result.ok)jade.notice(reasonsVoltera[result.reason]||'Restauro non disponibile.');\n   else if(result.prisms)jade.notice('Restauro avviato. Quota mancante coperta da '+result.prisms+' Prismi di prova.');\n   jade.focus();",`   const apply=(yes)=>vol.start(id,yes);
   const report=result=>{
    if(!result.ok)jade.notice(reasonsVoltera[result.reason]||'Restauro non disponibile.');
    else if(result.prisms)jade.notice('Restauro avviato. Quota mancante coperta da '+result.prisms+' Prismi di prova.');
    jade.focus();
   };
   const result=apply();
   if(result.reason!=='confirm-prisms'){report(result);return;}
   dialoghi?.confirmPrisms(B[id].nome,'Completa il costo del restauro con la quota di Prismi qui sotto.',result,()=>report(apply(result.prisms)));`);
 return s;
}
export function dialogues(s){
 s=one(s,"onClose,rows=[],tool=false}){","onClose,rows=[],tool=false,focusCancel=false}){");
 s=one(s," controls.append(action(close,()=>done(),actions.length?'fd-secondaria':''));"," const cancel=action(close,()=>done(),actions.length?'fd-secondaria':'');if(focusCancel)cancel.autofocus=true;controls.append(cancel);");
 s=one(s,'function rush(id,quote,onConfirm){',`function confirmPrisms(name,text,quote,onConfirm){
 const missing=quote.missing||{};
 const rows=[[quote.creditLabel||'Crediti Fulmine mancanti',missing.credits],['Crediti normali mancanti',missing.normal],['Energia Fulmine mancante',missing.energy]]
  .filter(([,n])=>n>0).map(([label,n])=>[label,fmt(n)]);
 rows.push(['Prismi da spendere',fmt(quote.prisms)]);
 speak({name,title:'Conferma spesa',text,rows,tool:true,focusCancel:true,close:'Annulla',actions:[{label:'Conferma',run:onConfirm}]});
}
function rush(id,quote,onConfirm){`);
 s=one(s,"speak({name:label,title:'',tool:true,text:'Usa '+quote.cost+' '+(quote.cost===1?'Prisma':'Prismi')+' per completare subito il restauro.',\n  actions:[{label:'Conferma',run:onConfirm}]});","confirmPrisms(label,'Completa subito il restauro.',{prisms:quote.cost},onConfirm);");
 s=one(s,"mount,deny,talk,enter,art,rush,after","mount,deny,talk,enter,art,rush,confirmPrisms,after");
 return s;
}
export function economy(s){
 s=one(s,'  start(id){\n   if(!Object.hasOwn(rates,id))',"  start(id,confirmedPrisms){\n   if(!Object.hasOwn(rates,id))");
 s=one(s,"   const paid=testPrisms()?Math.min(Math.floor(s.credits),cost):cost;\n   return {...response(saveCredits(s,paid,{[field]:clock()+minutes[level]*60_000})),prisms:access()?.prismCost?.({credits:cost-paid})??0};",`   const paid=testPrisms()?Math.min(Math.floor(s.credits),cost):cost,missing={credits:cost-paid};
   const prisms=access()?.prismCost?.(missing)??0;
   if(prisms>0&&confirmedPrisms===undefined)return {...response(false,'confirm-prisms'),prisms,missing};
   if(confirmedPrisms!==undefined&&confirmedPrisms!==prisms)return {...response(false,'quote'),prisms,missing};
   return {...response(saveCredits(s,paid,{[field]:clock()+minutes[level]*60_000})),prisms};`);
 s=one(s,'  speed(id){\n   if(!Object.hasOwn(rates,id))',"  speed(id,confirmedPrisms){\n   if(!Object.hasOwn(rates,id))");
 s=one(s,"   const engine=access(),cost=Math.ceil((s[field]-now)/600_000),receipt='centrale:prismi:'+id+':'+s[field];",`   const engine=access(),cost=Math.ceil((s[field]-now)/600_000),receipt='centrale:prismi:'+id+':'+s[field];
   if(confirmedPrisms===undefined)return {...response(false,'confirm-prisms'),prisms:cost};
   if(!whole(confirmedPrisms)||confirmedPrisms<cost)return {...response(false,'quote'),prisms:cost};`);
 return s;
}
export function plant(s){
 s=one(s,"  storage:'Non è stato possibile salvare. Riprova.',","  storage:'Non è stato possibile salvare. Riprova.',\n  quote:'Il preventivo è cambiato. Tocca di nuovo per vedere il nuovo importo.',");
 s=one(s,"   const result=plant[operation](rooms[i].id);",`   const apply=(yes)=>plant[operation](rooms[i].id,yes);
   const result=apply();
   if(result.reason==='confirm-prisms'){
    window.FulmineDialoghi?.confirmPrisms(rooms[i].title,
     operation==='start'?'Copri i crediti mancanti per avviare il miglioramento.':'Completa subito il miglioramento.',
     result,()=>{if(!ended&&i===active)show(apply(result.prisms));});
    return;
   }
   show(result);
  };
  function show(result){`);
 s=one(s,"show(apply(result.prisms));","show(apply(result.prisms),operation);");
 s=one(s,"   show(result);\n  };\n  function show(result){","   show(result,operation);\n  };\n  function show(result,operation){");
 return s;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Conferma Prismi: solo collaudo.');
 const root=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(root)))throw Error('Destinazione non consentita.');
 const patches={'fulmine/voltera-economia.js':wallet,'fulmine/prova.js':city,'fulmine/dialoghi/scene.js':dialogues,'campagna/economia.js':economy,'fulmine/centrale/scene.js':plant};
 const edits=await Promise.all(Object.entries(patches).map(async([f,fn])=>[join(root,f),fn(await readFile(join(root,f),'utf8'))]));
 await Promise.all(edits.map(([f,s])=>writeFile(f,s)));
}
