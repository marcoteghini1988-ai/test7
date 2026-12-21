import test from 'node:test';
import assert from 'node:assert/strict';
import {grantConchigliaCarico} from './core.mjs';
test('Crediti normali e riparazioni sono attribuiti insieme e una sola volta',()=>{
 let inventory={credits:40,claimedRewards:[],village:{repairs:{bonus:1,bonusClaims:[]}}},saved=0;
 const read=()=>structuredClone(inventory);
 const write=(state)=>{saved++;inventory=state;return read();};
 const credit=(state,id,n)=>{state.credits+=n;state.claimedRewards.push(id);return {ok:true,inventory:state};};
 const repair=(state,id,n)=>{state.village.repairs.bonus+=n;state.village.repairs.bonusClaims.push(id);return {ok:true,inventory:state};};
 assert.deepEqual(grantConchigliaCarico({read,write,credit,repair}),{ok:true,already:false,normal:500,repairs:2});
 assert.deepEqual(grantConchigliaCarico({read,write,credit,repair}),{ok:true,already:true,normal:500,repairs:2});
 assert.equal(inventory.credits,540);assert.equal(inventory.village.repairs.bonus,3);assert.equal(saved,1);
});
test('Un rifiuto delle riparazioni non scrive neanche i crediti',()=>{
 let writes=0;
 assert.equal(grantConchigliaCarico({read:()=>({claimedRewards:[]}),write:()=>{writes++;},credit:()=>({ok:true,inventory:{}}),repair:()=>({ok:false})}).ok,false);
 assert.equal(writes,0);
});
