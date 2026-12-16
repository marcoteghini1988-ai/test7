/* Campagna 2040: portafogli locali e bilanci provvisori del collaudo.
 * This module is separate from the official game account and battle.
 */
(function(root){
 'use strict';
 const LEVELS=Object.freeze([
  Object.freeze({creditsPerMinute:0,energyPerMinute:0,capacity:0,nextUpgrade:null}),
  Object.freeze({creditsPerMinute:8,energyPerMinute:60,capacity:60,nextUpgrade:25}),
  Object.freeze({creditsPerMinute:14,energyPerMinute:105,capacity:110,nextUpgrade:45}),
  Object.freeze({creditsPerMinute:23,energyPerMinute:165,capacity:175,nextUpgrade:null})
 ]);
 const prices=Object.freeze({
  pack:Object.freeze({credits:12,energy:10}),
  card:Object.freeze({credits:18,energy:15}),
  machine:Object.freeze({credits:24,energy:20})
 });
 function create(element,options={}){
  const label=String(element).trim();
  if(!['Fulmine','Fuoco','Acqua','Ombra','Metallo','Ghiaccio','Vento','Luce','Terra','Gravità'].includes(label))throw new TypeError('Elemento Campagna 2040 non valido');
  const now=options.now??(()=>Date.now()/1000);
  let balance=0, energy=0, creditFraction=0, last=now(), level=0;
  const inventory={pack:0,card:0,machine:0};
  const get=options.balance?.get??(()=>balance);
  const set=options.balance?.set??(v=>{balance=v});
  const result=(ok,reason=null)=>({ok,reason});
  const safeInt=v=>Number.isSafeInteger(v)&&v>=0;
  function tick(){
   const current=now(), elapsed=Math.max(0,current-last);
   if(current>last)last=current;
   if(!level||elapsed<=0)return;
   const rates=LEVELS[level];
   energy=Math.min(rates.capacity,energy+(elapsed/60)*rates.energyPerMinute);
   creditFraction+=(elapsed/60)*rates.creditsPerMinute;
   const earned=Math.floor(creditFraction+1e-10);
   if(earned>0){set(get()+earned);creditFraction=Math.max(0,creditFraction-earned);}
  }
  function status(){tick();return {element:label,level,credits:get(),energy:Math.floor(energy+1e-8),...LEVELS[level],inventory:{...inventory},prices};}
  function credit(amount){if(!safeInt(amount))return result(false,'invalid');tick();set(get()+amount);return result(true);}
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
  return Object.freeze({status,credit,spendCredits,activate,upgrade,purchase,consume});
 }
 const api=Object.freeze({create});
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CampagnaEconomia=api;
})(globalThis);
