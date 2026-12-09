import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as THREE from 'three';
import {createInterconnectDescriptorIndex,createRegion2475InterconnectWorld} from './region2475InterconnectWorld.js';
import {reviveRegion2475InterconnectRuntime} from './region2475InterconnectRuntime.js';

const dist=(p,b)=>Math.hypot(Math.max(b.minX-p[0],0,p[0]-b.maxX),Math.max(b.minZ-p[1],0,p[1]-b.maxZ));
const full=(descriptors,p,r)=>descriptors.map((descriptor,order)=>({descriptor,order,distance:dist(p,descriptor.bounds)})).filter(d=>d.distance<=r);
const ids=a=>a.map(x=>x.descriptor.id);

test('exact boundary, negative tile and wide descriptor preserve original sequence',()=>{
 const ds=[
  {id:'wide',bounds:{minX:-300,maxX:0,minZ:-10,maxZ:10}},
  {id:'radius',bounds:{minX:100,maxX:110,minZ:0,maxZ:0}},
  {id:'beyond',bounds:{minX:100.00001,maxX:110,minZ:0,maxZ:0}},
  {id:'negative',bounds:{minX:-130,maxX:-64,minZ:-64,maxZ:-5}},
  {id:'touch',bounds:{minX:60,maxX:80,minZ:80,maxZ:100}},
 ];
 const query=createInterconnectDescriptorIndex(ds,64);
 for(const p of [[0,0,0],[-64,-64,0],[-130,-5,0],[64,64,0]]){
  assert.deepEqual(ids(query(p,100).matches),ids(full(ds,p,100)));
 }
 const result=query([0,0,0],100);
 assert.ok(result.matches.some(d=>d.descriptor.id==='radius'));
 assert.ok(result.matches.some(d=>d.descriptor.id==='touch'));
 assert.ok(!result.matches.some(d=>d.descriptor.id==='beyond'));
 ds[0].empty=true;
 assert.equal(query([0,0,0],100).matches[0].descriptor.empty,true);
});
test('100 deterministic queries have identical radius result and order, fewer candidates',()=>{
 let seed=12345;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const ds=Array.from({length:10000},(_,id)=>{const x=rand()*3000-1500,z=rand()*3000-1500,w=rand()*140,h=rand()*140;return{id,bounds:{minX:x,maxX:x+w,minZ:z,maxZ:z+h}};});
 const query=createInterconnectDescriptorIndex(ds,64);let examined=0;
 for(let i=0;i<100;i++){
  const p=[rand()*2800-1400,rand()*2800-1400,0],actual=query(p,100);
  assert.deepEqual(ids(actual.matches),ids(full(ds,p,100)));
  examined+=actual.examined;
 }
 assert.ok(examined<ds.length*100*.1);
 console.log('Synthetic descriptor candidates:',ds.length,'→ avg',examined/100);
});
test('actual V8 final-valley descriptor selection preserves all road and terrain candidates',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('./staging/region2475-final-valley-runtime.json',import.meta.url),'utf8'));
 const {network,blueprints,rawPlans}=reviveRegion2475InterconnectRuntime(data);
 const world=createRegion2475InterconnectWorld(THREE,network,blueprints,{rawPlans,region01CompositionC:true});
 try{
  const descriptors=world.descriptors,query=createInterconnectDescriptorIndex(descriptors,64);
  const samples=[network.nodes.find(n=>n.id==='city')?.point,...network.placements.map(p=>[p.origin.x,p.origin.z,0]),...network.newEdges.filter((_,i)=>i%7===0).map(e=>e.points[Math.floor(e.points.length/2)])].filter(Boolean);
  let examined=0;
  for(const p of samples){const actual=query(p,100);assert.deepEqual(ids(actual.matches),ids(full(descriptors,p,100)));examined+=actual.examined;}
  assert.ok(examined<descriptors.length*samples.length);
  console.log('Actual V8 descriptors:',descriptors.length,'samples',samples.length,'average candidates',examined/samples.length);
 }finally{world.dispose();}
});
