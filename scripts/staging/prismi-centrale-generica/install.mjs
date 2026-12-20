import {readFile,writeFile} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
const one=(s,a,b)=>{
 if(s.split(a).length!==2)throw new Error('Aggancio centrale generica non univoco: '+a.slice(0,100));
 return s.replace(a,b);
};
export function patchEconomy(s){
 if(s.includes('function quoteUpgrade('))return s;
 const i=s.indexOf(' function create(element,options={}){');
 if(i<0)throw Error('Manca la centrale generica.');
 const fulmine=s.slice(0,i);
 let x=s.slice(i);
 x=one(x,`  function upgrade(){
   const s=read();if(!s.level)return result(false,'inactive');const cost=LEVELS[s.level].nextUpgrade;if(cost===null)return result(false,'max');
   if(!write({...s,level:s.level+1}))return result(false,'invalid');
   return result(true);
  }`,`  function quoteUpgrade(s=read()){
   if(!s.level)return result(false,'inactive');
   const cost=LEVELS[s.level].nextUpgrade;if(cost===null)return result(false,'max');
   const credits=Math.min(cost,Math.floor(s.credits)),missing=cost-credits;
   return {ok:true,cost,credits,missing,prisms:Math.ceil(missing/2),revision:s.revision,from:s.level};
  }
  function upgrade(accepted){
   const s=read(),q=quoteUpgrade(s);
   if(!q.ok)return q;
   if(q.prisms&&!accepted)return {...q,ok:false,reason:'confirm-prisms'};
   if(accepted&&!['cost','credits','missing','prisms','revision','from'].every(k=>accepted[k]===q[k]))
    return {...q,ok:false,reason:'quote'};
   if(!write({...s,level:s.level+1,credits:s.credits-q.credits,revision:s.revision+1}))return result(false,'invalid');
   return q;
  }`);
 x=one(x,'credit,spendCredits,activate,upgrade,purchase,consume,market,workshop','credit,spendCredits,activate,quoteUpgrade,upgrade,purchase,consume,market,workshop');
 return fulmine+x;
}
export function patchTerritory(s){
 if(s.includes('function confermaCentraleGenerica('))return s;
 return one(s,` function potenziaCentrale(){
   const r=eco.upgrade();
   if(!r.ok){failure(r.reason);return false;}
   refreshEconomy();say(words.production+' · '+words.level+' '+eco.status().level+'/'+CampagnaEconomia.maxLevel);return true;
 }`,` function confermaCentraleGenerica(quote,onConfirm){
   const existing=document.getElementById('preventivo-centrale-generica');
   if(existing)return;
   const dlg=document.createElement('dialog');dlg.id='preventivo-centrale-generica';
   dlg.className='jade-panel';
   dlg.style.cssText='max-width:min(90vw,390px);padding:18px;border:1px solid #ac925c;border-radius:12px;background:#102725;color:#fff4d7';
   dlg.setAttribute('aria-labelledby','preventivo-centrale-generica-titolo');
   const title=document.createElement('h2');title.id='preventivo-centrale-generica-titolo';text(title,'Confermi il potenziamento?');
   const split=document.createElement('p');text(split,quote.credits+' Crediti '+cfg.element+' + '+quote.prisms+' '+(quote.prisms===1?'Prisma':'Prismi'));
   const total=document.createElement('small');text(total,'Prezzo: '+quote.cost+' Crediti '+cfg.element+'. Quota mancante: '+quote.missing+' · 1 Prisma copre fino a 2 Crediti.');
   const actions=document.createElement('p');actions.style.cssText='display:flex;justify-content:flex-end;gap:8px';
   const previous=document.activeElement,finish=()=>{if(dlg.open)dlg.close();dlg.remove();if(previous?.isConnected)previous.focus();};
   const cancel=button('Annulla',finish,{alt:true});cancel.classList.add('jade-key');
   const confirm=button('Conferma',()=>{finish();onConfirm();});confirm.classList.add('jade-key');
   cancel.style.minHeight=confirm.style.minHeight='44px';
   actions.append(cancel,confirm);dlg.append(title,split,total,actions);
   dlg.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
   dlg.addEventListener('cancel',e=>{e.preventDefault();finish();});
   document.body.append(dlg);try{dlg.showModal();cancel.focus();}catch{finish();}
 }
 function potenziaCentrale(){
   const succeed=()=>{
     refreshEconomy();say(words.production+' · '+words.level+' '+eco.status().level+'/'+CampagnaEconomia.maxLevel);
   };
   const r=eco.upgrade();
   if(r.reason==='confirm-prisms'){
     confermaCentraleGenerica(r,()=>{
       const exact=eco.upgrade(r);
       if(exact.ok){succeed();if(!plate.hidden){renderPopover();jade.focus();}}
       else if(exact.reason==='quote')say('Il preventivo è cambiato. Controlla e conferma di nuovo.');
       else failure(exact.reason);
     });
     return false;
   }
   if(!r.ok){failure(r.reason);return false;}
   succeed();return true;
 }`);
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(process.env.ECLISSI_STAGE_ONLY!=='1')throw Error('Solo postbuild di collaudo.');
 const d=join(resolve(process.argv[2]||'dist-staging'),'campagna');
 const paths=[['economia.js',patchEconomy],['territorio.js',patchTerritory]];
 const outputs=await Promise.all(paths.map(async([n,f])=>[join(d,n),f(await readFile(join(d,n),'utf8'))]));
 await Promise.all(outputs.map(([n,s])=>writeFile(n,s)));
}
