/* Campagna 2040: portafogli locali e bilanci provvisori del collaudo.
 * This module is separate from the official game account and battle.
 */
(function(root){
 'use strict';
 // Valori di capienza per la prova; non sono il bilanciamento definitivo.
 // Anche in rovina il deposito crediti può ricevere la ricompensa del boss.
 const LABELS=Object.freeze(['Fulmine','Luce','Acqua','Ombra','Metallo','Ghiaccio','Vento','Fuoco','Gravità','Terra']);
 const LEVELS=Object.freeze([
  Object.freeze({creditsPerMinute:0,energyPerMinute:0,creditCapacity:350,capacity:0,nextUpgrade:null}),
  Object.freeze({creditsPerMinute:8,energyPerMinute:60,creditCapacity:500,capacity:60,nextUpgrade:25}),
  Object.freeze({creditsPerMinute:14,energyPerMinute:105,creditCapacity:750,capacity:110,nextUpgrade:45}),
  Object.freeze({creditsPerMinute:23,energyPerMinute:165,creditCapacity:1000,capacity:175,nextUpgrade:null})
 ]);
 // Portafogli del collaudo: la Home legge l'istanza della città già montata,
 // non una seconda copia. Nessun caricamento anticipato di altri villaggi.
 const live=new Map();
 function register(element,provider){
  if(LABELS.includes(element)&&typeof provider==='function')live.set(element,provider);
 }
 function clearSession(){live.clear();}
 function snapshots(){
  return LABELS.map(element=>{
   const fallback={element,level:0,credits:0,energy:0,...LEVELS[0]};
   try{return live.get(element)?.()||fallback;}catch{return fallback;}
  });
 }
 const prices=Object.freeze({
  pack:Object.freeze({credits:12,energy:10}),
  card:Object.freeze({credits:18,energy:15}),
  machine:Object.freeze({credits:24,energy:20})
 });
 function create(element,options={}){
  const label=String(element).trim();
  if(!LABELS.includes(label))throw new TypeError('Elemento Campagna 2040 non valido');
  const now=options.now??(()=>Date.now()/1000);
  let balance=0, energy=0, creditFraction=0, last=now(), level=0;
  const inventory={pack:0,card:0,machine:0};
  const get=options.balance?.get??(()=>balance);
  const set=options.balance?.set??(v=>{balance=v});
  const result=(ok,reason=null)=>({ok,reason});
  const safeInt=v=>Number.isSafeInteger(v)&&v>=0;
  function tick(){
   const current=now(), elapsed=Math.max(0,current-last), rates=LEVELS[level];
   if(current>last)last=current;
   if(get()>rates.creditCapacity)set(rates.creditCapacity);
   if(get()>=rates.creditCapacity)creditFraction=0;
   if(!level||elapsed<=0)return;
   energy=Math.min(rates.capacity,energy+(elapsed/60)*rates.energyPerMinute);
   if(get()>=rates.creditCapacity)return;
   creditFraction+=(elapsed/60)*rates.creditsPerMinute;
   const earned=Math.floor(creditFraction+1e-10);
   if(earned>0){
    set(Math.min(rates.creditCapacity,get()+earned));
    creditFraction=get()>=rates.creditCapacity?0:Math.max(0,creditFraction-earned);
   }
  }
  function status(){tick();return {element:label,level,credits:get(),energy:Math.floor(energy+1e-8),...LEVELS[level],inventory:{...inventory},prices};}
  function credit(amount){if(!safeInt(amount))return result(false,'invalid');tick();set(Math.min(LEVELS[level].creditCapacity,get()+amount));if(get()>=LEVELS[level].creditCapacity)creditFraction=0;return result(true);}
  function spendCredits(amount){if(!safeInt(amount))return result(false,'invalid');tick();if(get()<amount)return result(false,'credits');set(get()-amount);return result(true);}
  function activate(){tick();if(level)return result(false,'owned');level=1;return result(true);}
  function upgrade(){tick();if(!level)return result(false,'inactive');const cost=LEVELS[level].nextUpgrade;if(cost===null)return result(false,'max');if(get()<cost)return result(false,'credits');set(get()-cost);level++;return result(true);}
  function purchase(kind){
   tick();
   if(!Object.hasOwn(prices,kind))return result(false,'invalid');
   if(!level)return result(false,'inactive');
   if(kind!=='pack'&&inventory[kind]>0)return result(false,'owned');
   const cost=prices[kind];
   if(get()<cost.credits)return result(false,'credits');
   if(energy+1e-8<cost.energy)return result(false,'energy');
   set(get()-cost.credits);energy=Math.max(0,energy-cost.energy);inventory[kind]++;
   return result(true);
  }
  function consume(amount){
   tick();
   if(!safeInt(amount)||amount===0)return result(false,'invalid');
   if(!level)return result(false,'inactive');
   if(energy+1e-8<amount)return result(false,'energy');
   energy=Math.max(0,energy-amount);return result(true);
  }
  register(label,status);
  try{
   if(root.parent&&root.parent!==root)root.parent.CampagnaEconomia?.register(label,status);
  }catch{/* La città funziona comunque quando aperta da sola. */}
  return Object.freeze({status,credit,spendCredits,activate,upgrade,purchase,consume});
 }
 const api=Object.freeze({create,register,snapshots,clearSession,maxLevel:LEVELS.length-1});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CampagnaEconomia=api;
})(globalThis);
