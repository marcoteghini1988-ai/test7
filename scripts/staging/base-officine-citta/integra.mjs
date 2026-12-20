import {readFile,writeFile} from 'node:fs/promises';
import {resolve,basename,join} from 'node:path';
import {pathToFileURL} from 'node:url';
function one(s,a,b){
 if(s.split(a).length!==2)throw Error('Aggancio Officine non univoco: '+a.slice(0,120));
 return s.replace(a,b);
}
export function patchEconomy(s){
 if(s.includes('genericWorkshopRealResources'))return s;
 const index=s.indexOf(' function create(element,options={}){');
 if(index<0)throw Error('Ramo generic economy mancante');
 const first=s.slice(0,index),other=s.slice(index);
 return first+one(other,`  const workshop=Object.freeze({
   isRestored(){return read().workshopRestored===true;},
   restore(){const s=read();return s.workshopRestored===true||write({...s,workshopRestored:true});}
  });`,`  // genericWorkshopRealResources
  function workshopSnapshot(s=read()){
   return {credits:Math.floor(s.credits),energy:Math.floor(s.energy),level:s.level};
  }
  function workshopQuote(credits,energy,s=read()){
   const q=workshopSnapshot(s);
   if(!safeInt(credits)||!safeInt(energy)||credits===0||energy===0)return {...q,ok:false,reason:'invalid'};
   if(!s.level)return {...q,ok:false,reason:'centrale'};
   if(!s.workshopRestored)return {...q,ok:false,reason:'restauro'};
   const paidCredits=Math.min(credits,q.credits),paidEnergy=Math.min(energy,q.energy);
   const missingCredits=credits-paidCredits,missingEnergy=energy-paidEnergy;
   const prisms=Math.ceil((30*missingCredits+45*missingEnergy)/60);
   return {...q,ok:true,paidCredits,paidEnergy,missingCredits,missingEnergy,prisms};
  }
  const workshop=Object.freeze({
   isRestored(){return read().workshopRestored===true;},
   restore(){const s=read();return s.workshopRestored===true||write({...s,workshopRestored:true});},
   snapshot:workshopSnapshot,quote:workshopQuote,
   spend(credits,energy,id,approved){
    if(typeof id!=='string'||!/^voltera-officina:start:[a-f0-9-]{36}$/.test(id))return {ok:false,reason:'invalid'};
    const s=read(), ledger=s.workshopEvolutionReceipts||{};
    if(Object.hasOwn(ledger,id)){
     const prior=ledger[id];
     return prior.credits===credits&&prior.energy===energy?{...workshopSnapshot(s),ok:true,already:true}:{ok:false,reason:'ricevuta'};
    }
    const q=workshopQuote(credits,energy,s);if(!q.ok)return q;
    if(q.prisms>0||approved?.prisms>0){
     if(!approved||!['paidCredits','paidEnergy','missingCredits','missingEnergy','prisms'].every(k=>approved[k]===q[k]))
      return {ok:false,reason:'quote_changed'};
    }
    const next={...s,credits:s.credits-q.paidCredits,energy:s.energy-q.paidEnergy,revision:s.revision+1,
      workshopEvolutionReceipts:{...ledger,[id]:{credits,energy,prisms:q.prisms}}};
    return write(next)?{...workshopSnapshot(next),ok:true}:{ok:false,reason:'salvataggio'};
   }
  });`);
}
export function patchShell(s){
 if(s.includes('const nativeElementalWorkshop='))return s;
 s=one(s,"const useVolteraOfficina=()=>id==='fulmine'&&embeddedWorkshop&&window.__eclissiStageStorage===true&&!!window.VolteraOfficina;",`const nativeElementalWorkshop=()=>id!=='fulmine'&&embeddedWorkshop&&window.__eclissiStageStorage===true&&!!window.VolteraOfficina;
const useVolteraOfficina=()=> (id==='fulmine'||nativeElementalWorkshop())&&embeddedWorkshop&&window.__eclissiStageStorage===true&&!!window.VolteraOfficina;`);
 s=one(s,"localWallet:()=>parent.CampagnaEconomia?.create?.('Fulmine',{register:false}),",`localWallet:()=>parent.CampagnaEconomia?.create?.(nativeElementalWorkshop()?C().title:'Fulmine',{register:false}),`);
 s=one(s,"else if(s==='copia')note", "else if(s==='centrale')note('Attiva la Centrale di questa città per alimentare l’Officina.');\n else if(s==='restauro')note('L’Officina non è ancora restaurata.');\n else if(s==='copia')note");
 s=one(s,"prismWallet:()=>parent.VolteraEconomia,",`prismWallet:()=>nativeElementalWorkshop()?stageUnlimitedWorkshopPrisms:parent.VolteraEconomia,`);
 s=one(s,'let volteraRushButton=null,volteraStartButton=null;',`const stageUnlimitedWorkshopPrisms=Object.freeze({
  snapshot:()=>({prisms:Infinity}),spendPrisms:(amount)=>({ok:Number.isSafeInteger(amount)&&amount>0})
 });
 let volteraRushButton=null,volteraStartButton=null;`);

 const balance=/\bconst label=Number\.isFinite\(balances\.credits\)[^\n]*'Risorse di Voltèra non disponibili';/g;
 const ds=/description\.textContent=s\.from\+' → '\+s\.to\+' · '\+cost\.credits\+' Crediti Fulmine \+ '\+cost\.energy\+' Energia Fulmine · '\+cost\.minutes\/60\+' h\.';/g;
 const balanceLine=Array.from(s.matchAll(balance),m=>m[0]);
 const priceLine=Array.from(s.matchAll(ds),m=>m[0]);
 if(balanceLine.length!==1||priceLine.length!==1)throw Error('Manca testo quote in Officina');
 s=one(s,balanceLine[0],`const label=nativeElementalWorkshop()?(Number.isFinite(balances.credits)?balances.credits+' Crediti '+C().title+' · '+balances.energy+' Energia '+C().title+' · ∞ Prismi':'Risorse locali non disponibili'): (`+balanceLine[0].slice('const label='.length,-1)+');');
 s=one(s,priceLine[0],`if(nativeElementalWorkshop()){
       const name=C().title,q=volteraService.quote(s.from,s.to);
       description.textContent=s.from+' → '+s.to+' · '+cost.credits+' Crediti '+name+' + '+cost.energy+' Energia '+name+' · '+cost.minutes/60+' h.';
       if(!q.ok)description.textContent+=' '+(q.reason==='restauro'?'Officina da restaurare.':'Centrale non attiva.');
       else if(q.prisms)description.textContent+=' Saldo: '+q.paidCredits+' Crediti + '+q.paidEnergy+' Energia; il resto in Prismi.';
      }else {`+priceLine[0]+'}');
 s=one(s,"if(prismQuote>0&&!await confirmVolteraPrisms(prismQuote,'Quota di risorse mancanti per avviare l’evoluzione:'))return;",`if(prismQuote>0&&!await confirmVolteraPrisms(prismQuote,nativeElementalWorkshop()?
   'Paghi '+quote.paidCredits+' Crediti '+C().title+' e '+quote.paidEnergy+' Energia '+C().title+'. Mancano '+quote.missingCredits+' Crediti e '+quote.missingEnergy+' Energia; per la differenza servono':
   'Quota di risorse mancanti per avviare l’evoluzione:'))return;`);
 s=one(s,"  },prismQuote);","  },prismQuote,nativeElementalWorkshop()?quote:undefined);");

 return s;
}
export function patchService(s){
 if(s.includes('persistTicket,approvedPrisms,approvedPayment'))return s;
 s=one(s,'start(side,s,ticket,persistTicket,approvedPrisms){','start(side,s,ticket,persistTicket,approvedPrisms,approvedPayment){');
 s=one(s,'    let t=ticket;',`    if(approvedPayment&&q?.ok&&!['paidCredits','paidEnergy','missingCredits','missingEnergy','prisms'].every(k=>approvedPayment[k]===q[k]))return error('quote_changed');
    let t=ticket;`);
 return one(s,'await pool.spend(plan.credits,plan.energy,t.id)','await pool.spend(plan.credits,plan.energy,t.id,approvedPayment)');
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 const root=resolve(process.argv[2]||'dist-staging');
 if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(root)!=='dist-staging')throw Error('Installer riservato a dist-staging');
 const files=[join(root,'campagna/economia.js'),join(root,'collaudo/officine/index.html'),join(root,'collaudo/officine/voltera-evoluzione.js')];
 const raw=await Promise.all(files.map(p=>readFile(p,'utf8')));
 const next=[patchEconomy(raw[0]),patchShell(raw[1]),patchService(raw[2])];
 await Promise.all(files.map((p,i)=>raw[i]===next[i]?undefined:writeFile(p,next[i])));
}
