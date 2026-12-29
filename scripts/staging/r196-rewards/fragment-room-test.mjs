import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';
for(const path of ['campagna/r156-fragment-rewards.mjs','campagna/rimessa-acqua/rewards-r155.mjs']){
  const src=fs.readFileSync('patched/'+path,'utf8');
  const fn=src.match(/function finishReceipt\(root\)\{[^\n]*\}/)?.[0];assert(fn,path);
  const btn=src.match(/function receiptButton\(root\)\{[^\n]*\}/)?.[0];assert(btn,path);
  let calls=0,closes=0;const close=()=>{closes++;return true};
  const ctx={window:{EclissiRewardFx:{finishReceipt(root,close){calls++;return close()}}},close,closeOverlay:close,done:(label,onclick)=>({label,onclick,dataset:{}})};
  vm.createContext(ctx);vm.runInContext(fn+'\n'+btn,ctx);
  const root={isConnected:true,querySelector:()=>null};
  const button=ctx.receiptButton(root);assert.equal(button.dataset.r80Manual,'true');
  assert.equal(button.onclick(),true);assert.equal(calls,1);assert.equal(closes,1);
  root.querySelector=()=>({disabled:true});assert.equal(button.onclick(),false);assert.equal(calls,1);
  root.querySelector=()=>null;root.isConnected=false;assert.equal(button.onclick(),false);assert.equal(calls,1);
  assert(!src.includes("result.already?'replay'"));assert(!src.includes("Rivedi premio"));
  console.log('PASS',path,'manual FX callback, flip/DOM guards, no replay text');
}
const s=fs.readFileSync('patched/campagna/r156-fragment-rewards.mjs','utf8');
const cond=s.match(/if\(!r\?\.ok\|\|r\.cards\?\.length!==5.*?showCards\(r\);/)?.[0];assert(cond);
for(const [name,r,expected] of [
 ['failed',{ok:false},'retry'],
 ['replay',{ok:true,already:true,cards:Array.from({length:5},(_,i)=>({id:String(i),path:'x'}))},'closed'],
 ['earned',{ok:true,cards:Array.from({length:5},(_,i)=>({id:String(i),path:'x'}))},'shown'],
 ['duplicate',{ok:true,cards:Array.from({length:5},()=>({id:'x',path:'x'}))},'retry']
]){
 let mark='';const ctx={r,countRarity:()=>true,cancel:{},hint:{},confirmed:[false,false],closeOverlay:()=>{mark='closed'},showCards:()=>{mark='shown'}};
 vm.createContext(ctx);vm.runInContext('(()=>{'+cond+'})()',ctx);if(ctx.hint.textContent)mark='retry';assert.equal(mark,expected);assert.equal(ctx.confirmed[1],expected!=='retry');console.log('PASS pack',name);
}
