import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
for(const path of ['campagna/r156-fragment-rewards.mjs','campagna/rimessa-acqua/rewards-r155.mjs']){
 const src=fs.readFileSync('patched/'+path,'utf8');const i=src.indexOf('function nativeFace(');const next=src.indexOf('\n }',i);assert(i>=0&&next>=0);
 const srcFn=src.slice(i,next+3);const calls=[];const frame={r197RewardFace:{canFace:id=>id==='official',mountFace:(host,id)=>{calls.push([host,id]);return true}},fragmentWallet:{canFace:()=>{throw Error('wrong renderer')}},rimessaWallet:{canFace:()=>{throw Error('wrong renderer')}}};
 const ctx={window:{frameElement:frame},release:[]};vm.createContext(ctx);vm.runInContext(srcFn,ctx);
 const host={dataset:{}};ctx.nativeFace(host,'official','old.webp');assert.equal(calls.length,1);assert.equal(calls[0][1],'official');assert.equal(host.dataset.r197Native,'true');
 assert.equal(ctx.nativeFace(host,'unknown','old.webp'),null);assert.equal(calls.length,1);
 assert.ok(src.includes("front=window.frameElement?null:"));assert.ok(src.includes("full=window.frameElement?null:"));
 console.log('PASS',path,'generic Shop native face only, no raw front/inspect in actual iframe');
}
