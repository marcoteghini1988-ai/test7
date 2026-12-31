import {readFileSync} from 'node:fs';import assert from 'node:assert/strict';import vm from 'node:vm';
const src=readFileSync(process.argv[2]||new URL('./index-patched.js',import.meta.url),'utf8'), extract=(a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i,[a,b]);return src.slice(i,j)};
const id='weapon-dischi-last-ember-l';const machine={sourceCardId:id,id:'w',slot:0,damageMode:'base-shot',weaponElementId:'plasma',baseDamage:90,deployedPly:4,name:'Last Ember'};
const context=vm.createContext({R234ID:id,Ni:m=>!m.destroyed&&!m.disabled,yn:m=>!!m.silenced,Li:(side,slot)=>side.locked?.includes(slot)||false,ue:id=>({category:'Robot Attack'}),et:()=> 'B',P8:()=>true,Vi:(side)=>({kind:'part',unit:side.ships[0]}),Wi:()=>[],mn:()=>{},dD:m=>m,q8:(x,y,z)=>z,ur:(x,y,z,p)=>p,rR:()=>{},Pi:(b,ctx,events,target,power)=>{target.unit.hp-=power;return{damage:power,target}},pe:(b,who,kind,name,p)=>({kind,...p})});
vm.runInContext(extract('function R234EmberPower(','const R230ID=')+extract('function xC(e,t,a,i)','function RC(e,t,a,i')+';globalThis.run=xC;globalThis.power=R234EmberPower;',context);
function test(hp,maxHp,expected,enemy=1000){const b={ply:4,robotAttackOverhaul:true,sides:{A:{machines:[{...machine}],ships:[{id:'a',hp,maxHp}],energyPile:[]},B:{ships:[{id:'b',hp:enemy,maxHp:1000}],machines:[]}}};const ev=[];context.run(b,{who:'A'},ev,{});assert.equal(ev.length,1);assert.equal(ev[0].kind,'weapon-base-shot');assert.equal(ev[0].nominalDamage,expected);assert.equal(ev[0].actualDamage,expected)}
test(1000,1000,90);test(501,1000,90);test(500,1000,145);test(499,1000,145);test(1,1000,145);test(1000,1200,90);test(500,1200,145);test(201,400,90);test(200,400,145);test(700,1000,90,200);test(200,1000,145,700);assert.equal(context.power({ships:[{hp:100,maxHp:0}]}),90);assert.equal(context.power({ships:[{hp:0,maxHp:1000}]}),90);
console.log('PASS actual runtime xC: exactly one strike, 90 hp or 145 hp when own Mother is alive at <=50% max HP; enemy HP does not affect bonus.');
// Exercise actual extraction of the new pack code and normalization validator with isolated store.
const names=['Comune','Comune','Comune','Rara','Rara','Epica','Leggendaria'];
const pool=names.map((rarita,i)=>({id:i===6?id:`f${i}`,elementId:'plasma',rarita,category:'Robot Attack',playable:true}));
pool.push({id:'wrong-water',elementId:'refrigerant',rarita:'Comune',category:'Robot Attack'});
let inventory={owned:{},claimedRewards:[]};let calls=0;
const co={R234ID:id,R234KEY:'r234-test',R234PACK_RARITIES:names,ys:pool,ue:id=>pool.find(c=>c.id===id),Td:id=>id,mc:id=>({name:id}),sXe:async fn=>fn(),Pt:()=>inventory,cv:c=>c.id===id?1:10,mp:(inv,key)=>({ok:true,inventory:{...inv,claimedRewards:[...inv.claimedRewards,key]}}),va:inv=>{calls++;return inventory=JSON.parse(JSON.stringify(inv));}};
const ctx=vm.createContext(co);vm.runInContext(extract('function R234EmberPackValid(','function lXe(')+';globalThis.runClaim=R234EmberClaim;globalThis.valid=R234EmberPackValid;',ctx);
const scope=()=>true,eligible=()=>true,describe=id=>pool.find(c=>c.id===id);
let r=await ctx.runClaim(()=>false,eligible,describe);assert.equal(r.reason,'scope');assert.equal(calls,0);
r=await ctx.runClaim(scope,eligible,describe);assert.equal(r.ok,true);assert.equal(r.cards.length,7);assert.equal(new Set(r.cards.map(c=>c.id)).size,7);assert.equal(inventory.owned[id],1);assert.equal(calls,1);assert.deepEqual(r.cards.map(c=>c.rarita),names);assert.equal(inventory.claimedRewards.length,1);assert.equal(ctx.valid(inventory.fuocoEmberPackCards,co.ue),true);
const old=JSON.stringify(inventory);r=await ctx.runClaim(scope,eligible,describe);assert.equal(r.ok,true);assert.equal(r.already,true);assert.equal(JSON.stringify(inventory),old);assert.equal(calls,1);
assert.equal(ctx.valid(['f0','f1','f2','f3','f4','f5','wrong-water'],co.ue),false);
inventory={owned:{[id]:1},claimedRewards:[]};r=await ctx.runClaim(scope,eligible,describe);assert.equal(r.reason,'inventory_limit');assert.equal(calls,1);
inventory={owned:{f0:10,f1:10,f2:10},claimedRewards:[]};r=await ctx.runClaim(scope,eligible,describe);assert.equal(r.reason,'catalogo');assert.equal(calls,1);assert.equal(inventory.claimedRewards.length,0);
console.log('PASS actual R234 grant function: strict scope, seven distinct element/rarity-correct cards, atomic one-time marker, copy cap, no duplicate on replay, no partial grant when pool exhausted.');
