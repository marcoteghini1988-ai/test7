import test from 'node:test';
import assert from 'node:assert/strict';
import {MIXED_FLIGHT_CALIBRATION,mixedFlightTransform,mixedDirectedRoute,isNewMixedCombo} from './mixedComboDirection.js';
import {STANDALONE_COMBO_ROWS} from './fleetNext/standaloneComboData.js';
test('all 21 mixed rasters have individually calibrated axis; 126 direction cases',()=>{
 const rows=STANDALONE_COMBO_ROWS.filter(isNewMixedCombo),keys=new Set(rows.flatMap(r=>r.beats.map(b=>b.visual)));assert.equal(rows.length,9);assert.equal(keys.size,21);
 for(const key of keys)for(const theta of [-Math.PI/2,Math.PI/2,Math.PI/4,-2.1,0,Math.PI]){
   const f=mixedFlightTransform(key,theta);assert.ok(f,key);assert.ok(f.headX>=0&&f.headX<=1&&f.headY>=0&&f.headY<=1);
   if(!f.worldAligned)assert.ok(Math.abs(Math.cos(f.nativeHeading+f.rotation-theta)-1)<1e-10,key);
   else assert.equal(f.rotation,0);
 }
 assert.equal(Object.keys(MIXED_FLIGHT_CALIBRATION).length,21);
});
test('launch reaches actual recipient, correct emitter side for up, down, friendly and transfer',()=>{
 for(const [p,to] of [[{x:150,y:406,width:108},{x:75,y:160}],[{x:300,y:278,width:108},{x:75,y:490}],[{x:300,y:406,width:108},{x:75,y:490}],[{x:121,y:406,width:108},{x:225,y:406}]]){
  const r=mixedDirectedRoute(p,to),dist=Math.hypot(to.x-p.x,to.y-p.y);assert.ok((r.from.x-p.x)*r.ux+(r.from.y-p.y)*r.uy>=0);
  assert.ok(Math.hypot(to.x-r.from.x,to.y-r.from.y)<dist);
  assert.ok(Math.abs((to.x-r.from.x)*r.uy-(to.y-r.from.y)*r.ux)<1e-9);
  assert.equal(r.to,to);
 }
});
test('prior 53 rows remain outside new direction override',()=>{assert.equal(STANDALONE_COMBO_ROWS.filter(r=>!isNewMixedCombo(r)).length,53);});
