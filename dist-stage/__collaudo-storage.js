/* Must load synchronously before every game entrypoint or iframe script. */
(() => {
 'use strict';
 const scope='eclissi:collaudo-gioco:v1:';
 if(window.__eclissiStageStorage)return;
 const marker=Symbol.for(scope);
 const fleetKey='eclissi_fleet_collection_v2', cap=1_000_000_000;
 function replenish(key,value){
  if(key!==fleetKey)return value;
  let v;
  try{v=value===null?{schema:4}:JSON.parse(value);}catch{return value;}
  if(!v||![2,3,4].includes(v.schema))return value;
  // Campaign-central credits remain on the separate staging ledger. Do not
  // change collections, cards, durability, XP, daily quotas or actual prices.
  v.credits=cap;v.minerals=cap;
  v.village={...v.village,specialCurrency:cap,repairs:{...v.village?.repairs,units:4,bonus:cap,nextRechargeAt:null}};
  return JSON.stringify(v);
 }

 function make(native) {
  const keys=()=>Array.from({length:native.length},(_,i)=>native.key(i)).filter(k=>k?.startsWith(scope)).map(k=>k.slice(scope.length));
  const methods={
   getItem:key=>replenish(String(key),native.getItem(scope+String(key))),
   setItem:(key,val)=>native.setItem(scope+String(key),replenish(String(key),String(val))),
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
 const local=make(nativeLocal), session=make(nativeSession);
 Object.defineProperties(window,{localStorage:{configurable:false,get:()=>local},sessionStorage:{configurable:false,get:()=>session},__eclissiStageStorage:{value:true}});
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
