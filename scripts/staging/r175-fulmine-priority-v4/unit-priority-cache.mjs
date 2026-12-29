import fs from 'node:fs';import assert from 'node:assert/strict';
const text=fs.readFileSync(new URL('./scene-priority-v4-draft.js',import.meta.url),'utf8');
const a=text.indexOf(" let pageRequest='',pageWait=false,crewEpoch=0"),b=text.indexOf(' const frames79=[];',a);
const logic=text.slice(a,b);
let live=0,maxLive=0,maxFetch=0,pendingFetch=0;const fetches=[],decodes=[];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const fake={
 AbortController,
 setTimeout,clearTimeout,
 async fetch(url,{signal}) {pendingFetch++;maxFetch=Math.max(maxFetch,pendingFetch);fetches.push(url);try{
  await new Promise((ok,fail)=>{let timer=setTimeout(ok,url.includes('req')?14:34);signal.addEventListener('abort',()=>{clearTimeout(timer);fail(Error('cancelled'))},{once:true})});
  return {ok:true,blob:async()=>({url})};
 }finally{pendingFetch--;}},
 async createImageBitmap(blob){decodes.push(blob.url);await wait(7);let closed=false;live++;maxLive=Math.max(maxLive,live);return{close(){if(!closed){closed=true;live--;}}}},
};
const make=new Function('win',`let key='test',atlasUse=0,denseKey='',denseIndex=-1;const a79=new Map(),pane={dataset:{}},motionMeta80=()=>({}),abs=x=>x;${logic}return {ensure79,clear79,a79,pane,get fetchBusy(){return fetchBusy79},get decodeBusy(){return decodeBusy79}};`);
const x=make(fake);
x.ensure79('start',0,true);
x.ensure79('futureA',0);x.ensure79('futureB',0);x.ensure79('futureC',0);
await wait(2);x.ensure79('reqPriority',0,true);
await wait(25);assert(fetches.includes('arte/cf161/undefined-reqPriority-0.webp')||fetches.some(n=>n.includes('reqPriority')),'required priority must not wait behind entire speculative queue');
for(let i=0;i<15;i++){x.ensure79('req'+i,0,true);await wait(15)}
await wait(300);assert(maxFetch<=3,'bounded network');assert(maxLive<=5,'hard bitmap cap');assert(live<=5&&Number(x.pane.dataset.cf79AtlasCache)<=5,'decoded cache limit');
x.ensure79('next',0);x.clear79();await wait(100);assert.equal(live,0,'dispose closes all decoded bitmaps, including stale in-flight ones');
console.log(JSON.stringify({fetches:fetches.length,decodes:decodes.length,maxFetch,maxLive,disposedLive:live}));
// Both first-access geometries measured in actual V2 room screenshots. This
// is the exact native stride projection, not a new movement or frame.
for(const [w,h,expected] of [[459.796875,852,26],[613.328125,920,32]]){
 const dist=.113*w*384/(.148*h),index=Math.floor((dist/286.648%1)*48);
 assert.equal(index,expected);console.log(JSON.stringify({w,h,predicted:index,bridgePage:Math.floor(index*3/16)}));
}
