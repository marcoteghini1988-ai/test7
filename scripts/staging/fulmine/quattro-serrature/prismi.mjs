import {readFile,writeFile} from 'node:fs/promises';
import {basename,join,resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{if(s.split(a).length!==2)throw Error('Prismi collaudo: '+a.slice(0,125));return s.replace(a,b);};
export function wallet(s){
 s=one(s," const aliases={decisioni:'recupero',officina:'hangar'};"," const aliases={decisioni:'recupero',officina:'hangar'};\n const prismCost=({normal=0,credits=0,energy=0}={})=>Math.ceil((normal*2+credits*30+energy*45)/60);");
 s=one(s,'snapshot,commonFragments,lockOpen,openLock,','snapshot,prismCost,commonFragments,lockOpen,openLock,');
 s=one(s,'...structuredClone(s),level:1,now:now(s)','...structuredClone(s),prisms:Infinity,unlimitedPrisms:true,level:1,now:now(s)');
 s=one(s,"   if(s.normal<spec.normal)return fail('normal');if(s.energy<spec.energy)return fail('energy');\n   s.normal-=spec.normal;s.energy-=spec.energy;", "   const prisms=prismCost({normal:Math.max(0,spec.normal-s.normal),energy:Math.max(0,spec.energy-s.energy)});\n   s.normal=Math.max(0,s.normal-spec.normal);s.energy=Math.max(0,s.energy-spec.energy);");
 s=one(s,'s.pending[id]={started,due};return ok({started,due});','s.pending[id]={started,due};return ok({started,due,prisms});');
 s=one(s,"  if(s.prisms<q.cost)return {...fail('prisms'),cost:q.cost};\n  s.prisms-=q.cost;","  // The collaudo supplies prisms; real currency balances remain untouched.\n  ");
 s=one(s,"  spendPrisms(n,id){return int(n)?moveWallet('prisms',-n,id):fail('invalid');},",`  spendPrisms(n,id){
   if(!int(n)||id!==undefined&&(typeof id!=='string'||!id||id.length>180))return fail('invalid');
   return transact(s=>{
    const signature='trial-prisms:'+n,repeat=existing(s,id,signature);if(repeat)return repeat;
    if(id)s.transactions[id]=signature;return ok({balance:Infinity});
   },false);
  },`);
 return s;
}
export function central(s){
 s=one(s," const workshop=Object.freeze({\n  isRestored:()=>rawWorld", " const testPrisms=()=>rawWorld(access())?.unlimitedPrisms===true;\n const workshop=Object.freeze({\n  isRestored:()=>rawWorld");
 const before="  const s=status();if(s.credits<credits)return {...response(false,'credits'),credits:s.credits,energy:s.energy};if(s.energy<energy)return {...response(false,'energy'),credits:s.credits,energy:s.energy};";
 const after="  const s=status();const prisms=access()?.prismCost?.({credits:Math.max(0,credits-s.credits),energy:Math.max(0,energy-s.energy)})??0;\n  if(rawWorld(access())?.unlimitedPrisms===true)return {...response(true),credits:s.credits,energy:s.energy,prisms};\n  if(s.credits<credits)return {...response(false,'credits'),credits:s.credits,energy:s.energy};if(s.energy<energy)return {...response(false,'energy'),credits:s.credits,energy:s.energy};";
 s=one(s,before,after);
 s=one(s,"   const engine=access();if(energy&&!engine?.spendEnergy)return response(false,'energy');\n   if(energy&&!engine.spendEnergy(energy,claim)?.ok)return response(false,'energy');\n   const s=tick();\n   if(saveCredits(s,credits,{claims:{...s.claims,[claim]:true}}))return {...response(true),credits:Math.floor(s.credits-credits),energy:rawWorld(engine)?.energy??0};\n   if(energy)engine.creditEnergy(energy,{transactionId:claim+':refund'});",
 "   const engine=access();const paidEnergy=testPrisms()?Math.min(energy,q.energy):energy, paidCredits=testPrisms()?Math.min(credits,q.credits):credits;\n   if(paidEnergy&&!engine?.spendEnergy)return response(false,'energy');\n   if(paidEnergy&&!engine.spendEnergy(paidEnergy,claim)?.ok)return response(false,'energy');\n   const s=tick();\n   if(saveCredits(s,paidCredits,{claims:{...s.claims,[claim]:true}}))return {...response(true),credits:Math.floor(s.credits-paidCredits),energy:rawWorld(engine)?.energy??0,prisms:q.prisms||0};\n   if(paidEnergy)engine.creditEnergy(paidEnergy,{transactionId:claim+':refund'});");
 s=one(s,"   if(s.credits<costs[id][level])return response(false,'credits');\n   return response(saveCredits(s,costs[id][level],{[field]:clock()+minutes[level]*60_000}));",
 "   const cost=costs[id][level];if(!testPrisms()&&s.credits<cost)return response(false,'credits');\n   const paid=testPrisms()?Math.min(Math.floor(s.credits),cost):cost;\n   return {...response(saveCredits(s,paid,{[field]:clock()+minutes[level]*60_000})),prisms:access()?.prismCost?.({credits:cost-paid})??0};");
 s=one(s," marketCredits:c.balance,marketCapacity:c.capacity,marketCreditsPerMinute:c.rate/60,"," marketCredits:c.balance,marketCapacity:c.capacity,marketCreditsPerMinute:c.rate/60,\n   unlimitedPrisms:testPrisms(),missingPrisms:{crediti:access()?.prismCost?.({credits:Math.max(0,(c.nextCost??0)-c.balance)})??0,risorsa:access()?.prismCost?.({credits:Math.max(0,(r.nextCost??0)-c.balance)})??0},");
 return s;
}
export function centralScene(s){
 s=one(s,"   command.setAttribute('aria-disabled',String(snapshot.credits<deposit.nextCost));","   const p=snapshot.missingPrisms?.[key];if(snapshot.unlimitedPrisms&&p&&on&&!working&&!finished)quote.textContent+=' · Mancante: '+p+' Prismi di prova';\n   command.setAttribute('aria-disabled',String(!snapshot.unlimitedPrisms&&snapshot.credits<deposit.nextCost));");
 return s;
}
export function city(s){
 s=one(s,"  const job=w?.pending[id], spec=vol.builds[id];","  const job=w?.pending[id], spec=vol.builds[id];\n  const missingPris=spec&&w?.unlimitedPrisms?vol.prismCost({normal:Math.max(0,spec.normal-w.normal),energy:Math.max(0,spec.energy-w.energy)}):0;");
 s=one(s,"' min · '+Object.keys(w.pending).length+'/2 cantieri';","' min · '+Object.keys(w.pending).length+'/2 cantieri'+(missingPris?' · Mancante: '+missingPris+' Prismi di prova':'');");
 s=one(s,"const result=vol.start(id);if(!result.ok)jade.notice(reasonsVoltera[result.reason]||'Restauro non disponibile.');","const result=vol.start(id);if(!result.ok)jade.notice(reasonsVoltera[result.reason]||'Restauro non disponibile.');\n   else if(result.prisms)jade.notice('Restauro avviato. Quota mancante coperta da '+result.prisms+' Prismi di prova.');");
 return s;
}
export function office(s){
 s=one(s,"!Number.isFinite(balances.prisms)||balances.prisms<n","!(balances.prisms>=n)");
 s=one(s,"volteraStartButton=go;go.disabled=!bypassQuote(s);","volteraStartButton=go;go.disabled=!bypassQuote(s);\n      const p=volteraService.quote(s.from,s.to).prisms;if(p)description.textContent+=' Mancante: '+p+' Prismi di prova.';");
 s=one(s,"(balances.prisms??'—')","(balances.prisms===Infinity?'∞':balances.prisms??'—')");
 return s;
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Prismi illimitati solo nel collaudo');
 const root=resolve(process.argv[2]||'.');if(!/stag|collaud/i.test(basename(root)))throw Error('Build ufficiale non ammessa');
 const changes={'fulmine/voltera-economia.js':wallet,'campagna/economia.js':central,'fulmine/centrale/scene.js':centralScene,'fulmine/prova.js':city,'collaudo/officine/index.html':office};
 const edits=await Promise.all(Object.entries(changes).map(async([f,fn])=>[join(root,f),fn(await readFile(join(root,f),'utf8'))]));
 await Promise.all(edits.map(([f,s])=>writeFile(f,s)));
}
