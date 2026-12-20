import {readFileSync,writeFileSync} from 'node:fs';
import {basename,join} from 'node:path';
const dir=process.argv[2];
if(process.env.ECLISSI_STAGE_ONLY!=='1'||basename(dir??'')!=='dist-staging')throw Error('Solo nel collaudo.');
const file=join(dir,'campagna/economia.js');
let s=readFileSync(file,'utf8');
if(s.includes('const cryptCurrencyLedger'))process.exit(0);
const edit=(a,b)=>{if(s.split(a).length!==2)throw Error('Punto di integrazione valuta: '+a.slice(0,120));s=s.replace(a,b);};
edit(" const centralKey=",` const cryptCurrencyLedger=({read,write,balance,energy})=>Object.freeze({
  balance:()=>Math.floor(balance(read())),
  resource:()=>Math.floor(energy?.(read())??0),
  purchase(cost,apply){
   const before=read();
   if(!Number.isSafeInteger(cost)||cost<0||balance(before)<cost)return {ok:false,reason:'element_credits'};
   if(!write({...before,credits:balance(before)-cost,revision:before.revision+1}))return {ok:false,reason:'storage'};
   try{
    const reply=apply();
    if(reply.ok)return reply;
    write(before);return reply;
   }catch{write(before);return {ok:false,reason:'storage'};}
  }
 });
 const centralKey=`);
edit('return Object.freeze({status,plant,credit,spendCredits,', 'return Object.freeze({status,plant,crypt:cryptCurrencyLedger({read:tick,write,balance:s=>s.credits}),credit,spendCredits,');
edit('return Object.freeze({status,credit,spendCredits,','return Object.freeze({status,crypt:cryptCurrencyLedger({read,write,balance:s=>s.credits,energy:s=>s.energy}),credit,spendCredits,');
writeFileSync(file,s);
const dotazioni=join(dir,'fulmine/dialoghi/scene.js');
let ui=readFileSync(dotazioni,'utf8');
for(const row of ["  ['Materiali da costruzione',fmt(kit.buildingMaterials??0)],","  ['Minerale',fmt(kit.minerals??0)],"]){
 if(!ui.includes(row))throw Error('Manca una riga di Dotazioni: '+row);
 ui=ui.replace(row+'\n','');
}
const credits="['Crediti '+p.element,fmt(p.marketCredits||0)+' / '+fmt(p.marketCapacity||0)]";
if(!ui.includes(credits))throw Error('Manca il saldo delle centrali in Dotazioni.');
ui=ui.replace(credits,"['Crediti '+p.element,fmt(window.CampagnaEconomia?.create?.(p.element,{register:false})?.crypt?.balance?.()??0)+' / '+fmt(p.marketCapacity||0)]");
const energy="(p.energy||0))+' / '+fmt(p.capacity||0)";
if(!ui.includes(energy))throw Error('Manca il saldo energia in Dotazioni.');
ui=ui.replace(energy,"(window.CampagnaEconomia?.create?.(p.element,{register:false})?.crypt?.resource?.()??0))+' / '+fmt(p.capacity||0)");
writeFileSync(dotazioni,ui);
