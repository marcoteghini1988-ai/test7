/* Must load synchronously before every game entrypoint or iframe script. */
(() => {
 'use strict';
 const progression=(()=>{try{if(parent!==window)return parent.__eclissiProgressionTrial===true||new URLSearchParams(location.search).get('progressione')==='1';}catch{}return new URLSearchParams(location.search).get('progressione')==='1';})();
 const finale=!progression&&(()=>{try{if(parent!==window&&parent.__eclissiStageStorage===true)return parent.__eclissiFinaleTrial===true;}catch{}return new URLSearchParams(location.search).get('finale')==='1';})();
 // The 966 native branch must NEVER write to the older R259 collection.
 const combo966=(()=>{try{if(top.__robotCombo966===true)return true;}catch{}return new URLSearchParams(location.search).get('robotCombo966')==='1'||location.pathname.endsWith('/robot-combo-966.html');})();
 const oldScope=progression?'eclissi:collaudo-gioco:progressione:v1:':finale?'eclissi:collaudo-gioco:finale:v1:':'eclissi:collaudo-gioco:v1:';
 const mode=progression?'progressione':finale?'finale':'base';
 const scope=combo966?'eclissi:collaudo-gioco:robot-combo-966:'+mode+':v1:':oldScope;
 if(window.__eclissiStageStorage)return;
 // R147: visual policy is local to this document; no state or handlers changed.
 const r147Style=document.createElement('style');r147Style.id='eclissi-r147-tap-feedback';r147Style.textContent=`
/* R147 — keep native Android/WebKit tap rectangles out of every scene.
   Explicit game controls keep their normal backgrounds, pressed states and
   keyboard focus. World objects use their own relief / silhouette instead. */
:root,:root *,:root *::before,:root *::after{-webkit-tap-highlight-color:transparent!important}
:root body :is(#strutture button.edificio,#personaggi button.persona,main:not(.interior) button[data-edificio-home],button.r112-fallback-building,button.shg-resident,button.vt-resident-sprite,button.cf68-worker,button.fd70-worker,button.f1-r132-custode,button.tf-presenza,button.loggia-custode,button.ib-actor,button.tr-actor,button.wl-resident,button.lsc-custode-hit,button.pendolo-custode):focus{outline:none!important;outline-offset:0!important}
:root body :is(#strutture button.edificio,#personaggi button.persona,main:not(.interior) button[data-edificio-home],button.r112-fallback-building,button.shg-resident,button.vt-resident-sprite,button.cf68-worker,button.fd70-worker,button.f1-r132-custode,button.tf-presenza,button.loggia-custode,button.ib-actor,button.tr-actor,button.wl-resident,button.lsc-custode-hit,button.pendolo-custode):focus-visible{filter:drop-shadow(0 0 2px #f7e5b3) drop-shadow(0 1px 3px #8f6e2d99)!important}
:root body #serrature button.serratura:focus-visible{outline-color:#f7e5b3!important}
:root body .collaudo2040-map .collaudo2040-hotspot:not([aria-current=location]):is(:hover,:focus-visible){background:transparent!important;outline-color:#fff0bd!important}
@media (hover:none),(pointer:coarse){:root body .collaudo2040-map .collaudo2040-hotspot:not([aria-current=location]):hover:not(:focus-visible){outline:0!important;background:transparent!important}}
`;
 (document.head||document.documentElement).append(r147Style);
 const marker=Symbol.for(scope);
 const fleetKey='eclissi_fleet_collection_v2', cap=1_000_000_000, headroom=999_000_000;
 const migratedKey=scope+'finite-base-credits:v1';
 const oldBudgetKey=scope+'budget-headroom:v1';
 function replenish(key,value,native){
  if(key!==fleetKey)return value;
  let v;
  try{v=value===null?{schema:4}:JSON.parse(value);}catch{return value;}
  if(!v||![2,3,4].includes(v.schema))return value;
  // Real credits in this trial: remove the previous synthetic floor once.
  // Leave the official game and every unscoped save untouched.
  const converted=native.getItem(migratedKey)==='1';
  const base=Number.isSafeInteger(v.credits)&&v.credits>=0?Math.min(cap,v.credits):0;
  v.credits=!converted&&base>=headroom?
    (base===cap&&native.getItem(oldBudgetKey)!=='1'?0:base-headroom):base;
  const repairs=v.village?.repairs;
  // A synthetic previous repair reserve did not represent earned repairs.
  const bonus=Number.isSafeInteger(repairs?.bonus)&&repairs.bonus>=0&&repairs.bonus<cap?repairs.bonus:0;
  v.village={...v.village,specialCurrency:cap,...(repairs?{repairs:{...repairs,bonus}}:{})};
  return JSON.stringify(v);
 }

 function make(native) {
  const keys=()=>Array.from({length:native.length},(_,i)=>native.key(i)).filter(k=>k?.startsWith(scope)).map(k=>k.slice(scope.length));
  const methods={
   getItem:key=>replenish(String(key),native.getItem(scope+String(key)),native),
   setItem:(key,val)=>{
    const k=String(key);
    let next=String(val);
    // Preserve legacy city receipt fields inside the isolated 966 copy when
    // the newer core normalizer omits them. Never read or merge the old profile here.
    if(combo966&&k===fleetKey){
     try {
      const prev=JSON.parse(native.getItem(scope+k)||'null'),v=JSON.parse(next);
      if(prev&&v&&[2,3,4].includes(v.schema)){
       for(const field of ['fragmentPackCards','rimessaPackCards','stageVolteraCards','suggelliPackCards','caveauPackCards','rosaPackCards','gravitaPackCards','terraFaultPackCards','fuocoEmberPackCards'])
        if(!Object.hasOwn(v,field)&&Object.hasOwn(prev,field))v[field]=prev[field];
       next=JSON.stringify(v);
      }
     }catch{}
    }
    native.setItem(scope+k,replenish(k,next,native));
    if(k===fleetKey&&native.getItem(migratedKey)!=='1')native.setItem(migratedKey,'1');
   },
   removeItem:key=>native.removeItem(scope+String(key)),
   clear:()=>keys().forEach(k=>native.removeItem(scope+k)),
   key:i=>keys()[Number(i)>>>0]??null,
  };
  return new Proxy(Object.create(null),{
   get(_t,key){if(key===Symbol.toStringTag)return 'Storage'; if(key===marker)return true;if(key==='length')return keys().length;if(Object.hasOwn(methods,key))return methods[key];return typeof key==='string'?methods.getItem(key)??undefined:undefined;},
   set(_t,key,val){if(typeof key!=='string')return false;methods.setItem(key,val);return true;},
   deleteProperty(_t,key){if(typeof key==='string')methods.removeItem(key);return true;},
   ownKeys:keys,
   has(_t,key){return key==='length'||Object.hasOwn(methods,key)||(typeof key==='string'&&methods.getItem(key)!==null);},
   getOwnPropertyDescriptor(_t,key){if(typeof key!=='string')return;const value=methods.getItem(key);if(value!==null)return {enumerable:true,configurable:true,writable:true,value};},
  });
 }
 // If native storage is denied, use per-document ephemeral storage, never unscoped production storage.
 function getNative(name){
  try{return window[name];}catch{const m=new Map();return {get length(){return m.size;},key:i=>[...m.keys()][i]??null,getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};}
 }
 const nativeLocal=getNative('localStorage'),nativeSession=getNative('sessionStorage');
 // Copy only the matching collaudo namespace, once. Keep the marker outside
 // both scopes so an explicit reset of the test copy cannot re-import it.
 let comboCloneError=false;
 if(combo966){
  const imported='eclissi:robot-combo-966:imported:'+mode+':v1';
  const written=[];
  try{
   const status=nativeLocal.getItem(imported);
   if(status==='retained'){
    comboCloneError=true;
   }else if(status!=='1'){
    // A previous failed import may have been followed by new gameplay.
    // Never blend an existing test profile with any portion of the old one.
    const allKeys=Array.from({length:nativeLocal.length},(_,i)=>nativeLocal.key(i));
    if(allKeys.some(k=>k?.startsWith(scope))){
     comboCloneError=true;
     nativeLocal.setItem(imported,'retained');
    }else{
     // Snapshot keys before writing. Copy, do not move, alter or remove old keys.
     const snapshot=allKeys.filter(k=>k?.startsWith(oldScope)).map(k=>[scope+k.slice(oldScope.length),nativeLocal.getItem(k)]);
     for(const [k,v] of snapshot)if(v!==null){nativeLocal.setItem(k,v);written.push(k);}
     nativeLocal.setItem(imported,'1');
    }
   }
  }catch{
   // Quota/disabled storage: keep an isolated empty namespace; never fall back to R259.
   comboCloneError=true;for(const k of written)try{nativeLocal.removeItem(k);}catch{}
  }
 }
 const local=make(nativeLocal), session=make(nativeSession);
 if(combo966)Object.defineProperty(window,'__robotCombo966Storage',{value:Object.freeze({isolated:true,copyFailed:comboCloneError}),enumerable:false});
 Object.defineProperties(window,{localStorage:{configurable:false,get:()=>local},sessionStorage:{configurable:false,get:()=>session},__eclissiStageStorage:{value:true},__eclissiDefinitiveCities:{value:!finale},__eclissiProgressionTrial:{value:progression},__eclissiFinaleTrial:{value:finale}});
 // R195 sharing keys: one persistent wallet for every city in this profile.
 // Social earning will be server-verified later; no fake share is generated.
 // Unlimited is an explicit collaudo entitlement, not credited social keys.
 const shareKeyStorage='eclissi.campagna.chiavi-condivisione.v1';
 const shareCities=new Set(['fulmine','luce','acqua','ombra','metallo','ghiaccio','vento','gravita','fuoco','terra']);
 const validShareReceipt=id=>typeof id==='string'&&/^letter:[a-z]+:[1-3]$/.test(id)&&shareCities.has(id.split(':')[1]);
 const shareRead=()=>{try{
   const raw=JSON.parse(local.getItem(shareKeyStorage)||'{}');
   const receipts=Object.fromEntries(Object.entries(raw.receipts||{}).filter(([id,cost])=>validShareReceipt(id)&&cost===10));
   const balance=Number.isSafeInteger(raw.balance)&&raw.balance>=0?raw.balance:0;
   return {schema:1,balance,receipts,spent:Object.values(receipts).reduce((a,b)=>a+b,0)};
  }catch{return{schema:1,balance:0,receipts:{},spent:0}}};
 const shareUnlimited=()=>window.__eclissiStageStorage===true;
 const shareSnapshot=()=>{const r=shareRead();return{balance:r.balance,unlimited:shareUnlimited(),spent:r.spent}};
 const shareWallet=Object.freeze({
  snapshot:shareSnapshot,
  claimed:id=>validShareReceipt(id)&&Object.hasOwn(shareRead().receipts,id),
  spend(id,cost=10){
   if(!validShareReceipt(id)||cost!==10)return {ok:false,reason:'invalid'};
   const r=shareRead();if(Object.hasOwn(r.receipts,id))return{ok:true,already:true};
   if(!shareUnlimited()&&r.balance<cost)return{ok:false,reason:'keys'};
   const next={schema:1,balance:shareUnlimited()?r.balance:r.balance-cost,receipts:{...r.receipts,[id]:cost}};
   try{
    local.setItem(shareKeyStorage,JSON.stringify(next));
    window.dispatchEvent(new Event('eclissi:share-keys-changed'));
    if(parent!==window)try{parent.dispatchEvent(new Event('eclissi:share-keys-changed'))}catch{}
    return {ok:true,already:false};
   }catch{return {ok:false,reason:'storage'};}
  }
 });
 Object.defineProperty(window,'EclissiShareKeys',{value:shareWallet,enumerable:false});

 window.addEventListener('storage',e=>{
  if(!e.isTrusted)return;
  // Do not leak production mutations (including production clear()), and make
  // staging sibling tabs see exactly the existing game keys after decoding.
  e.stopImmediatePropagation();
  if(!e.key?.startsWith(scope))return;
  const event=new StorageEvent('storage',{key:e.key.slice(scope.length),oldValue:e.oldValue,newValue:e.newValue,url:e.url});
  Object.defineProperty(event,'storageArea',{value:e.storageArea===nativeSession?session:local});
  window.dispatchEvent(event);
 },true);
})();

