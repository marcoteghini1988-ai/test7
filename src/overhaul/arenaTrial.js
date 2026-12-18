// Imported before the application (including audio and save readers).
// Isolate all normal save readers before startup.
function memoryStore(){
 const data=new Map();
 return Object.freeze({
  get length(){return data.size;},
  key(i){return [...data.keys()][i]??null;},
  getItem(key){return data.get(String(key))??null;},
  setItem(key,value){data.set(String(key),String(value));},
  removeItem(key){data.delete(String(key));},
  clear(){data.clear();}
 });
}
// Only the shop trial may resume a paid pack in this tab. One write keeps
// the five IDs, the debit and the reveal state together across reloads.
const receiptKey='helios.shop-trial.pack.v1';
let tab,record;
function restorePack(){
 try{
  tab=window.sessionStorage;
  record=JSON.parse(tab.getItem(receiptKey)||'null');
 }catch{tab=null;}
}
export function shopReceipt(){return record}
export function saveShopReceipt(inventory,pack){
 if(!shopTrial||!tab)throw Error('Trial session unavailable');
 const next={inventory,pack};
 tab.setItem(receiptKey,JSON.stringify(next));
 record=next;
}
export function resetShopTrial(){
 tab?.removeItem(receiptKey);
 record=null;
}

function isolate(name){
 if(name==='Shop')restorePack();
 const lang=(()=>{try{return window.localStorage.getItem('eclissi_lang');}catch{return null;}})();
 const local=memoryStore();
 Object.defineProperties(window,{
  localStorage:{value:local,configurable:false,writable:false},
  sessionStorage:{value:memoryStore(),configurable:false,writable:false}
 });
 if(window.localStorage!==local)throw Error('Arena storage isolation failed');
 window.addEventListener('storage',event=>event.stopImmediatePropagation(),true);
 local.setItem('eclissi_profile',JSON.stringify({nickname:name+' · Test'}));
 local.setItem('eclissi_lang',lang||'it');
 if(name!=='Arena')return local;
 // First AI training and virtual stake table, sector 11 in the existing selectors.
 local.setItem('eclissi_max_planet','2');
 local.setItem('eclissi_unlocked_levels','{"1":10,"2":1}');
 return local;
}
const trial=typeof window==='undefined'?null:new URLSearchParams(window.location.search).get('prova');
export const restorationTrial=trial==='restauro';
export const arenaTrial=restorationTrial||trial==='arena'?isolate('Arena'):null;
export const shopTrial=trial==='shop'?isolate('Shop'):null;
export const cryptTrial=trial==='cripta'?isolate('Cripta'):null;
