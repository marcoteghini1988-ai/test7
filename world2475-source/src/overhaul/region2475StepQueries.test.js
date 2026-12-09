import test from 'node:test';
import assert from 'node:assert/strict';
import {createRegion2475AssemblyNavigation} from './region2475AssemblyNavigation.js';
import {checkAuthoritativeGroundStep} from './worldHeightAuthority.js';

function fixture(){
 let calls=0, blocked=null;
 const navigation=createRegion2475AssemblyNavigation({
  network:{edges:[],nodes:[],newEdges:[]},blueprints:[],
  cityAccess:{querySurface(){return null;}},
  interconnect:{querySurface(){return null;},projectPoint(){return null;}},
  cityFreeQuery(p,{state}){
   calls++;
   if(state?.blocked||blocked?.(p))return null;
   return {height:0,point:[p[0],p[1],0]};
  },
 });
 assert.ok(navigation.initialize({mode:'city',point:[0,0,0]}));
 return {navigation,get calls(){return calls;},reset(){calls=0;},setBlocked(fn){blocked=fn;}};
}
function physicalStep(n,from,to,useCache){
 const scope=useCache?n.beginStepQueries():null;
 try {
  if(!n.canCommitStep(from,to).ok)return false;
  if(n.authoritativeHeightAt(to.x,to.z)===null)return false;
  if(n.authoritativeHeightAt(to.x,to.z)===null)return false;
  if(!checkAuthoritativeGroundStep(n.authoritativeHeightAt,from,to,0).ok)return false;
  return n.commitStep(from,to).ok;
 }finally{if(useCache)n.endStepQueries(scope);}
}
test('same exact physical step, all checks retained, duplicates reused',()=>{
 const a=fixture(),b=fixture();a.reset();b.reset();
 const from={x:0,z:0},to={x:.08,z:0};
 assert.equal(physicalStep(a.navigation,from,to,false),true);
 assert.equal(physicalStep(b.navigation,from,to,true),true);
 assert.deepEqual(a.navigation.snapshot(),b.navigation.snapshot());
 assert.equal(a.calls,10);assert.equal(b.calls,3);
 console.log('Provider queries per valid step before/after:',a.calls,b.calls);
});
test('midpoint obstruction still rejects movement',()=>{
 for(const useCache of [false,true]){
  const f=fixture();f.setBlocked(p=>Math.abs(p[0]-.04)<.001);
  assert.equal(physicalStep(f.navigation,{x:0,z:0},{x:.08,z:0},useCache),false);
  assert.deepEqual(f.navigation.snapshot().point,[0,0,0]);
 }
});
test('closed scope never reuses prior results after geometry changes',()=>{
 const f=fixture(),n=f.navigation; const scope=n.beginStepQueries();
 assert.equal(n.authoritativeHeightAt(.08,0),0);
 assert.equal(n.authoritativeHeightAt(.08,0),0);
 n.endStepQueries(scope);f.setBlocked(p=>p[0]>.01);
 assert.equal(n.authoritativeHeightAt(.08,0),null);
});
test('state identity change invalidates a live scope',()=>{
 const f=fixture(),n=f.navigation;const scope=n.beginStepQueries();
 assert.equal(n.authoritativeHeightAt(.08,0),0);
 n.setState({blocked:true});assert.equal(n.authoritativeHeightAt(.08,0),null);
 n.endStepQueries(scope);
});
test('commit changes current navigation identity, no stale reuse after commit',()=>{
 const f=fixture(),n=f.navigation;let scope=n.beginStepQueries();
 assert.ok(n.canCommitStep({x:0,z:0},{x:.08,z:0}).ok);
 assert.ok(n.commitStep({x:0,z:0},{x:.08,z:0}).ok);
 f.setBlocked(p=>p[0]>.01);
 assert.equal(n.authoritativeHeightAt(.08,0),null);
 n.endStepQueries(scope);
});
test('different height inputs never share cached result',()=>{
 const f=fixture(),n=f.navigation;f.reset();const scope=n.beginStepQueries();
 assert.equal(n.authoritativeHeightAt(.08,0,0),0);
 assert.equal(n.authoritativeHeightAt(.08,0,.12),0);
 assert.equal(n.authoritativeHeightAt(.08,0,0),0);
 assert.equal(f.calls,2);n.endStepQueries(scope);
});
test('blocked destination cannot pass; null results are scoped',()=>{
 const f=fixture(),n=f.navigation;f.reset();f.setBlocked(p=>p[0]>.05);
 const scope=n.beginStepQueries();
 assert.equal(n.authoritativeHeightAt(.08,0),null);
 assert.equal(n.authoritativeHeightAt(.08,0),null);
 assert.equal(f.calls,1);n.endStepQueries(scope);
 f.setBlocked(null);assert.equal(n.authoritativeHeightAt(.08,0),0);
});
test('1000 identical steps produce identical progress and query reduction',()=>{
 const a=fixture(),b=fixture();a.reset();b.reset();
 for(let i=0;i<1000;i++){
  const from={x:i*.08,z:0},to={x:(i+1)*.08,z:0};
  assert.equal(physicalStep(a.navigation,from,to,false),true);
  assert.equal(physicalStep(b.navigation,from,to,true),true);
 }
 assert.deepEqual(a.navigation.snapshot(),b.navigation.snapshot());
 assert.equal(a.calls,10000);assert.equal(b.calls,3000);
});

function edgeFixture(){
 let calls=0;
 const edge={id:'walk',from:'a',to:'b',kind:'outer-ring',mode:'walk',region:1,width:2,points:[[0,0,0],[1,0,0]],gate:{motherId:'M'}};
 const navigation=createRegion2475AssemblyNavigation({
  network:{edges:[edge],nodes:[{id:'a',point:[0,0,0],region:1},{id:'b',point:[1,0,0],region:1}],newEdges:[edge]},
  blueprints:[],cityAccess:{querySurface(){return null;}},
  interconnect:{projectPoint(){return null;},querySurface(id,p){
   calls++;return id==='walk'&&p[0]>=0&&p[0]<=1&&Math.abs(p[1])<=.4?{height:0,point:[p[0],p[1],0]}:null;
  }},state:{acquiredMotherIds:['M']},
 });
 assert.ok(navigation.initialize({mode:'edge',edgeId:'walk',point:[0,0,0]}));
 return {navigation,get calls(){return calls;},reset(){calls=0;}};
}
test('selected road provider also reuses only exact queries',()=>{
 const a=edgeFixture(),b=edgeFixture();a.reset();b.reset();
 assert.equal(physicalStep(a.navigation,{x:0,z:0},{x:.08,z:0},false),true);
 assert.equal(physicalStep(b.navigation,{x:0,z:0},{x:.08,z:0},true),true);
 assert.deepEqual(a.navigation.snapshot(),b.navigation.snapshot());
 assert.equal(a.calls,10);assert.equal(b.calls,3);
});
test('route gate and region permit changes never reuse old open passage',()=>{
 const f=edgeFixture(),n=f.navigation,scope=n.beginStepQueries();
 assert.equal(n.authoritativeHeightAt(.08,0,0),0);
 n.setState({acquiredMotherIds:[]});assert.equal(n.authoritativeHeightAt(.08,0,0),null);
 n.setState({acquiredMotherIds:['M'],unlockedRegionOrders:[]});assert.equal(n.authoritativeHeightAt(.08,0,0),null);
 n.endStepQueries(scope);
});
